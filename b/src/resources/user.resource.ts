import { User } from '../user/entities/user.entity';

interface UserWithStats extends User {
  activeTasks?: number;
  callsToday?: number;
  callsThisWeek?: number;
  callsMade?: number;
  callSuccessRate?: number;
  avgCallDuration?: number;
}

export class UserResource {
  static toResponse(user: UserWithStats): any {
    return {
      ...user,
      password: null,
      id: user.id,
      name: user.name,
      roleId: user?.role?.id,
      role: user?.role?.name || 'n/a',
      role_slug: user?.role?.slug || 'n/a',
      avatar: user.avatar,
      ext: user.ext,
      status: user.status,
      liveStatus: user.liveStatus,
      activeTasks: user.activeTasks || 0,
      // Calculated from call_records in controller
      callsToday: user.callsToday || 0,
      callsThisWeek: user.callsThisWeek || 0,
      callSuccessRate: user.callSuccessRate || 0,
      avgCallDuration: user.avgCallDuration || 0,
      callsMade: user.callsMade || 0,
      // TODO: Calculate these from other sources
      targetAchievement: 0, // To be calculated based on targets and achievements
      amountCollected: 0, // To be calculated from payments table
      ptpRate: 0, // To be calculated from promises vs fulfilled
      lastLogin: user.lastLogin ? new Date(user.lastLogin).toISOString() : null,
      staffNo: user.staffNo,
      icNumber: user.icNumber,
      phoneNumber: (user as any).phoneNumber,
      pinfl: (user as any).pinfl,
      passportNumber: (user as any).passportNumber,
      passportIssueDate: (user as any).passportIssueDate
        ? new Date((user as any).passportIssueDate).toISOString().split('T')[0]
        : null,
      passportIssuePlace: (user as any).passportIssuePlace,
      employeeAddress: (user as any).employeeAddress,
      dateOfBirth: user.dateOfBirth ? new Date(user.dateOfBirth) : null,
      emergencyContactName: user.emergencyContactName,
      emergencyContactNumber: user.emergencyContactNumber,
      gender: user.gender,
      officerType: user?.role?.name,
      designation: user.designation,
      legalCode: user.legalCode,
      contact: user.emergencyContactNumber,
      accessLevel: user.accessLevel,
      login: user.username,
      approved: user.approved ?? false,
      permissions: user?.role?.permissions
        ? user.role.permissions.map((permission) => permission.slug)
        : [],
      client: user.clients ? user.clients.map((client) => client.name) : [],
      managerIds: user.manager ? [user.manager.id] : [],
      subordinateIds: user.subordinates
        ? user.subordinates.map((subordinate) => subordinate.id)
        : [],
      branchId: String(user?.branch?.id || ''),
    };
  }

  static toCollection(users: UserWithStats[]) {
    return users.map((user) => this.toResponse(user));
  }
}
