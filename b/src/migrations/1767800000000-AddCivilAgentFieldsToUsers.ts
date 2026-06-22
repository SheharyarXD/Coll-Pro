import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddCivilAgentFieldsToUsers1767800000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable('users');
    if (!table) return;

    const columns: TableColumn[] = [];

    if (!table.findColumnByName('phone_number')) {
      columns.push(
        new TableColumn({
          name: 'phone_number',
          type: 'varchar',
          length: '40',
          isNullable: true,
        }),
      );
    }

    if (!table.findColumnByName('pinfl')) {
      columns.push(
        new TableColumn({
          name: 'pinfl',
          type: 'varchar',
          length: '32',
          isNullable: true,
        }),
      );
    }

    if (!table.findColumnByName('passport_number')) {
      columns.push(
        new TableColumn({
          name: 'passport_number',
          type: 'varchar',
          length: '32',
          isNullable: true,
        }),
      );
    }

    if (!table.findColumnByName('passport_issue_date')) {
      columns.push(
        new TableColumn({
          name: 'passport_issue_date',
          type: 'date',
          isNullable: true,
        }),
      );
    }

    if (!table.findColumnByName('passport_issue_place')) {
      columns.push(
        new TableColumn({
          name: 'passport_issue_place',
          type: 'varchar',
          length: '191',
          isNullable: true,
        }),
      );
    }

    if (!table.findColumnByName('employee_address')) {
      columns.push(
        new TableColumn({
          name: 'employee_address',
          type: 'text',
          isNullable: true,
        }),
      );
    }

    if (columns.length > 0) {
      await queryRunner.addColumns('users', columns);
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable('users');
    if (!table) return;

    const dropIfExists = async (name: string) => {
      const col = table.findColumnByName(name);
      if (col) await queryRunner.dropColumn('users', name);
    };

    await dropIfExists('employee_address');
    await dropIfExists('passport_issue_place');
    await dropIfExists('passport_issue_date');
    await dropIfExists('passport_number');
    await dropIfExists('pinfl');
    await dropIfExists('phone_number');
  }
}
