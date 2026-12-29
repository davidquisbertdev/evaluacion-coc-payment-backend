import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { OperationType } from '../../generated/prisma/enums.js';

export class CreateServiceDto {
  @ApiProperty({ example: 'Electricidad' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'El nombre debe ser texto' })
  @IsNotEmpty({ message: 'El nombre es obligatorio' })
  @MaxLength(80, {
    message: 'El nombre del servicio admite máximo 80 caracteres',
  })
  name: string;

  @ApiPropertyOptional({ example: 'Pago de facturas de luz' })
  @IsOptional()
  @IsString({ message: 'La descripción debe ser texto' })
  @MaxLength(255, { message: 'La descripción admite máximo 255 caracteres' })
  description?: string;

  @ApiProperty({ enum: OperationType, example: 'INVOICE' })
  @IsEnum(OperationType, {
    message: 'El tipo debe ser RECHARGE, PACKAGE o INVOICE',
  })
  @IsNotEmpty({ message: 'El tipo de operación es obligatorio' })
  type: OperationType;
}
