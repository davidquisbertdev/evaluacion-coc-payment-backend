import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomBytes } from 'node:crypto';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateInvoicePaymentDto } from './dto/create-invoice-payment.dto.js';
import { CreatePackagePurchaseDto } from './dto/create-package-purchase.dto.js';
import { CreateRechargeDto } from './dto/create-recharge.dto.js';
import { FindTransactionsDto } from './dto/find-transactions.dto.js';

const MIN_AMOUNT = 1;
const MAX_AMOUNT = 13200;

const TRANSACTION_SELECT = {
  id: true,
  reference: true,
  transactionType: true,
  amount: true,
  status: true,
  phone: true,
  createdAt: true,
  service: { select: { id: true, name: true } },
  operator: { select: { id: true, name: true } },
  package: { select: { id: true, name: true, validityDays: true } },
  invoice: { select: { id: true, code: true, period: true } },
} satisfies Prisma.TransactionSelect;

@Injectable()
export class TransactionsService {
  constructor(private readonly prisma: PrismaService) {}

  async recharge(idempotencyKey: string, dto: CreateRechargeDto) {
    const previous = await this.findByKey(idempotencyKey);
    if (previous) {
      const sameData =
        previous.transactionType === 'RECHARGE' &&
        previous.operator?.id === dto.operatorId &&
        previous.phone === dto.phone &&
        previous.amount.equals(dto.amount);
      if (!sameData) {
        throw new ConflictException(
          'Esa clave ya se usó con otros datos. Genera una nueva',
        );
      }
      return previous;
    }
    if (previous) return previous;

    const amount = new Prisma.Decimal(dto.amount);
    if (amount.lt(MIN_AMOUNT) || amount.gt(MAX_AMOUNT)) {
      throw new BadRequestException(
        `El monto debe estar entre Bs ${MIN_AMOUNT} y Bs ${MAX_AMOUNT}`,
      );
    }
    await this.ensureActiveOperator(dto.operatorId);
    const service = await this.findActiveService('RECHARGE');

    const customer = await this.findOrCreateCustomer(dto.phone);

    return this.process({
      idempotencyKey,
      reference: this.createReference(),
      transactionType: 'RECHARGE',
      amount,
      phone: dto.phone,
      customerId: customer.id,
      serviceId: service.id,
      operatorId: dto.operatorId,
    });
  }

  async purchasePackage(idempotencyKey: string, dto: CreatePackagePurchaseDto) {
    const previous = await this.findByKey(idempotencyKey);
    if (previous) {
      const sameData =
        previous.package?.id === dto.packageId && previous.phone === dto.phone;
      if (!sameData) {
        throw new ConflictException(
          'Esa clave ya se usó con otros datos. Genera una nueva',
        );
      }
      return previous;
    }

    const pkg = await this.prisma.package.findUnique({
      where: { id: dto.packageId },
    });
    if (!pkg) throw new NotFoundException('El paquete no existe');
    if (pkg.status !== 'ACTIVE') {
      throw new ConflictException('El paquete está inactivo');
    }
    await this.ensureActiveOperator(pkg.operatorId);

    const service = await this.findActiveService('PACKAGE');
    const customer = await this.findOrCreateCustomer(dto.phone);

    return this.process({
      idempotencyKey,
      reference: this.createReference(),
      transactionType: 'PACKAGE',
      amount: pkg.price,
      phone: dto.phone,
      customerId: customer.id,
      serviceId: service.id,
      operatorId: pkg.operatorId,
      packageId: pkg.id,
    });
  }

