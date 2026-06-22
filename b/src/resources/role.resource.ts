import { Role } from '../role/entities/role.entity';

export class RoleResource {
  static toResponse(role: Partial<Role>): any {
    return {
      id: role.id,
      name: role.name,
      slug: role.slug,
      description: role.description,
      level: role.level,
      isActive: role.isActive,
      isDefault: role.isDefault,
      createdAt: role.createdAt,
      updatedAt: role.updatedAt,
      userCount: role.users?.length || 0,
      permissions: role.permissions
        ? role.permissions.map((item) => item.id)
        : [],
    };
  }
  static toCollection(roles: Role[]): any {
    return roles.map((role: Role): any => this.toResponse(role));
  }
}
