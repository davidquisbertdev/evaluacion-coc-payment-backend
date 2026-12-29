import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsEnum, ValidateIf } from 'class-validator';
import { Status } from '../../generated/prisma/enums.js';
import { CreateOperatorDto } from './create-operator.dto.js';

export class UpdateOperatorDto extends PartialType(CreateOperatorDto, {
  skipNullProperties: false,
}) {
  @ApiPropertyOptional({ enum: Status })
  @ValidateIf((_, value) => value !== undefined)
  @IsEnum(Status, { message: 'El estado debe ser ACTIVE o INACTIVE' })
  status?: Status;
}