  async payInvoice(idempotencyKey: string, dto: CreateInvoicePaymentDto) {
    const previous = await this.findByKey(idempotencyKey);
    if (previous) {
      if (previous.invoice?.id !== dto.invoiceId) {
        throw new ConflictException(
          'Esa clave ya se usó con otros datos. Genera una nueva',
        );
      }
      return previous;
    }

    const invoice = await this.prisma.invoice.findUnique({
      where: { id: dto.invoiceId },
      include: { service: true },
    });
    if (!invoice) throw new NotFoundException('La factura no existe');
    if (invoice.service.status !== 'ACTIVE') {
      throw new ConflictException('El servicio no está disponible');
    }

    const status = this.simulatePayment(invoice.code);

    try {
      return await this.prisma.$transaction(async (tx) => {
        if (status === 'EXITOSA') {
          const { count } = await tx.invoice.updateMany({
            where: { id: invoice.id, status: 'PENDING' },
            data: { status: 'PAID' },
          });
          if (count === 0) {
            throw new ConflictException('La factura ya fue pagada');
          }
        }

        return tx.transaction.create({
          data: {
            idempotencyKey,
            reference: this.createReference(),
            transactionType: 'INVOICE',
            amount: invoice.amount,
            status,
            customerId: invoice.customerId,
            serviceId: invoice.serviceId,
            invoiceId: invoice.id,
          },
          select: TRANSACTION_SELECT,
        });
      });
    } catch (error) {
      const repeated = await this.findByKey(idempotencyKey);
      if (repeated) return repeated;
      throw error;
    }
  }

  async findAll(query: FindTransactionsDto) {
    const { status, type, from, to, page, limit } = query;
    const where: Prisma.TransactionWhereInput = {
      status,
      transactionType: type,
      createdAt: {
        // -04:00 es la hora de Bolivia; la base guarda las fechas en UTC.
        gte: from ? new Date(`${from}T00:00:00-04:00`) : undefined,
        lte: to ? new Date(`${to}T23:59:59.999-04:00`) : undefined,
      },
    };

    // Trae una página y cuenta el total que cumple los filtros.
    const [data, total] = await this.prisma.$transaction([
      this.prisma.transaction.findMany({
        where,
        select: TRANSACTION_SELECT,
        orderBy: { id: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.transaction.count({ where }),
    ]);
    return { data, total, page, limit };
  }

  async findOne(where: { id: number } | { reference: string }) {
    const transaction = await this.prisma.transaction.findUnique({
      where,
      select: TRANSACTION_SELECT,
    });
    if (!transaction) throw new NotFoundException('La transacción no existe');
    return transaction;
  }

  private async process(data: Prisma.TransactionUncheckedCreateInput) {
    let id: number;
    try {
      const created = await this.prisma.transaction.create({ data });
      id = created.id;
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        const previous = await this.findByKey(data.idempotencyKey);
        if (previous) return previous;
      }
      throw error;
    }

    return this.prisma.transaction.update({
      where: { id },
      data: { status: this.simulatePayment(data.phone) },
      select: TRANSACTION_SELECT,
    });
  }

  private simulatePayment(phone?: string | null) {
    return phone?.endsWith('99') ? 'FALLIDA' : 'EXITOSA';
  }

  private createReference() {
    return `TX-${randomBytes(6).toString('hex').toUpperCase()}`;
  }

  private findByKey(idempotencyKey: string) {
    return this.prisma.transaction.findUnique({
      where: { idempotencyKey },
      select: TRANSACTION_SELECT,
    });
  }

  private async findOrCreateCustomer(phone: string) {
    await this.prisma.customer.createMany({
      data: [{ phone }],
      skipDuplicates: true,
    });
    return this.prisma.customer.findUniqueOrThrow({ where: { phone } });
  }

  private async ensureActiveOperator(id: number) {
    const operator = await this.prisma.operator.findUnique({ where: { id } });
    if (!operator) throw new NotFoundException('El operador no existe');
    if (operator.status !== 'ACTIVE') {
      throw new ConflictException('El operador está inactivo');
    }
  }

  private async findActiveService(type: 'RECHARGE' | 'PACKAGE') {
    const service = await this.prisma.service.findFirst({
      where: { type, status: 'ACTIVE' },
      orderBy: { id: 'asc' },
    });
    if (!service) throw new ConflictException('El servicio no está disponible');
    return service;
  }
}
