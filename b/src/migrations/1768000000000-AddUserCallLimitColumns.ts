import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddUserCallLimitColumns1768000000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable('users');
    if (!table) return;

    const columns: TableColumn[] = [];

    if (!table.findColumnByName('inbound_call_limit')) {
      columns.push(
        new TableColumn({
          name: 'inbound_call_limit',
          type: 'int',
          isNullable: true,
          default: 0,
        }),
      );
    }

    if (!table.findColumnByName('outbound_call_limit')) {
      columns.push(
        new TableColumn({
          name: 'outbound_call_limit',
          type: 'int',
          isNullable: true,
          default: 0,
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
      const column = table.findColumnByName(name);
      if (column) {
        await queryRunner.dropColumn('users', column);
      }
    };

    await dropIfExists('outbound_call_limit');
    await dropIfExists('inbound_call_limit');
  }
}
