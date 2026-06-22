import { DataSource, In } from 'typeorm';
import { Permission } from '../permission/entities/permission.entity';
import { Role } from '../role/entities/role.entity';

export async function seedRoles(dataSource: DataSource) {
  const roleRepository = dataSource.getRepository(Role);
  const permissionRepository = dataSource.getRepository(Permission);

  const roles = [
    {
      id: 1,
      name: 'Director',
      level: 1,
      permissions: [
        1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20,
        21, 22, 23, 24, 25, 26, 27, 28, 29,
      ],
    },
    {
      id: 2,
      name: 'Manager',
      level: 2,
      permissions: [1, 2, 4, 6, 7, 8, 9, 10, 14, 16, 20],
    },
    {
      id: 3,
      name: 'Team Leader',
      level: 2,
      isDefault: true,
      permissions: [1, 6, 7, 8, 9, 10, 14],
    },
    {
      id: 4,
      name: 'Collector',
      level: 3,
      permissions: [1, 6, 7, 8, 9, 10, 11],
    },
    { id: 5, name: 'auditor', level: 5, permissions: [1, 5, 6] },
    {
      id: 6,
      name: 'Supervisor',
      level: 2,
      permissions: [1, 2, 4, 6, 7, 8, 9, 10, 14, 16, 20],
    },
    {
      id: 7,
      name: 'Field Agent',
      level: 4,
      permissions: [29, 30, 31],
    },
  ];
  for (const role of roles) {
    // Fetch permission objects by ID
    const permissionObjects = await permissionRepository.find({
      where: { id: In(role.permissions) },
    });
    // Attach permissions
    const newRole = roleRepository.create({
      id: role.id,
      name: role.name,
      level: role.level,
      isDefault: role?.isDefault || false,
      permissions: permissionObjects,
    });

    await roleRepository.save(newRole);
  }

  console.log('✅ Roles seeded!');
}
