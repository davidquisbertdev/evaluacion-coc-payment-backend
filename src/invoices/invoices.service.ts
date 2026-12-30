import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class InvoicesService {
  constructor(private readonly prisma: PrismaService) {}

  async findPending(code: string, serviceId?: number) {
    const invoices = await this.prisma.invoice.findMany({
      where: { code, serviceId, status: 'PENDING' },
      select: {
        id: true,
        code: true,
        period: true,
        amount: true,
        status: true,
        service: { select: { id: true, name: true } },
        customer: { select: { name: true } },
      },
      orderBy: { period: 'asc' },
    });

    if (invoices.length === 0) {
      const exists = await this.prisma.invoice.findFirst({
        where: { code, serviceId },
        select: { id: true },
      });

      if (!exists) {
        throw new NotFoundException('No encontramos ese código de cliente');
      }
    }
    return invoices;
  }
}
