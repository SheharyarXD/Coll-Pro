import { Injectable } from '@nestjs/common';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { AssignPermissionDto } from './dto/assign-permission.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Role } from './entities/role.entity';
import { DataSource, In, Repository } from 'typeorm';
import { Permission } from '../permission/entities/permission.entity';

@Injectable()
export class RoleService {
  constructor(
    private dataSource: DataSource,
    @InjectRepository(Role)
    private roleRepository: Repository<Role>,
    @InjectRepository(Permission)
    private permissionRepository: Repository<Permission>,
  ) {}
  async create(createRoleDto: CreateRoleDto): Promise<Role> {
    const { name, description, level, isActive, isDefault, permissions } =
      createRoleDto;
    if (isDefault) {
      // Set all other roles' isDefault to false
      await this.roleRepository
        .createQueryBuilder()
        .update()
        .set({ isDefault: false })
        .where('isDefault = :isDefault', { isDefault: true })
        .execute();
    }

    const role = this.roleRepository.create({
      name,
      description,
      level,
      isActive,
      isDefault,
    });

    // Save the role first
    const savedRole = await this.roleRepository.save(role);
    // Now assign permissions if needed
    if (permissions && permissions.length) {
      savedRole.permissions = await this.permissionRepository.find({
        where: { id: In(permissions) },
      });
      await this.roleRepository.save(savedRole); // update with relations
    }

    return savedRole;
  }

  findAll() {
    return this.roleRepository.find({ relations: ['permissions', 'users'] });
  }

  findOne(id: number) {
    return this.roleRepository.findOne({ where: { id } });
  }

  async update(id: number, updateRoleDto: UpdateRoleDto) {
    const role = await this.roleRepository.findOne({ where: { id } });
    if (!role) throw new Error('Role not found');

    if (updateRoleDto.isDefault) {
      // Set all other roles' isDefault to false
      await this.roleRepository
        .createQueryBuilder()
        .update()
        .set({ isDefault: false })
        .where('isDefault = :isDefault', { isDefault: true })
        .execute();
    }
    role.name = updateRoleDto.name;
    role.description = updateRoleDto.description;
    role.isActive = updateRoleDto.isActive;
    role.level = updateRoleDto.level;
    role.isDefault = updateRoleDto.isDefault;
    if (updateRoleDto?.permissions && updateRoleDto.permissions.length) {
      role.permissions = await this.permissionRepository.find({
        where: { id: In(updateRoleDto.permissions) },
      });
    }
    await this.roleRepository.save(role);
    return role;
  }

  remove(id: number) {
    return this.roleRepository.delete(id);
  }
  async assignPermission(id: number, assignPermissionDto: AssignPermissionDto) {
    const { permissionIds } = assignPermissionDto;

    if (!Array.isArray(permissionIds) || permissionIds.length === 0) {
      throw new Error('permissionIds must be a non-empty array');
    }

    // 1. Fetch role with relations if needed
    const role = await this.roleRepository.findOne({
      where: { id },
      relations: ['permissions'],
    });

    if (!role) {
      throw new Error(`Role with ID ${id} not found`);
    }

    // 2. Fetch new permissions
    const permissions = await this.permissionRepository.find({
      where: { id: In(permissionIds) },
    });

    if (permissions.length !== permissionIds.length) {
      const foundIds = permissions.map((p) => p.id);
      const missing = permissionIds.filter((id) => !foundIds.includes(id));
      throw new Error(`Permissions not found: [${missing.join(', ')}]`);
    }

    // 3. Assign new permissions (TypeORM handles pivot table)
    role.permissions = permissions;

    await this.roleRepository.save(role);

    return {
      message: 'Permissions assigned successfully',
      roleId: role.id,
      permissions: permissions.map((p) => ({ id: p.id, name: p.name })), // optional: return summary
    };
  }
}
