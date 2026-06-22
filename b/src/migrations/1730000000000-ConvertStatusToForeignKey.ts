import {
  MigrationInterface,
  QueryRunner,
  TableColumn,
  TableForeignKey,
  TableIndex,
} from 'typeorm';

export class ConvertStatusToForeignKey1730000000000
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Step 1: Add new status_id column
    await queryRunner.addColumn(
      'cases',
      new TableColumn({
        name: 'status_id',
        type: 'int',
        isNullable: true,
      }),
    );

    // Step 2: Migrate data from old status enum to status_id
    // Map old enum values to status IDs in the statuses table
    // Assuming: 1=New, 2=Pending, 3=PTP, 4=HC
    // We'll map to closest match or use default (1=New)
    await queryRunner.query(`
      UPDATE cases 
      SET status_id = CASE 
        WHEN status = 'active' THEN 1
        WHEN status = 'on_hold' THEN 2
        WHEN status = 'settled' THEN 3
        WHEN status = 'written_off' THEN 4
        WHEN status = 'legal_pending' THEN 4
        ELSE 1
      END
    `);

    // Step 3: Drop the old status column index if it exists
    try {
      await queryRunner.dropIndex('cases', 'IDX_cases_status_priority_stage');
    } catch {
      // Index might not exist, ignore
      console.log(
        'Index IDX_cases_status_priority_stage does not exist, skipping drop',
      );
    }

    // Step 4: Drop the old status enum column
    await queryRunner.dropColumn('cases', 'status');

    // Step 5: Create new index with status_id
    await queryRunner.createIndex(
      'cases',
      new TableIndex({
        name: 'IDX_cases_status_priority_stage',
        columnNames: ['status_id', 'priority', 'collection_stage'],
      }),
    );

    // Step 6: Add foreign key constraint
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
    // Step 1: Drop foreign key
    await queryRunner.dropForeignKey('cases', 'FK_cases_status');

    // Step 2: Drop index
    await queryRunner.dropIndex('cases', 'IDX_cases_status_priority_stage');

    // Step 3: Add back the old status enum column
    await queryRunner.addColumn(
      'cases',
      new TableColumn({
        name: 'status',
        type: 'enum',
        enum: ['active', 'on_hold', 'settled', 'written_off', 'legal_pending'],
        default: "'active'",
      }),
    );

    // Step 4: Migrate data back from status_id to status enum
    await queryRunner.query(`
      UPDATE cases 
      SET status = CASE 
        WHEN status_id = 1 THEN 'active'
        WHEN status_id = 2 THEN 'on_hold'
        WHEN status_id = 3 THEN 'settled'
        WHEN status_id = 4 THEN 'written_off'
        ELSE 'active'
      END
    `);

    // Step 5: Recreate old index
    await queryRunner.createIndex(
      'cases',
      new TableIndex({
        name: 'IDX_cases_status_priority_stage',
        columnNames: ['status', 'priority', 'collection_stage'],
      }),
    );

    // Step 6: Drop status_id column
    await queryRunner.dropColumn('cases', 'status_id');
  }
}
