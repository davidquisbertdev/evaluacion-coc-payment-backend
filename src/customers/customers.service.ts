import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class CustomersService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.customer.findMany({
      select: {
        id: true,
        name: true,
        documentNumber: true,
        phone: true,
        // Cuántas operaciones hizo cada cliente.
        _count: { select: { transactions: true } },
      },
      orderBy: { id: 'desc' },
      take: 200,
    });
  }
}
