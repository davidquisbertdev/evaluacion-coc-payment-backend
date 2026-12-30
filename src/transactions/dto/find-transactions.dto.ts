import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsISO8601,
  IsOptional,
  Length,
  Max,
  Min,
} from 'class-validator';
import {
  OperationType,
  TransactionStatus,
} from '../../generated/prisma/enums.js';

export class FindTransactionsDto {
  @ApiPropertyOptional({ enum: TransactionStatus })
  @IsOptional()
  @IsEnum(TransactionStatus, {
    message: 'El estado debe ser PENDIENTE, EXITOSA o FALLIDA',
  })
  status?: TransactionStatus;

  @ApiPropertyOptional({ enum: OperationType })
  @IsOptional()
  @IsEnum(OperationType, {
    message: 'El tipo debe ser RECHARGE, PACKAGE o INVOICE',
  })
  type?: OperationType;

  @ApiPropertyOptional({ description: 'Desde esta fecha. Ejemplo: 2026-12-01' })
  @IsOptional()
  @Length(10, 10, {
    message: 'La fecha inicial debe tener el formato AAAA-MM-DD',
  })
  @IsISO8601({ strict: true }, { message: 'La fecha inicial no es válida' })
  from?: string;

  @ApiPropertyOptional({
    description: 'Hasta esta fecha, incluida. Ejemplo: 2026-12-31',
  })
  @IsOptional()
  @Length(10, 10, {
    message: 'La fecha final debe tener el formato AAAA-MM-DD',
  })
  @IsISO8601({ strict: true }, { message: 'La fecha final no es válida' })
  to?: string;

  @ApiPropertyOptional({ default: 1 })
  @Type(() => Number)
  @IsInt({ message: 'La página debe ser un número entero' })
  @Min(1, { message: 'La página mínima es 1' })
  @Max(100000, { message: 'La página no es válida' })
  page: number = 1;

  @ApiPropertyOptional({ default: 20 })
  @Type(() => Number)
  @IsInt({ message: 'El límite debe ser un número entero' })
  @Min(1, { message: 'El límite mínimo es 1' })
  @Max(100, { message: 'El límite máximo es 100' })
  limit: number = 20;
}
