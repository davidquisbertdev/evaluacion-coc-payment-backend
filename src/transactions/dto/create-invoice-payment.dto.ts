import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsPositive } from 'class-validator';

export class CreateInvoicePaymentDto {
  @ApiProperty({ example: 1 })
  @IsInt({ message: 'La factura debe ser un número entero' })
  @IsPositive({ message: 'La factura no es válida' })
  invoiceId: number;
}
