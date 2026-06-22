import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Migration to recreate field_visit_tasks and field_visit_reports tables
 * with references to User instead of the deleted FieldAgent entity.
 * Field agents are now Users with role level = 4.
 */
export class CreateFieldVisitTablesWithUserReferences1738251000000
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create field_visit_tasks table with assigned_agent_id referencing users
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS \`field_visit_tasks\` (
        \`id\` int NOT NULL AUTO_INCREMENT,
        \`case_id\` int NOT NULL,
        \`scheduled_date\` date NOT NULL,
        \`scheduled_time\` time NOT NULL,
        \`visit_type\` enum('collection','verification','legal_notice','asset_check') NOT NULL DEFAULT 'collection',
        \`priority\` enum('low','medium','high','urgent') NOT NULL DEFAULT 'medium',
        \`status\` enum('pending','assigned','in_progress','completed','failed','cancelled') NOT NULL DEFAULT 'pending',
        \`assigned_agent_id\` int NULL,
        \`assigned_date\` datetime(6) NULL,
        \`instructions\` text NULL,
        \`expected_amount\` decimal(10,2) NULL,
        \`actual_amount_collected\` decimal(10,2) NULL,
        \`estimated_duration\` int NOT NULL DEFAULT 60 COMMENT 'Estimated duration in minutes',
        \`created_by\` int NULL,
        \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        PRIMARY KEY (\`id\`),
        INDEX \`IDX_field_visit_tasks_case_id\` (\`case_id\`),
        INDEX \`IDX_field_visit_tasks_assigned_agent_id\` (\`assigned_agent_id\`),
        INDEX \`IDX_field_visit_tasks_status\` (\`status\`),
        INDEX \`IDX_field_visit_tasks_scheduled_date\` (\`scheduled_date\`),
        CONSTRAINT \`FK_field_visit_tasks_case\` FOREIGN KEY (\`case_id\`) REFERENCES \`cases\` (\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION,
        CONSTRAINT \`FK_field_visit_tasks_agent\` FOREIGN KEY (\`assigned_agent_id\`) REFERENCES \`users\` (\`id\`) ON DELETE SET NULL ON UPDATE NO ACTION,
        CONSTRAINT \`FK_field_visit_tasks_created_by\` FOREIGN KEY (\`created_by\`) REFERENCES \`users\` (\`id\`) ON DELETE SET NULL ON UPDATE NO ACTION
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    console.log('Created field_visit_tasks table with User references.');

    // Create field_visit_reports table with agent_id referencing users
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS \`field_visit_reports\` (
        \`id\` int NOT NULL AUTO_INCREMENT,
        \`task_id\` int NOT NULL,
        \`agent_id\` int NOT NULL,
        \`visit_date\` date NOT NULL,
        \`visit_time\` time NOT NULL,
        \`arrival_time\` datetime NULL,
        \`departure_time\` datetime NULL,
        \`duration\` int NULL COMMENT 'Duration in minutes',
        \`visit_result\` enum('successful','debtor_not_found','refused_to_meet','partial_payment','promise_to_pay','dispute','other') NOT NULL,
        \`debtor_response\` enum('cooperative','hostile','neutral','unavailable') NOT NULL,
        \`payment_received\` decimal(10,2) NULL,
        \`payment_method\` enum('cash','bank_transfer','check','mobile_payment') NULL,
        \`payment_reference\` varchar(100) NULL,
        \`promise_amount\` decimal(10,2) NULL,
        \`promise_date\` date NULL,
        \`next_visit_required\` tinyint NOT NULL DEFAULT 0,
        \`next_visit_date\` date NULL,
        \`remarks\` text NULL,
        \`gps_latitude\` decimal(10,8) NULL,
        \`gps_longitude\` decimal(11,8) NULL,
        \`gps_accuracy\` decimal(8,2) NULL,
        \`signature\` text NULL,
        \`witness_name\` varchar(255) NULL,
        \`witness_phone\` varchar(20) NULL,
        \`review_status\` enum('pending','approved','rejected') NOT NULL DEFAULT 'pending',
        \`review_notes\` text NULL,
        \`reviewed_by\` int NULL,
        \`reviewed_at\` datetime NULL,
        \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`synced_at\` datetime NULL,
        PRIMARY KEY (\`id\`),
        INDEX \`IDX_field_visit_reports_task_id\` (\`task_id\`),
        INDEX \`IDX_field_visit_reports_agent_id\` (\`agent_id\`),
        INDEX \`IDX_field_visit_reports_visit_date\` (\`visit_date\`),
        INDEX \`IDX_field_visit_reports_review_status\` (\`review_status\`),
        CONSTRAINT \`FK_field_visit_reports_task\` FOREIGN KEY (\`task_id\`) REFERENCES \`field_visit_tasks\` (\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION,
        CONSTRAINT \`FK_field_visit_reports_agent\` FOREIGN KEY (\`agent_id\`) REFERENCES \`users\` (\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION,
        CONSTRAINT \`FK_field_visit_reports_reviewed_by\` FOREIGN KEY (\`reviewed_by\`) REFERENCES \`users\` (\`id\`) ON DELETE SET NULL ON UPDATE NO ACTION
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    console.log('Created field_visit_reports table with User references.');
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Rollback: drop the tables
    await queryRunner.query('DROP TABLE IF EXISTS `field_visit_reports`');
    await queryRunner.query('DROP TABLE IF EXISTS `field_visit_tasks`');
    console.log('Dropped field_visit_tasks and field_visit_reports tables.');
  }
}
