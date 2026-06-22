import { MigrationInterface, QueryRunner, Table, TableForeignKey } from 'typeorm';

export class CreateFieldVisitAttachmentsTable1733338800000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'field_visit_attachments',
        columns: [
          {
            name: 'id',
            type: 'int',
            isPrimary: true,
            isGenerated: true,
            generationStrategy: 'increment',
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
            name: 'file_type',
            type: 'varchar',
            length: '50',
          },
          {
            name: 'mime_type',
            type: 'varchar',
            length: '100',
          },
          {
            name: 'file_size',
            type: 'int',
          },
          {
            name: 'attachment_type',
            type: 'enum',
            enum: ['photo', 'document', 'signature', 'receipt', 'other'],
            default: "'photo'",
          },
          {
            name: 'description',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'gps_latitude',
            type: 'decimal',
            precision: 10,
            scale: 7,
            isNullable: true,
          },
          {
            name: 'gps_longitude',
            type: 'decimal',
            precision: 10,
            scale: 7,
            isNullable: true,
          },
          {
            name: 'task_id',
            type: 'int',
          },
          {
            name: 'uploaded_by',
            type: 'int',
            isNullable: true,
          },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
      true,
    );

    const table = await queryRunner.getTable('field_visit_attachments');
    const foreignKeys = table?.foreignKeys ?? [];

    const hasFkTask = foreignKeys.some(
      (fk) =>
        fk.columnNames.length === 1 &&
        fk.columnNames[0] === 'task_id' &&
        fk.referencedTableName === 'field_visit_tasks' &&
        fk.referencedColumnNames.length === 1 &&
        fk.referencedColumnNames[0] === 'id',
    );

    const hasFkUser = foreignKeys.some(
      (fk) =>
        fk.columnNames.length === 1 &&
        fk.columnNames[0] === 'uploaded_by' &&
        fk.referencedTableName === 'users' &&
        fk.referencedColumnNames.length === 1 &&
        fk.referencedColumnNames[0] === 'id',
    );

    // Add foreign key to field_visit_tasks
    if (!hasFkTask) {
      await queryRunner.createForeignKey(
        'field_visit_attachments',
        new TableForeignKey({
          name: 'FK_field_visit_attachments_task',
          columnNames: ['task_id'],
          referencedTableName: 'field_visit_tasks',
          referencedColumnNames: ['id'],
          onDelete: 'CASCADE',
          onUpdate: 'CASCADE',
        }),
      );
    }

    // Add foreign key to users
    if (!hasFkUser) {
      await queryRunner.createForeignKey(
        'field_visit_attachments',
        new TableForeignKey({
          name: 'FK_field_visit_attachments_user',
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
    await queryRunner.dropForeignKey(
      'field_visit_attachments',
      'FK_field_visit_attachments_user',
    );
    await queryRunner.dropForeignKey(
      'field_visit_attachments',
      'FK_field_visit_attachments_task',
    );
    await queryRunner.dropTable('field_visit_attachments');
  }
}
