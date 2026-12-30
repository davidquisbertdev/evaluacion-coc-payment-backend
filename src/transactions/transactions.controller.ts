import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
} from '@nestjs/common';
import { ApiHeader, ApiParam, ApiTags } from '@nestjs/swagger';
import { IdempotencyKey } from '../common/idempotency-key.decorator.js';
import { CreateInvoicePaymentDto } from './dto/create-invoice-payment.dto.js';
import { CreatePackagePurchaseDto } from './dto/create-package-purchase.dto.js';
import { CreateRechargeDto } from './dto/create-recharge.dto.js';
import { FindTransactionsDto } from './dto/find-transactions.dto.js';
import { TransactionsService } from './transactions.service.js';

@ApiTags('Transacciones')
@Controller('transactions')
export class TransactionsController {
  constructor(private readonly transactionsService: TransactionsService) {}

  @Post('recharge')
  @ApiHeader({
    name: 'Idempotency-Key',
    required: true,
    description: 'UUID que identifica el intento de pago',
  })
  recharge(
    @IdempotencyKey() idempotencyKey: string,
    @Body() dto: CreateRechargeDto,
  ) {
    return this.transactionsService.recharge(idempotencyKey, dto);
  }

  @Post('package')
  @ApiHeader({
    name: 'Idempotency-Key',
    required: true,
    description: 'UUID que identifica el intento de pago',
  })
  purchasePackage(
    @IdempotencyKey() idempotencyKey: string,
    @Body() dto: CreatePackagePurchaseDto,
  ) {
    return this.transactionsService.purchasePackage(idempotencyKey, dto);
  }

  @Post('invoice')
  @ApiHeader({
    name: 'Idempotency-Key',
    required: true,
    description: 'UUID que identifica el intento de pago',
  })
  payInvoice(
    @IdempotencyKey() idempotencyKey: string,
    @Body() dto: CreateInvoicePaymentDto,
  ) {
    return this.transactionsService.payInvoice(idempotencyKey, dto);
  }

  @Get()
  findAll(@Query() query: FindTransactionsDto) {
    return this.transactionsService.findAll(query);
  }

  @Get('reference/:reference')
  @ApiParam({ name: 'reference', example: 'TX-02BA24FD94C2' })
  findByReference(@Param('reference') reference: string) {
    return this.transactionsService.findOne({
      reference: reference.trim().toUpperCase(),
    });
  }

  @Get(':id')
  @ApiParam({ name: 'id', type: Number, example: 1 })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.transactionsService.findOne({ id });
  }
}
