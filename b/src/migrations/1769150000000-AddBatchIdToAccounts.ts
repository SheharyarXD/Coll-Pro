import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddBatchIdToAccounts1769150000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const hasColumn = await queryRunner.hasColumn('accounts', 'batch_id');
    if (!hasColumn) {
      await queryRunner.addColumn(
        'accounts',
        new TableColumn({
          name: 'batch_id',
          type: 'int',
          isNullable: true,
          default: null,
        }),
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const hasColumn = await queryRunner.hasColumn('accounts', 'batch_id');
    if (hasColumn) {
      await queryRunner.dropColumn('accounts', 'batch_id');
    }
  }
}
