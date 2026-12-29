import { ArgumentsHost, Catch, HttpStatus } from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';
import type { Response } from 'express';
import { Prisma } from '../generated/prisma/client.js';

// Código de Prisma → respuesta HTTP comprensible.
const ERRORS: Record<string, { status: HttpStatus; message: string }> = {
  P2002: {
    status: HttpStatus.CONFLICT,
    message: 'Ya existe un registro con esos datos',
  },
  P2003: {
    status: HttpStatus.CONFLICT,
    message: 'El registro está relacionado con otros datos',
  },
  P2025: { status: HttpStatus.NOT_FOUND, message: 'El registro no existe' },
};

@Catch(Prisma.PrismaClientKnownRequestError)
export class PrismaExceptionFilter extends BaseExceptionFilter {
  catch(error: Prisma.PrismaClientKnownRequestError, host: ArgumentsHost) {
    const known = ERRORS[error.code];
    if (!known) return super.catch(error, host);

    host
      .switchToHttp()
      .getResponse<Response>()
      .status(known.status)
      .json({ statusCode: known.status, message: known.message });
  }
}
