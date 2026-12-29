import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsPositive,
  IsString,
  Matches,
  MaxLength,
  Min,
} from 'class-validator';

export class CreatePackageDto {
  @IsInt()
  @IsPositive()
  operatorId: number;

  @ApiProperty({
    example: '800 MB + WHATSAPP ILIMITADO X Bs3 (VIGENCIA 24 HORAS)',
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'El nombre debe ser texto' })
  @IsNotEmpty({ message: 'El nombre es obligatorio' })
  @MaxLength(255, {
    message: 'El nombre del paquete admite máximo 255 caracteres',
  })
  name: string;

  @ApiProperty({ example: '3.00' })
  @Matches(/^(?!0+(\.0{1,2})?$)\d{1,8}(\.\d{1,2})?$/, {
    message: 'El precio debe ser mayor que cero, con máximo 2 decimales',
  })
  price: string;

  @ApiProperty({ example: 1, description: 'Vigencia en días' })
  @IsInt({ message: 'La vigencia debe ser un número entero de días' })
  @Min(1, { message: 'La vigencia mínima es de 1 día' })
  validityDays: number;
}
