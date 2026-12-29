import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsPositive, Matches } from 'class-validator';

export class CreatePackagePurchaseDto {
  @ApiProperty({ example: 1 })
  @IsInt({ message: 'El paquete debe ser un número entero' })
  @IsPositive({ message: 'El paquete no es válido' })
  packageId: number;

  @ApiProperty({ example: '70000001' })
  @Matches(/^\d{8}$/, {
    message: 'El celular debe tener 8 dígitos',
  })
  phone: string;
}
