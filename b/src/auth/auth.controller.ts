import { BadRequestException, Body, Controller, Post, Request, UseGuards } from '@nestjs/common';
import {
  ApiBody,
  ApiOperation,
  ApiProperty,
  ApiResponse,
} from '@nestjs/swagger';
import { Permissions } from 'src/common/decorators/permissions.decorator';
import { Roles } from 'src/common/decorators/roles.decorator';
import { UserResource } from 'src/resources/user.resource';
import { User } from '../user/entities/user.entity';
import { AuthService } from './auth.service';
import { RegisterFieldAgentDto } from './dto/register-field-agent.dto';
import { JwtAuthGuard } from './jwt-auth.guard';
import { PermissionsGuard } from './permissions.guard';
import { RolesGuard } from './roles.guard';

class LoginDto {
  @ApiProperty({ example: 'admin', description: 'Username of the user' })
  username: string;

  @ApiProperty({ example: '12345678', description: 'Password of the user' })
  password: string;
}

class LoginResponseDto {
  @ApiProperty({ description: 'Auth JWT' })
  access_token: string;
  @ApiProperty({ description: 'User Object' })
  user: User; // You can replace 'any' with a UserResponseDto for detailed structure
}
@Controller()
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @ApiOperation({ summary: 'Login user and return JWT token' })
  @ApiBody({
    description: 'User login credentials',
    type: LoginDto,
  })
  @ApiResponse({
    status: 200,
    description: 'User logged in successfully.',
    type: LoginResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Invalid credentials.',
  })
  async login(
    @Request() req,
    @Body() body: { username: string; password: string },
  ) {
    const user = await this.authService.validateUser(
      body.username,
      body.password,
    );
    if (!user) throw new Error('Invalid username or password');
    if (user.status === 'block')
      throw new Error('Your Account Blocked. Please contact Administration!');

    const status = await this.authService.timeCheck(user);
    if (!status)
      throw new Error(
        'Your Account Blocked due to late login. Please contact Administration!',
      );
    const userResponse = UserResource.toResponse(user);
    userResponse.level = user.role.level;
    return {
      access_token: await this.authService.login(user, req),
      user: userResponse,
    };
  }

  @Post('profile')
  @UseGuards(JwtAuthGuard)
  getProfile(@Request() req) {
    return req.user;
  }

  @Post('admin-area')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  adminAccess(@Request() req) {
    return { message: 'Welcome, admin', user: req.user };
  }

  @Post('report')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @Permissions('dashboard')
  viewReport(@Request() req) {
    return { message: 'Report data', user: req.user };
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Logout user and log logout reason' })
  @ApiBody({
    description: 'Logout reason',
    schema: {
      type: 'object',
      properties: {
        logoutReason: {
          type: 'string',
          description: 'Reason for logout',
          example: 'User manually logged out',
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'User logged out successfully.',
  })
  async logout(@Request() req, @Body() body: { logoutReason?: string }) {
    const ipAddress = req.ip || req.connection?.remoteAddress;
    const userAgent = req.headers['user-agent'];

    await this.authService.logout(
      req.user.id,
      body.logoutReason || 'No reason provided',
      ipAddress,
      userAgent,
    );

    return { message: 'Logged out successfully' };
  }

  @Post('register-field-agent')
  @ApiOperation({
    summary: 'Register a Field Agent user (phone-based username)',
  })
  async registerFieldAgent(@Body() dto: RegisterFieldAgentDto) {
    if (dto.password !== dto.confirmPassword) {
      throw new BadRequestException('Password and confirm password do not match');
    }

    const created = await this.authService.registerFieldAgent(dto);
    return UserResource.toResponse(created);
  }
}
