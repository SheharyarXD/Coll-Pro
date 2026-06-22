import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { UserService } from './user/user.service';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class AppGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;
  event: ['user_online', 'call-popup', 'batch_import_completed', 'test_job'];

  // Store socket.id -> userId
  private socketUserMap: Map<string, number> = new Map();
  // Store userId -> Set of socket ids (to support multiple tabs/devices)
  private userSockets: Map<number, Set<string>> = new Map();
  private userStatus: Map<number, string> = new Map();

  constructor(private readonly userService: UserService) {}

  async handleConnection(client: Socket) {
    console.log(`Client connected: ${client.id}`);

    // If using auth
    const userId = Number(client.handshake.auth.userId);

    // If using query
    // const userId = Number(client.handshake.query.userId);

    if (userId) {
      this.socketUserMap.set(client.id, userId);

      if (!this.userSockets.has(userId)) {
        this.userSockets.set(userId, new Set());
      }
      this.userSockets.get(userId)?.add(client.id);

      this.userStatus.set(userId, 'Available');
      await this.userService.updateStatus(userId, 'Available');
    }
    this.broadcastOnlineUsers();
  }

  async handleDisconnect(client: Socket) {
    const userId = this.socketUserMap.get(client.id);
    this.socketUserMap.delete(client.id);
    if (userId) {
      const sockets = this.userSockets.get(userId);
      if (sockets) {
        sockets.delete(client.id);
        if (sockets.size === 0) {
          this.userSockets.delete(userId);
          this.userStatus.delete(userId);
          await this.userService.updateStatus(userId, 'Offline');
        }
      }
    }
    this.broadcastOnlineUsers();
  }

  broadcast(event: string, payload: any) {
    if (!this.server) {
      console.log(`No WebSocket server active, skipping emit: ${event}`);
      return;
    }
    this.server.emit(event, payload);
  }

  // 🔹 Example 1: Call Updates
  @SubscribeMessage('call_update')
  handleCallUpdate(
    @MessageBody() data: { callId: string; status: string },
  ): void {
    console.log('Call update:', data);
    this.server.emit('call_update', data);
  }

  // 🔹 Example 2: Dashboard Updates
  @SubscribeMessage('dashboard_update')
  handleDashboardUpdate(
    @MessageBody() data: { metric: string; value: number },
  ): void {
    console.log('Dashboard update:', data);
    this.server.emit('dashboard_update', data);
  }

  @SubscribeMessage('update_user_live_status')
  async handleUpdateUserLiveStatus(
    @MessageBody() data: { userId: number; status: string },
  ) {
    await this.userService.updateStatus(data.userId, data.status);
    this.userStatus.set(data.userId, data.status);
    this.broadcastOnlineUsers();
  }
  private broadcastOnlineUsers() {
    const users = Array.from(this.userSockets.keys()).map((userId) => ({
      userId,
      status: this.userStatus.get(userId) || 'Offline',
    }));
    this.server.emit('user_online', {
      onlineUsers: users.filter(
        (u) => u.status === 'Available' || u.status === 'On Call',
      ).length,
      availableUsers: users.filter((u) => u.status === 'Available').length,
      onCallUsers: users.filter((u) => u.status === 'On Call').length,
      users: users,
    });
  }

  @SubscribeMessage('authenticate')
  async handleAuth(client: Socket, data: { userId: number }) {
    this.socketUserMap.set(client.id, data.userId);
    if (!this.userSockets.has(data.userId)) {
      this.userSockets.set(data.userId, new Set());
      this.userStatus.set(data.userId, 'Available');
    }
    this.userSockets.get(data.userId)?.add(client.id);
    await this.userService.updateStatus(data.userId, 'Available');
    this.broadcastOnlineUsers();
  }

  @SubscribeMessage('logout')
  async handleLogout(client: Socket, data: { userId: number; status: string }) {
    this.socketUserMap.delete(client.id);
    this.userStatus.set(data.userId, data.status); // e.g. "offline"
    await this.userService.updateStatus(data.userId, data.status);
    this.broadcastOnlineUsers();
    // client.disconnect();
  }
}
