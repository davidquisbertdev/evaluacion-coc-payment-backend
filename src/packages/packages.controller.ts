import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseEnumPipe,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Status } from '../generated/prisma/enums.js';
import { CreatePackageDto } from './dto/create-package.dto.js';
import { UpdatePackageDto } from './dto/update-package.dto.js';
import { PackagesService } from './packages.service.js';

@ApiTags('Paquetes')
@Controller('packages')
export class PackagesController {
  constructor(private readonly packagesService: PackagesService) {}

  @Post()
  create(@Body() createPackageDto: CreatePackageDto) {
    return this.packagesService.create(createPackageDto);
  }

  @Get()
  /* @ApiQuery({
    name: 'status',
    enum: Status,
    required: false,
    description: 'Filtra por estado',
  })
  @ApiQuery({
    name: 'operatorId',
    type: Number,
    required: false,
    description: 'Filtra por operador. Ejemplo: 1',
  }) */
  findAll(
    @Query('status', new ParseEnumPipe(Status, { optional: true }))
    status?: Status,
    @Query('operatorId', new ParseIntPipe({ optional: true }))
    operatorId?: number,
  ) {
    return this.packagesService.findAll(status, operatorId);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.packagesService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updatePackageDto: UpdatePackageDto,
  ) {
    return this.packagesService.update(id, updatePackageDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.packagesService.remove(id);
  }
}
