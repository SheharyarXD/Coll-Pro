import { DataSource } from 'typeorm';
import { Crmmodule } from '../crmmodule/entities/crmmodule.entity';

export async function seedModules(dataSource: DataSource) {
  const repo = dataSource.getRepository(Crmmodule);

  const modules = [
    { name: 'soft module' },
    { name: 'hard module' },
    { name: 'legal module' },
  ];

  for (const m of modules) {
    const exists = await repo.findOne({ where: { name: m.name } });
    if (!exists) {
      const entity = repo.create({ name: m.name });
      await repo.save(entity);
    }
  }

  console.log('✅ Modules seeded!');
}
