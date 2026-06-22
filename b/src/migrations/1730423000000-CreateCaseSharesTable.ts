import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableForeignKey,
} from 'typeorm';

export class CreateCaseSharesTable1730423000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'case_shares',
        columns: [
          {
            name: 'id',
            type: 'int',
            isPrimary: true,
            isGenerated: true,
            generationStrategy: 'increment',
          },
          {
            name: 'case_id',
            type: 'int',
          },
          {
            name: 'share_token',
            type: 'varchar',
            length: '64',
            isUnique: true,
          },
          {
            name: 'share_type',
            type: 'enum',
            enum: ['public', 'private'],
            default: "'public'",
          },
          {
            name: 'allowed_emails',
            type: 'json',
            isNullable: true,
          },
          {
            name: 'expires_at',
            type: 'timestamp',
            isNullable: true,
          },
          {
            name: 'created_by',
            type: 'int',
          },
          {
            name: 'created_at',
            type: 'datetime',
            precision: 6,
            default: 'CURRENT_TIMESTAMP(6)',
          },
          {
            name: 'access_count',
            type: 'int',
            default: 0,
          },
          {
            name: 'last_accessed_at',
            type: 'timestamp',
            isNullable: true,
          },
        ],
      }),
      true,
    );

    // Add foreign key for case_id
    await queryRunner.createForeignKey(
      'case_shares',
      new TableForeignKey({
        columnNames: ['case_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'cases',
        onDelete: 'NO ACTION',
        onUpdate: 'NO ACTION',
      }),
    );

    // Add foreign key for created_by
    await queryRunner.createForeignKey(
      'case_shares',
      new TableForeignKey({
        columnNames: ['created_by'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'NO ACTION',
        onUpdate: 'NO ACTION',
      }),
    );

    // Add unique index on share_token (also declared at column level for safety)
    await queryRunner.query(
      'CREATE UNIQUE INDEX IDX_case_shares_token ON case_shares(share_token)',
    );

    // Add index on case_id for faster lookups
    await queryRunner.query(
      'CREATE INDEX idx_case_shares_case_id ON case_shares(case_id)',
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable('case_shares');
    if (table) {
      const foreignKeys = table.foreignKeys;
      for (const foreignKey of foreignKeys) {
        await queryRunner.dropForeignKey('case_shares', foreignKey);
      }
    }

    await queryRunner.dropTable('case_shares');
  }
}
