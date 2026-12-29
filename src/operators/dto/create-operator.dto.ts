import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString, Matches, MaxLength } from 'class-validator';

export class CreateOperatorDto {
  @ApiProperty({ example: 'ENTEL' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'El nombre debe ser texto' })
  @IsNotEmpty({ message: 'El nombre es obligatorio' })
  @MaxLength(80, { message: 'El nombre admite máximo 80 caracteres' })
  name: string;

  @ApiProperty({ example: 'ENTEL' })
  @Matches(/^[A-Z0-9_]{2,20}$/, {
    message: 'El código debe ser mayor a 2 caracteres',
  })
  code: string;
}
