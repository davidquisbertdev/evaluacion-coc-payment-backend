import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsEnum, ValidateIf } from 'class-validator';
import { Status } from '../../generated/prisma/enums.js';
import { CreatePackageDto } from './create-package.dto.js';

export class UpdatePackageDto extends PartialType(CreatePackageDto, {
  skipNullProperties: false,
}) {
  @ApiPropertyOptional({ enum: Status })
  @ValidateIf((_, value) => value !== undefined)
  @IsEnum(Status, { message: 'El estado debe ser ACTIVE o INACTIVE' })
  status?: Status;
}
