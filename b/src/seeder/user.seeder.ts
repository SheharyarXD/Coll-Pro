import { DataSource } from 'typeorm';
import { User } from '../user/entities/user.entity';
import { Role } from '../role/entities/role.entity';
import * as bcrypt from 'bcrypt';
export async function seedUser(dataSource: DataSource) {
  const userRepository = dataSource.getRepository(User);
  const roleRepository = dataSource.getRepository(Role);

  const users = [
    {
      id: 1,
      username: 'admin',
      name: 'Admin User',
      email: 'admin@example.com',
      password: '12345678', // Make sure to hash if needed
      status: 'active',
      liveStatus: 'offline',
      avatar: 'https://example.com/avatar.png',
      ext: '123',
      lastLogin: new Date().toISOString(),
      staffNo: 'ST1234',
      icNumber: 'IC12345678',
      dateOfBirth: '1990-01-01',
      emergencyContactName: 'John Doe',
      emergencyContactNumber: '0123456789',
      gender: 'male',
      officerType: 'regular',
      designation: 'Director',
      legalCode: 'LGC123',
      accessLevel: 'admin',
      roleId: 1, // Must match an existing role ID
      campaigns: [],
    },
    {
      id: 2,
      username: 'manager',
      name: 'Manager User',
      email: 'manager@example.com',
      password: '12345678', // Make sure to hash if needed
      status: 'active',
      liveStatus: 'offline',
      avatar: 'https://example.com/avatar.png',
      ext: '103',
      lastLogin: new Date().toISOString(),
      staffNo: 'ST1234',
      icNumber: 'IC12345678',
      dateOfBirth: '1990-01-01',
      emergencyContactName: 'Sid Matteo',
      emergencyContactNumber: '1122334455',
      gender: 'male',
      officerType: 'regular',
      designation: 'Manager',
      legalCode: 'LGC123',
      accessLevel: 'manager',
      roleId: 2, // Must match an existing role ID
      campaigns: [],
    },
  ];

  for (const user of users) {
    const role = await roleRepository.findOne({ where: { id: user.roleId } });
    if (!role) continue;

    const existingUser = await userRepository.findOne({ where: { username: user.username } });

    const hashedPassword = await bcrypt.hash(user.password, 10);

    if (existingUser) {
      existingUser.username = user.username;
      existingUser.name = user.name;
      existingUser.password = hashedPassword;
      existingUser.status = user.status;
      existingUser.liveStatus = user.liveStatus;
      existingUser.avatar = user.avatar;
      existingUser.ext = user.ext;
      existingUser.lastLogin = new Date(user.lastLogin);
      existingUser.staffNo = user.staffNo;
      existingUser.icNumber = user.icNumber;
      existingUser.emergencyContactName = user.emergencyContactName;
      existingUser.emergencyContactNumber = user.emergencyContactNumber;
      existingUser.gender = user.gender;
      existingUser.officerType = user.officerType;
      existingUser.designation = user.designation;
      existingUser.legalCode = user.legalCode;
      existingUser.accessLevel = user.accessLevel;
      existingUser.role = role;

      await userRepository.save(existingUser);
      console.log(`🔄 Updated user: ${user.email}`);
    } else {
      const { roleId: _, password, ...newUser } = user;
      const createdUser = userRepository.create({
        ...newUser,
        password: hashedPassword,
        role,
      });
      await userRepository.save(createdUser);
    }
  }
  console.log('✅ User seeded!');
}
