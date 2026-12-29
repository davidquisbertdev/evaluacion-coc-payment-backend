import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsPositive, Matches } from 'class-validator';

export class CreateRechargeDto {
  @ApiProperty({ example: 1 })
  @IsInt({ message: 'El operador debe ser un número entero' })
  @IsPositive({ message: 'El operador no es válido' })
  operatorId: number;

  @ApiProperty({ example: '70000001' })
  @Matches(/^\d{8}$/, {
    message: 'El celular debe tener 8 dígitos',
  })
  phone: string;

  @ApiProperty({
    example: '20.00',
    description: 'Monto en bolivianos, entre 1 y 13200',
  })
  @Matches(/^\d{1,5}(\.\d{1,2})?$/, {
    message:
      'El monto debe ser positivo, entre 1 y 13200, con máximo 2 decimales. Ejemplo: 20.50',
  })
  amount: string;
}
