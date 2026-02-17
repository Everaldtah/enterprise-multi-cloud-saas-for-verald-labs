import { Injectable } from '@nestjs/common';
import { prisma } from '@veraldlabs/database';
import { UsageMetricDto } from '@veraldlabs/common';

@Injectable()
export class UsageService {
  async logMetric(data: {
    organizationId: string;
    metric: string;
    value: number;
    userId?: string;
    metadata?: Record<string, any>;
  }): Promise<void> {
    await prisma.usageLog.create({
      data: {
        organizationId: data.organizationId,
        metric: data.metric,
        value: data.value,
        userId: data.userId,
        metadata: data.metadata,
      },
    });
  }

  async getMetrics(
    organizationId: string,
    metric?: string,
    startDate?: Date,
    endDate?: Date
  ): Promise<UsageMetricDto[]> {
    const where: any = { organizationId };

    if (metric) {
      where.metric = metric;
    }

    if (startDate || endDate) {
      where.timestamp = {};
      if (startDate) where.timestamp.gte = startDate;
      if (endDate) where.timestamp.lte = endDate;
    }

    const logs = await prisma.usageLog.findMany({
      where,
      orderBy: { timestamp: 'desc' },
      take: 1000,
    });

    return logs.map((log) => ({
      metric: log.metric,
      value: log.value,
      timestamp: log.timestamp,
      metadata: log.metadata as Record<string, any>,
    }));
  }

  async getSummary(organizationId: string): Promise<{
    totalRequests: number;
    totalTokens: number;
    totalStorage: number;
    periodStart: Date;
  }> {
    const periodStart = new Date();
    periodStart.setDate(periodStart.getDate() - 30); // Last 30 days

    const logs = await prisma.usageLog.findMany({
      where: {
        organizationId,
        timestamp: { gte: periodStart },
      },
    });

    const summary = {
      totalRequests: 0,
      totalTokens: 0,
      totalStorage: 0,
      periodStart,
    };

    for (const log of logs) {
      switch (log.metric) {
        case 'api_requests':
          summary.totalRequests += log.value;
          break;
        case 'ai_tokens':
          summary.totalTokens += log.value;
          break;
        case 'storage_mb':
          summary.totalStorage += log.value;
          break;
      }
    }

    return summary;
  }
}
