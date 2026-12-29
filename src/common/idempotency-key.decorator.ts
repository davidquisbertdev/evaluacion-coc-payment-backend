import {
  BadRequestException,
  createParamDecorator,
  ExecutionContext,
} from '@nestjs/common';
import { isUUID } from 'class-validator';
import type { Request } from 'express';

// Lee el encabezado Idempotency-Key y comprueba que sea un UUID.
export const IdempotencyKey = createParamDecorator(
  (_: unknown, context: ExecutionContext) => {
    const request = context.switchToHttp().getRequest<Request>();
    const key = request.header('Idempotency-Key');
    if (!isUUID(key)) {
      throw new BadRequestException(
        'El encabezado Idempotency-Key es obligatorio y debe ser un UUID',
      );
    }
    return key;
  },
);
