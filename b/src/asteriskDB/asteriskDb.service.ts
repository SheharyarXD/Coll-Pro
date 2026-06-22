import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import * as mysql from 'mysql2/promise';
import { ConfigService } from '@nestjs/config';
import { Pool, PoolOptions } from 'mysql2/promise';

@Injectable()
export class AsteriskDbService implements OnModuleInit, OnModuleDestroy {
  private connection: Pool;
  private _table: string | null = null;
  private _columns: string[] = ['*'];
  private _joins: string[] = [];
  private _wheres: { type: string; sql: string; connector: 'AND' | 'OR' }[] =
    [];
  private _groupBy: string[] = [];
  private _orderBy: string[] = [];
  private _limit: number | null = null;
  private _offset: number | null = null;

  constructor(private readonly configService: ConfigService) {}

  // -------------------- Lifecycle --------------------

  onModuleInit(): void {
    const config: PoolOptions = {
      host: this.configService.get<string>('ASTERISK_DB_HOST'),
      port: this.configService.get<number>('ASTERISK_DB_PORT'),
      user: this.configService.get<string>('ASTERISK_DB_USER'),
      password: this.configService.get<string>('ASTERISK_DB_PASSWORD'),
      database: this.configService.get<string>('ASTERISK_DB_NAME'),
    };

    const socketPath = this.configService.get<string>(
      'ASTERISK_DB_SOCKET_PATH',
    );

    if (socketPath) config.socketPath = socketPath;

    this.connection = mysql.createPool(config);
  }

  async onModuleDestroy(): Promise<void> {
    await this.connection?.end();
  }

  // -------------------- Query Execution --------------------

  async query<T = any>(sql: string, params: any[] = []): Promise<T[]> {
    const [rows] = await this.connection.execute(sql, params);
    return rows as T[];
  }

  async findOne<T = any>(sql: string, params: any[] = []): Promise<T | null> {
    const [rows] = await this.connection.execute(sql, params);
    return (rows as T[])[0] ?? null;
  }

  // -------------------- Fluent Query Builder --------------------

  table(table: string): this {
    this._table = table;
    return this;
  }

  select(columns: string | string[] = ['*']): this {
    this._columns = Array.isArray(columns) ? columns : [columns];
    return this;
  }

  join(
    table: string,
    first: string,
    operator: string,
    second: string,
    join: string = 'JOIN',
  ): this {
    this._joins.push(`${join} ${table} ON ${first} ${operator} ${second}`);
    return this;
  }

  where(column: string, operator: string = '=', value: string | number): this {
    const safeValue = this._quote(value);
    this._wheres.push({
      type: 'basic',
      sql: `${column} ${operator} ${safeValue}`,
      connector: 'AND',
    });
    return this;
  }

  orWhere(column: string, operator: string, value: string | number): this {
    const safeValue = this._quote(value);
    this._wheres.push({
      type: 'basic',
      sql: `${column} ${operator} ${safeValue}`,
      connector: 'OR',
    });
    return this;
  }

  whereGroup(callback: (q: AsteriskDbService) => void): this {
    // ✅ Use a lightweight subquery builder without creating new DB connection
    const subQuery = new AsteriskDbService(this.configService);
    callback(subQuery);

    const groupSql = subQuery._buildWhereClause();
    if (groupSql.trim()) {
      this._wheres.push({
        type: 'group',
        sql: `(${groupSql})`,
        connector: 'AND',
      });
    }
    return this;
  }

  groupBy(columns: string | string[]): this {
    this._groupBy = Array.isArray(columns) ? columns : [columns];
    return this;
  }

  orderBy(column: string, direction: 'ASC' | 'DESC' = 'ASC'): this {
    this._orderBy.push(`${column} ${direction}`);
    return this;
  }
  offset(offset: number): this {
    this._offset = offset;
    return this;
  }
  limit(limit: number): this {
    this._limit = limit;
    return this;
  }

  // -------------------- Query Output --------------------
  async get<T = any>(): Promise<T[]> {
    const sql = this._toSQL();
    try {
      return await this.query<T>(sql);
    } finally {
      this._resetBuilder();
    }
  }

  async first<T = any>(): Promise<T | null> {
    this._limit = 1;
    const sql = this._toSQL();
    try {
      return await this.findOne<T>(sql);
    } finally {
      this._resetBuilder();
    }
  }

  // -------------------- Internals --------------------

  _toSQL(): string {
    if (!this._table) throw new Error('Table not specified');

    let sql = `SELECT ${this._columns.join(', ')} FROM ${this._table}`;

    if (this._joins.length) sql += ` ${this._joins.join(' ')}`;
    const whereClause = this._buildWhereClause();
    if (whereClause) sql += ` WHERE ${whereClause}`;
    if (this._groupBy.length) sql += ` GROUP BY ${this._groupBy.join(', ')}`;
    if (this._orderBy.length) sql += ` ORDER BY ${this._orderBy.join(', ')}`;
    if (this._limit !== null) sql += ` LIMIT ${this._limit}`;
    if (this._offset !== null) sql += ` OFFSET ${this._offset}`;

    return sql.trim();
  }

  private _buildWhereClause(): string {
    if (this._wheres.length === 0) return '';

    return this._wheres
      .map((w, i) => (i === 0 ? w.sql : `${w.connector} ${w.sql}`))
      .join(' ');
  }

  private _quote(value: string | number | null): string | number {
    if (typeof value === 'number') return value;
    if (value === null) return 'NULL';
    return `'${String(value).replace(/'/g, "''")}'`;
  }
  pageToOffset(page: number, perPage: number): number {
    return (page - 1) * perPage;
  }
  private _resetBuilder(): void {
    this._table = null;
    this._columns = ['*'];
    this._joins = [];
    this._wheres = [];
    this._groupBy = [];
    this._orderBy = [];
    this._limit = null;
    this._offset = null;
  }
  whereIn(column: string, values: (string | number)[]): this {
    if (!values || values.length === 0) {
      // Empty IN should return no results safely
      this._wheres.push({
        type: 'basic',
        sql: '1 = 0',
        connector: 'AND',
      });
      return this;
    }

    const safeValues = values.map((v) => this._quote(v)).join(', ');
    this._wheres.push({
      type: 'basic',
      sql: `${column} IN (${safeValues})`,
      connector: 'AND',
    });

    return this;
  }

  orWhereIn(column: string, values: (string | number)[]): this {
    if (!values || values.length === 0) return this;

    const safeValues = values.map((v) => this._quote(v)).join(', ');
    this._wheres.push({
      type: 'basic',
      sql: `${column} IN (${safeValues})`,
      connector: 'OR',
    });

    return this;
  }

  whereNotIn(column: string, values: (string | number)[]): this {
    if (!values || values.length === 0) return this;

    const safeValues = values.map((v) => this._quote(v)).join(', ');
    this._wheres.push({
      type: 'basic',
      sql: `${column} NOT IN (${safeValues})`,
      connector: 'AND',
    });

    return this;
  }

  orWhereNotIn(column: string, values: (string | number)[]): this {
    if (!values || values.length === 0) return this;

    const safeValues = values.map((v) => this._quote(v)).join(', ');
    this._wheres.push({
      type: 'basic',
      sql: `${column} NOT IN (${safeValues})`,
      connector: 'OR',
    });

    return this;
  }
}
