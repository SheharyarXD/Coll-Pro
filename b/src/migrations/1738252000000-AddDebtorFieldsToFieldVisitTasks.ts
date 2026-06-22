import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Migration to add missing debtor fields to field_visit_tasks table.
 * These fields are required by the FieldVisitTask entity.
 */
export class AddDebtorFieldsToFieldVisitTasks1738252000000
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Add debtor fields to field_visit_tasks
    await queryRunner.query(`
      ALTER TABLE \`field_visit_tasks\`
      ADD COLUMN \`debtor_name\` varchar(255) NOT NULL AFTER \`case_id\`,
      ADD COLUMN \`debtor_phone\` varchar(20) NULL AFTER \`debtor_name\`,
      ADD COLUMN \`debtor_address\` text NULL AFTER \`debtor_phone\`,
      ADD COLUMN \`address\` text NULL AFTER \`debtor_address\`,
      ADD COLUMN \`coordinates_lat\` decimal(10,7) NULL AFTER \`address\`,
      ADD COLUMN \`coordinates_lng\` decimal(10,7) NULL AFTER \`coordinates_lat\`,
      ADD COLUMN \`assigned_agent\` varchar(255) NULL AFTER \`assigned_agent_id\`,
      ADD COLUMN \`actual_start_time\` timestamp NULL AFTER \`scheduled_time\`,
      ADD COLUMN \`actual_end_time\` timestamp NULL AFTER \`actual_start_time\`,
      ADD COLUMN \`notes\` text NULL AFTER \`instructions\`,
      ADD COLUMN \`result\` enum('successful','debtor_not_found','refused_to_meet','partial_payment','promise_to_pay','dispute','other') NULL AFTER \`actual_amount_collected\`,
      ADD COLUMN \`result_notes\` text NULL AFTER \`result\`;
    `);

    console.log('Added debtor fields and additional columns to field_visit_tasks.');
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Rollback: remove added columns
    await queryRunner.query(`
      ALTER TABLE \`field_visit_tasks\`
      DROP COLUMN \`result_notes\`,
      DROP COLUMN \`result\`,
      DROP COLUMN \`notes\`,
      DROP COLUMN \`actual_end_time\`,
      DROP COLUMN \`actual_start_time\`,
      DROP COLUMN \`assigned_agent\`,
      DROP COLUMN \`coordinates_lng\`,
      DROP COLUMN \`coordinates_lat\`,
      DROP COLUMN \`address\`,
      DROP COLUMN \`debtor_address\`,
      DROP COLUMN \`debtor_phone\`,
      DROP COLUMN \`debtor_name\`;
    `);

    console.log('Removed debtor fields from field_visit_tasks.');
  }
}
