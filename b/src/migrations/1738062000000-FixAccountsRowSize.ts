import { MigrationInterface, QueryRunner } from 'typeorm';

export class FixAccountsRowSize1738062000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Ensure DYNAMIC row format to allow off-page storage for long columns
    await queryRunner.query(`ALTER TABLE accounts ROW_FORMAT=DYNAMIC`);

    // Convert long free-form columns to TEXT to reduce on-page row size
    await queryRunner.query(
      `ALTER TABLE accounts MODIFY COLUMN address TEXT NULL`
    );
    await queryRunner.query(
      `ALTER TABLE accounts MODIFY COLUMN additional_contacts TEXT NULL`
    );
    await queryRunner.query(
      `ALTER TABLE accounts MODIFY COLUMN update_reason TEXT NULL`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Revert TEXT columns back to VARCHAR(255)
    await queryRunner.query(
      `ALTER TABLE accounts MODIFY COLUMN update_reason VARCHAR(255) NULL`
    );
    await queryRunner.query(
      `ALTER TABLE accounts MODIFY COLUMN additional_contacts VARCHAR(255) NULL`
    );
    await queryRunner.query(
      `ALTER TABLE accounts MODIFY COLUMN address VARCHAR(255) NULL`
    );
  }
}
