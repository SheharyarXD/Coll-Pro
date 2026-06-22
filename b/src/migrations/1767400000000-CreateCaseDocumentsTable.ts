import {
    MigrationInterface,
    QueryRunner,
    Table,
    TableForeignKey,
} from 'typeorm';

export class CreateCaseDocumentsTable1767400000000
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'case_documents',
        columns: [
          {
            name: 'id',
            type: 'int',
            isPrimary: true,
            isGenerated: true,
            generationStrategy: 'increment',
          },
          {
            name: 'case_id',
            type: 'int',
          },
          {
            name: 'file_name',
            type: 'varchar',
            length: '255',
          },
          {
            name: 'original_name',
            type: 'varchar',
            length: '255',
          },
          {
            name: 'file_path',
            type: 'varchar',
            length: '500',
          },
          {
            name: 'mime_type',
            type: 'varchar',
            length: '255',
            isNullable: true,
          },
          {
            name: 'file_type',
            type: 'varchar',
            length: '50',
          },
          {
            name: 'file_size',
            type: 'int',
          },
          {
            name: 'uploaded_by',
            type: 'int',
            isNullable: true,
          },
          {
            name: 'created_at',
            type: 'datetime',
            precision: 6,
            default: 'CURRENT_TIMESTAMP(6)',
          },
        ],
      }),
      true,
    );

    const table = await queryRunner.getTable('case_documents');
    const foreignKeys = table?.foreignKeys ?? [];

    const hasFkCase = foreignKeys.some(
      (fk) =>
        fk.columnNames.length === 1 &&
        fk.columnNames[0] === 'case_id' &&
        fk.referencedTableName === 'cases' &&
        fk.referencedColumnNames.length === 1 &&
        fk.referencedColumnNames[0] === 'id',
    );

    if (!hasFkCase) {
      await queryRunner.createForeignKey(
        'case_documents',
        new TableForeignKey({
          name: 'FK_case_documents_case',
          columnNames: ['case_id'],
          referencedTableName: 'cases',
          referencedColumnNames: ['id'],
          onDelete: 'CASCADE',
          onUpdate: 'CASCADE',
        }),
      );
    }

    const hasFkUser = foreignKeys.some(
      (fk) =>
        fk.columnNames.length === 1 &&
        fk.columnNames[0] === 'uploaded_by' &&
        fk.referencedTableName === 'users' &&
        fk.referencedColumnNames.length === 1 &&
        fk.referencedColumnNames[0] === 'id',
    );

    if (!hasFkUser) {
      await queryRunner.createForeignKey(
        'case_documents',
        new TableForeignKey({
          name: 'FK_case_documents_user',
          columnNames: ['uploaded_by'],
          referencedTableName: 'users',
          referencedColumnNames: ['id'],
          onDelete: 'SET NULL',
          onUpdate: 'CASCADE',
        }),
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropForeignKey('case_documents', 'FK_case_documents_user');
    await queryRunner.dropForeignKey('case_documents', 'FK_case_documents_case');
    await queryRunner.dropTable('case_documents');
  }
}
