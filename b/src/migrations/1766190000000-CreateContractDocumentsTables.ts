import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateContractDocumentsTables1766190000000
  implements MigrationInterface
{
  name = 'CreateContractDocumentsTables1766190000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS \`contract_documents\` (
        \`id\` int NOT NULL AUTO_INCREMENT,
        \`title\` varchar(255) NOT NULL,
        \`original_file_name\` varchar(255) NOT NULL,
        \`file_ext\` varchar(10) NOT NULL,
        \`mime_type\` varchar(255) NULL,
        \`file_size\` int NULL,
        \`storage_url\` varchar(500) NULL,
        \`created_by_user_id\` int NULL,
        \`current_version_id\` int NULL,
        \`created_at\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (\`id\`),
        INDEX \`idx_contract_documents_created_by\` (\`created_by_user_id\`),
        INDEX \`idx_contract_documents_current_version\` (\`current_version_id\`),
        CONSTRAINT \`fk_contract_documents_created_by\` FOREIGN KEY (\`created_by_user_id\`) REFERENCES \`users\`(\`id\`) ON DELETE SET NULL ON UPDATE NO ACTION
      ) ENGINE=InnoDB;
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS \`contract_document_versions\` (
        \`id\` int NOT NULL AUTO_INCREMENT,
        \`contract_document_id\` int NOT NULL,
        \`version_no\` int NOT NULL,
        \`content_html\` longtext NOT NULL,
        \`saved_by_user_id\` int NULL,
        \`saved_at\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (\`id\`),
        UNIQUE KEY \`uq_contract_document_versions_doc_version\` (\`contract_document_id\`, \`version_no\`),
        INDEX \`idx_contract_document_versions_doc\` (\`contract_document_id\`),
        INDEX \`idx_contract_document_versions_saved_by\` (\`saved_by_user_id\`),
        CONSTRAINT \`fk_contract_document_versions_doc\` FOREIGN KEY (\`contract_document_id\`) REFERENCES \`contract_documents\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION,
        CONSTRAINT \`fk_contract_document_versions_saved_by\` FOREIGN KEY (\`saved_by_user_id\`) REFERENCES \`users\`(\`id\`) ON DELETE SET NULL ON UPDATE NO ACTION
      ) ENGINE=InnoDB;
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS \`contract_document_field_agents\` (
        \`contract_document_id\` int NOT NULL,
        \`user_id\` int NOT NULL,
        PRIMARY KEY (\`contract_document_id\`, \`user_id\`),
        INDEX \`idx_contract_document_field_agents_user\` (\`user_id\`),
        CONSTRAINT \`fk_contract_document_field_agents_doc\` FOREIGN KEY (\`contract_document_id\`) REFERENCES \`contract_documents\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION,
        CONSTRAINT \`fk_contract_document_field_agents_user\` FOREIGN KEY (\`user_id\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION
      ) ENGINE=InnoDB;
    `);

    await queryRunner.query(`
      ALTER TABLE \`contract_documents\`
      ADD CONSTRAINT \`fk_contract_documents_current_version\`
      FOREIGN KEY (\`current_version_id\`) REFERENCES \`contract_document_versions\`(\`id\`) ON DELETE SET NULL ON UPDATE NO ACTION;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`contract_documents\` DROP FOREIGN KEY \`fk_contract_documents_current_version\``,
    );
    await queryRunner.query(`DROP TABLE IF EXISTS \`contract_document_field_agents\``);
    await queryRunner.query(`DROP TABLE IF EXISTS \`contract_document_versions\``);
    await queryRunner.query(`DROP TABLE IF EXISTS \`contract_documents\``);
  }
}
