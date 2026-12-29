import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsEnum, ValidateIf } from 'class-validator';
import { Status } from '../../generated/prisma/enums.js';
import { CreateServiceDto } from './create-service.dto.js';

// Hereda name, description y type como opcionales, y agrega status.
export class UpdateServiceDto extends PartialType(CreateServiceDto, {
  skipNullProperties: false,
}) {
  @ApiPropertyOptional({ enum: Status })
  @ValidateIf((_, value) => value !== undefined)
  @IsEnum(Status, { message: 'El estado debe ser ACTIVE o INACTIVE' })
  status?: Status;
}
