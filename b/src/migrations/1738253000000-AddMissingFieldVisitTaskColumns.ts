import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddMissingFieldVisitTaskColumns1738253000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Add actual_duration column
    await queryRunner.query(`
      ALTER TABLE field_visit_tasks
      ADD COLUMN actual_duration int NULL AFTER estimated_duration
    `);

    // Add outcome column (different from result)
    await queryRunner.query(`
      ALTER TABLE field_visit_tasks
      ADD COLUMN outcome enum('payment_collected','promise_to_pay','no_contact','refused','address_wrong','other') NULL AFTER actual_duration
    `);

    // Update visit_type enum to include all values from entity
    await queryRunner.query(`
      ALTER TABLE field_visit_tasks
      MODIFY COLUMN visit_type enum('collection','verification','legal_notice','asset_check','repossession','other') NOT NULL DEFAULT 'collection'
    `);

    // Update status enum to match entity (remove 'failed', add 'scheduled')
    await queryRunner.query(`
      ALTER TABLE field_visit_tasks
      MODIFY COLUMN status enum('pending','assigned','scheduled','in_progress','completed','cancelled') NOT NULL DEFAULT 'pending'
    `);

    // Update expected_amount precision to match entity (15,2 instead of 10,2)
    await queryRunner.query(`
      ALTER TABLE field_visit_tasks
      MODIFY COLUMN expected_amount decimal(15,2) NULL
    `);

    // Update actual_amount_collected precision to match entity (15,2 instead of 10,2)
    await queryRunner.query(`
      ALTER TABLE field_visit_tasks
      MODIFY COLUMN actual_amount_collected decimal(15,2) NULL
    `);

    // Update estimated_duration default to match entity (30 instead of 60)
    await queryRunner.query(`
      ALTER TABLE field_visit_tasks
      MODIFY COLUMN estimated_duration int NOT NULL DEFAULT 30
    `);

    // Rename created_at/updated_at to match entity naming (created_date/updated_date)
    await queryRunner.query(`
      ALTER TABLE field_visit_tasks
      CHANGE COLUMN created_at created_date datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)
    `);

    await queryRunner.query(`
      ALTER TABLE field_visit_tasks
      CHANGE COLUMN updated_at updated_date datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6)
    `);

    // Drop foreign key constraint on created_by (if exists)
    try {
      await queryRunner.query(`
        ALTER TABLE field_visit_tasks
        DROP FOREIGN KEY FK_field_visit_tasks_created_by
      `);
    } catch (error) {
      // FK might not exist, continue
    }

    // Change created_by from int to varchar to match entity
    await queryRunner.query(`
      ALTER TABLE field_visit_tasks
      MODIFY COLUMN created_by varchar(255) NOT NULL
    `);

    console.log('Added missing columns and aligned field_visit_tasks schema with entity');
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Revert created_by type (Note: data loss may occur)
    await queryRunner.query(`
      ALTER TABLE field_visit_tasks
      MODIFY COLUMN created_by int NULL
    `);

    // Recreate foreign key constraint if needed
    try {
      await queryRunner.query(`
        ALTER TABLE field_visit_tasks
        ADD CONSTRAINT FK_field_visit_tasks_created_by
        FOREIGN KEY (created_by) REFERENCES users(id)
      `);
    } catch (error) {
      // FK recreation might fail, continue
    }

    // Revert column names
    await queryRunner.query(`
      ALTER TABLE field_visit_tasks
      CHANGE COLUMN updated_date updated_at datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6)
    `);

    await queryRunner.query(`
      ALTER TABLE field_visit_tasks
      CHANGE COLUMN created_date created_at datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)
    `);

    // Revert estimated_duration default
    await queryRunner.query(`
      ALTER TABLE field_visit_tasks
      MODIFY COLUMN estimated_duration int NOT NULL DEFAULT 60
    `);

    // Revert decimal precision
    await queryRunner.query(`
      ALTER TABLE field_visit_tasks
      MODIFY COLUMN actual_amount_collected decimal(10,2) NULL
    `);

    await queryRunner.query(`
      ALTER TABLE field_visit_tasks
      MODIFY COLUMN expected_amount decimal(10,2) NULL
    `);

    // Revert status enum
    await queryRunner.query(`
      ALTER TABLE field_visit_tasks
      MODIFY COLUMN status enum('pending','assigned','in_progress','completed','failed','cancelled') NOT NULL DEFAULT 'pending'
    `);

    // Revert visit_type enum
    await queryRunner.query(`
      ALTER TABLE field_visit_tasks
      MODIFY COLUMN visit_type enum('collection','verification','legal_notice','asset_check') NOT NULL DEFAULT 'collection'
    `);

    // Drop added columns
    await queryRunner.query(`
      ALTER TABLE field_visit_tasks
      DROP COLUMN outcome
    `);

    await queryRunner.query(`
      ALTER TABLE field_visit_tasks
      DROP COLUMN actual_duration
    `);
  }
}
