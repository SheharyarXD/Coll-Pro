import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddUserLocationColumns1767900000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable('users');
    if (!table) return;

    const columns: TableColumn[] = [];

    if (!table.findColumnByName('district')) {
      columns.push(
        new TableColumn({
          name: 'district',
          type: 'varchar',
          length: '150',
          isNullable: true,
        }),
      );
    }

    if (!table.findColumnByName('region')) {
      columns.push(
        new TableColumn({
          name: 'region',
          type: 'varchar',
          length: '150',
          isNullable: true,
        }),
      );
    }

    if (!table.findColumnByName('address')) {
      columns.push(
        new TableColumn({
          name: 'address',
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
      const column = table.findColumnByName(name);
      if (column) {
        await queryRunner.dropColumn('users', column);
      }
    };

    await dropIfExists('address');
    await dropIfExists('region');
    await dropIfExists('district');
  }
}
