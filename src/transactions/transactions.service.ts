import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomBytes } from 'node:crypto';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreatePackagePurchaseDto } from './dto/create-package-purchase.dto.js';
import { CreateRechargeDto } from './dto/create-recharge.dto.js';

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
    // 1. ¿Ya se procesó este intento?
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

    // 2. El paquete debe existir y estar activo, igual que su operador.
    const pkg = await this.prisma.package.findUnique({
      where: { id: dto.packageId },
    });
    if (!pkg) throw new NotFoundException('El paquete no existe');
    if (pkg.status !== 'ACTIVE') {
      throw new ConflictException('El paquete está inactivo');
    }
    await this.ensureActiveOperator(pkg.operatorId);

    // 3. Servicio y cliente
    const service = await this.findActiveService('PACKAGE');
    const customer = await this.findOrCreateCustomer(dto.phone);

    // 4. Registra y procesa
    return this.process({
      idempotencyKey,
      reference: this.createReference(),
      transactionType: 'PACKAGE',
      amount: pkg.price, // el precio sale de la base, no del navegador
      phone: dto.phone,
      customerId: customer.id,
      serviceId: service.id,
      operatorId: pkg.operatorId,
      packageId: pkg.id,
    });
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
