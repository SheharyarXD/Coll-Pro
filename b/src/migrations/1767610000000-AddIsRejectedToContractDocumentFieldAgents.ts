import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddIsRejectedToContractDocumentFieldAgents1767610000000
  implements MigrationInterface
{
  name = 'AddIsRejectedToContractDocumentFieldAgents1767610000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE \`contract_document_field_agents\`
      ADD COLUMN \`is_rejected\` tinyint(1) NOT NULL DEFAULT 0;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE \`contract_document_field_agents\`
      DROP COLUMN \`is_rejected\`;
    `);
  }
}
