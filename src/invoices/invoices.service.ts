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
      throw new NotFoundException('No hay deudas pendientes para ese código');
    }
    return invoices;
  }
}
