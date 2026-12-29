import { Controller, Get, Param, ParseIntPipe, Query } from '@nestjs/common';
import { ApiParam, ApiQuery, ApiTags } from '@nestjs/swagger';
import { InvoicesService } from './invoices.service.js';

@ApiTags('Facturas')
@Controller('invoices')
export class InvoicesController {
  constructor(private readonly invoicesService: InvoicesService) {}

  @Get(':code')
  @ApiParam({ name: 'code', example: '100245' })
  @ApiQuery({
    name: 'serviceId',
    type: Number,
    required: false,
    description: 'Filtra por servicio. Ejemplo: 3',
  })
  findPending(
    @Param('code') code: string,
    @Query('serviceId', new ParseIntPipe({ optional: true }))
    serviceId?: number,
  ) {
    return this.invoicesService.findPending(code, serviceId);
  }
}
