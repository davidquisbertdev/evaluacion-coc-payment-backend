import { Injectable, NotFoundException } from '@nestjs/common';
import { Status } from '../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateOperatorDto } from './dto/create-operator.dto.js';
import { UpdateOperatorDto } from './dto/update-operator.dto.js';

@Injectable()
export class OperatorsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(status?: Status) {
    return this.prisma.operator.findMany({
      where: { status: 'ACTIVE' },
      orderBy: { name: 'asc' },
    });
  }

  async findOne(id: number) {
    const operator = await this.prisma.operator.findUnique({ where: { id } });
    if (!operator) throw new NotFoundException('El operador no existe');
    return operator;
  }

  create(createOperatorDto: CreateOperatorDto) {
    return this.prisma.operator.create({ data: createOperatorDto });
  }

  async update(id: number, updateOperatorDto: UpdateOperatorDto) {
    await this.findOne(id);
    return this.prisma.operator.update({
      where: { id },
      data: updateOperatorDto,
    });
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.operator.update({
      where: { id },
      data: { status: 'INACTIVE' },
    });
  }
}
