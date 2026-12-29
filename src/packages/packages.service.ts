import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Status } from '../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreatePackageDto } from './dto/create-package.dto.js';
import { UpdatePackageDto } from './dto/update-package.dto.js';

@Injectable()
export class PackagesService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(status?: Status, operatorId?: number) {
    return this.prisma.package.findMany({
      where: { status, operatorId },
      include: { operator: { select: { id: true, name: true } } },
      orderBy: { name: 'asc' },
    });
  }

  async findOne(id: number) {
    const packages = await this.prisma.package.findUnique({
      where: { id },
    });
    if (!packages) throw new NotFoundException('El paquete no existe');
    return packages;
  }

  async create(createPackageDto: CreatePackageDto) {
    await this.ensureActiveOperator(createPackageDto.operatorId);
    return this.prisma.package.create({ data: createPackageDto });
  }

  async update(id: number, updatePackageDto: UpdatePackageDto) {
    await this.findOne(id);

    if (updatePackageDto.operatorId !== undefined) {
      await this.ensureActiveOperator(updatePackageDto.operatorId);
    }

    return this.prisma.package.update({
      where: { id },
      data: updatePackageDto,
    });
  }

  private async ensureActiveOperator(operatorId: number) {
    const operator = await this.prisma.operator.findUnique({
      where: { id: operatorId },
    });
    if (!operator) throw new NotFoundException('El operador no existe');
    if (operator.status !== 'ACTIVE') {
      throw new ConflictException('El operador está inactivo');
    }
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.package.update({
      where: { id },
      data: { status: 'INACTIVE' },
    });
  }
}
