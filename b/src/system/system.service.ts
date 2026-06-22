import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import type { Systeminformation } from 'systeminformation';
import * as si from 'systeminformation';

export type SystemHealthStatus = 'healthy' | 'warning' | 'critical';

export interface SystemHealthResponse {
  cpu: number;
  memory: number;
  disk: number;
  status: SystemHealthStatus;
  timestamp: string;
  cpuModel?: string;
  cpuCores?: number;
  loadAverage?: number[];
  totalMemory?: number;
  usedMemory?: number;
  freeMemory?: number;
  totalDisk?: number;
  usedDisk?: number;
  diskCount?: number;
  uptime?: number;
}

@Injectable()
export class SystemService {
  private readonly logger = new Logger(SystemService.name);

  async getSystemHealth(): Promise<SystemHealthResponse> {
    try {
      const [currentLoad, mem, fsSize, time, cpuInfo] = await Promise.all([
        si.currentLoad(),
        si.mem(),
        si.fsSize(),
        si.time(),
        si.cpu(),
      ]);

      const cpuUsage = Number(currentLoad.currentLoad.toFixed(2));
      const memoryUsage = Number(((mem.active / mem.total) * 100).toFixed(2));
  const totalDiskSize = fsSize.reduce((sum, disk) => sum + disk.size, 0);
  const totalDiskUsed = fsSize.reduce((sum, disk) => sum + disk.used, 0);
      const diskUsage = totalDiskSize
        ? Number(((totalDiskUsed / totalDiskSize) * 100).toFixed(2))
        : 0;

      const status = this.calculateStatus(cpuUsage, memoryUsage, diskUsage);

      return {
        cpu: cpuUsage,
        memory: memoryUsage,
        disk: diskUsage,
        status,
        timestamp: new Date().toISOString(),
        cpuModel: [cpuInfo.manufacturer, cpuInfo.brand]
          .filter(Boolean)
          .join(' ')
          .trim(),
        cpuCores: cpuInfo.cores ?? currentLoad.cpus?.length,
        loadAverage: this.buildLoadAverage(currentLoad),
        totalMemory: mem.total,
        usedMemory: mem.active,
        freeMemory: mem.available,
        totalDisk: totalDiskSize,
        usedDisk: totalDiskUsed,
        diskCount: fsSize.length,
        uptime: time.uptime,
      };
    } catch (error) {
      this.logger.error(
        'Failed to fetch system health metrics',
        (error as Error)?.stack,
      );
      throw new InternalServerErrorException('Unable to fetch system metrics');
    }
  }

  private calculateStatus(
    cpu: number,
    memory: number,
    disk: number,
  ): SystemHealthStatus {
    if (cpu > 85 || memory > 90 || disk > 95) {
      return 'critical';
    }
    if (cpu > 70 || memory > 80 || disk > 90) {
      return 'warning';
    }
    return 'healthy';
  }

  private buildLoadAverage(currentLoad: Systeminformation.CurrentLoadData) {
    const loadLookup = currentLoad as unknown as Record<string, number>;
    const avgLoad = loadLookup.avgload ?? loadLookup.avgLoad ?? 0;

    const perCoreLoad = currentLoad.cpus?.map((cpu) => cpu.load) ?? [];
    return [avgLoad, ...perCoreLoad.slice(0, 2)];
  }
}
