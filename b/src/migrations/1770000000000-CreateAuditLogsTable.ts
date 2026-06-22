import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableIndex,
} from 'typeorm';

export class CreateAuditLogsTable1770000000000
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    const exists = await queryRunner.hasTable('audit_logs');
    if (exists) return;

    await queryRunner.createTable(
      new Table({
        name: 'audit_logs',
        columns: [
          {
            name: 'id',
            type: 'int',
            isPrimary: true,
            isGenerated: true,
            generationStrategy: 'increment',
          },
          { name: 'user_id', type: 'int', isNullable: true },
          { name: 'action', type: 'varchar', length: '20' },
          { name: 'entity', type: 'varchar', length: '100' },
          { name: 'entity_id', type: 'varchar', length: '64', isNullable: true },
          { name: 'changes', type: 'json', isNullable: true },
          { name: 'before', type: 'json', isNullable: true },
          { name: 'after', type: 'json', isNullable: true },
          { name: 'method', type: 'varchar', length: '10', isNullable: true },
          { name: 'path', type: 'varchar', length: '255', isNullable: true },
          { name: 'ip', type: 'varchar', length: '45', isNullable: true },
          { name: 'user_agent', type: 'text', isNullable: true },
          {
            name: 'request_id',
            type: 'varchar',
            length: '64',
            isNullable: true,
          },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
    );

    await queryRunner.createIndex(
      'audit_logs',
      new TableIndex({ name: 'idx_audit_logs_user_id', columnNames: ['user_id'] }),
    );
    await queryRunner.createIndex(
      'audit_logs',
      new TableIndex({ name: 'idx_audit_logs_entity', columnNames: ['entity'] }),
    );
    await queryRunner.createIndex(
      'audit_logs',
      new TableIndex({
        name: 'idx_audit_logs_created_at',
        columnNames: ['created_at'],
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const exists = await queryRunner.hasTable('audit_logs');
    if (!exists) return;
    await queryRunner.dropTable('audit_logs');
  }
}
