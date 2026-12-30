import { Injectable } from '@nestjs/common';
import { TransactionStatus } from '../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async summary() {
    const groups = await this.prisma.transaction.groupBy({
      by: ['status'],
      _count: true,
      _sum: { amount: true },
    });

    return Object.values(TransactionStatus).map((status) => {
      const group = groups.find((g) => g.status === status);
      return {
        status,
        count: group?._count ?? 0,
        amount: group?._sum.amount?.toFixed(2) ?? '0.00',
      };
    });
  }
}
