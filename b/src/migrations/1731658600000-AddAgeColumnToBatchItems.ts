import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddAgeColumnToBatchItems1731658600000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const hasAgeColumn = await queryRunner.hasColumn('batch_items', 'age');
    if (!hasAgeColumn) {
      await queryRunner.addColumn(
        'batch_items',
        new TableColumn({
          name: 'age',
          type: 'int',
          isNullable: true,
        }),
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const hasAgeColumn = await queryRunner.hasColumn('batch_items', 'age');
    if (hasAgeColumn) {
      await queryRunner.dropColumn('batch_items', 'age');
    }
  }
}
