import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddAgeColumnToAccounts1731657600000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const hasAgeColumn = await queryRunner.hasColumn('accounts', 'age');
    if (!hasAgeColumn) {
      await queryRunner.addColumn(
        'accounts',
        new TableColumn({
          name: 'age',
          type: 'int',
          isNullable: true,
        }),
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const hasAgeColumn = await queryRunner.hasColumn('accounts', 'age');
    if (hasAgeColumn) {
      await queryRunner.dropColumn('accounts', 'age');
    }
  }
}
