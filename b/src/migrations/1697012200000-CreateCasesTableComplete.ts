import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableForeignKey,
  TableIndex,
} from 'typeorm';

export class CreateCasesTableComplete1697012200000
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    // First drop existing table if it exists
    // await queryRunner.dropTable('cases', true);
    const exist = await queryRunner.hasTable('cases');
    if (exist) {
      return;
    }
    // Create new table
    await queryRunner.createTable(
      new Table({
        name: 'cases',
        columns: [
          {
            name: 'id',
            type: 'int',
            isPrimary: true,
            isGenerated: true,
            generationStrategy: 'increment',
          },
          {
            name: 'original_amount', // Changed from original_balance directly
            type: 'float', // Using float instead of decimal
          },
          {
            name: 'current_balance',
            type: 'float', // Using float instead of decimal
          },
          {
            name: 'days_past_due',
            type: 'int',
          },
          {
            name: 'last_payment_date',
            type: 'timestamp',
            isNullable: true,
          },
          {
            name: 'collection_stage',
            type: 'enum',
            enum: [
              'pre_legal',
              'legal_notice',
              'legal_action',
              'judgment',
              'enforcement',
            ],
            default: "'pre_legal'",
          },
          {
            name: 'priority',
            type: 'enum',
            enum: ['low', 'medium', 'high', 'urgent'],
            default: "'medium'",
          },
          {
            name: 'status_id',
            type: 'int',
            isNullable: true,
          },
          {
            name: 'next_action',
            type: 'varchar',
            length: '255',
            isNullable: true,
          },
          {
            name: 'next_action_date',
            type: 'timestamp',
            isNullable: true,
          },
          {
            name: 'contact_attempts',
            type: 'int',
            default: '0',
          },
          {
            name: 'last_contact_date',
            type: 'timestamp',
            isNullable: true,
          },
          {
            name: 'notes',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'account_id',
            type: 'int',
          },
          {
            name: 'agent_id',
            type: 'int',
            isNullable: true,
          },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'updated_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP',
          },
        ],
      }),
      true,
    );

    // Add indexes
    await queryRunner.createIndex(
      'cases',
      new TableIndex({
        name: 'IDX_cases_account_agent',
        columnNames: ['account_id', 'agent_id'],
      }),
    );

    await queryRunner.createIndex(
      'cases',
      new TableIndex({
        name: 'IDX_cases_status_priority_stage',
        columnNames: ['status_id', 'priority', 'collection_stage'],
      }),
    );

    await queryRunner.createIndex(
      'cases',
      new TableIndex({
        name: 'IDX_cases_dates',
        columnNames: [
          'last_payment_date',
          'next_action_date',
          'last_contact_date',
        ],
      }),
    );

    // Add foreign keys
    await queryRunner.createForeignKey(
      'cases',
      new TableForeignKey({
        name: 'FK_cases_account',
        columnNames: ['account_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'accounts',
        onDelete: 'CASCADE',
      }),
    );

    await queryRunner.createForeignKey(
      'cases',
      new TableForeignKey({
        name: 'FK_cases_agent',
        columnNames: ['agent_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'SET NULL',
      }),
    );

    await queryRunner.createForeignKey(
      'cases',
      new TableForeignKey({
        name: 'FK_cases_status',
        columnNames: ['status_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'statuses',
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop foreign keys first
    await queryRunner.dropForeignKey('cases', 'FK_cases_status');
    await queryRunner.dropForeignKey('cases', 'FK_cases_agent');
    await queryRunner.dropForeignKey('cases', 'FK_cases_account');

    // Drop indexes
    await queryRunner.dropIndex('cases', 'IDX_cases_dates');
    await queryRunner.dropIndex('cases', 'IDX_cases_status_priority_stage');
    await queryRunner.dropIndex('cases', 'IDX_cases_account_agent');

    // Drop table
    await queryRunner.dropTable('cases');
  }
}
