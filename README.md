# Pagos COC: backend

API REST de una plataforma de pagos digitales **simulados**: recargas de crédito, compra de paquetes y pago de facturas.

**Autor:** David Quisbert Mollo

## Tecnologías

- Node.js, NestJS 12 y TypeScript
- PostgreSQL y Prisma 7
- Class Validator y Class Transformer
- Swagger

## Requisitos

- Node.js 24 LTS (o 22.18 en adelante)
- PostgreSQL 16 o superior
- npm

## Instalación

1. Instala las dependencias:

   ```bash
   npm install
   ```

2. Crea una base de datos vacía:

   ```sql
   CREATE DATABASE coc_payments;
   ```

3. Copia `.env.example` como `.env` y escribe tu usuario y contraseña de PostgreSQL:

   | Variable       | Para qué sirve                    |
   | -------------- | --------------------------------- |
   | `DATABASE_URL` | Conexión a PostgreSQL             |
   | `PORT`         | Puerto de la API                  |
   | `CORS_ORIGIN`  | Dirección del frontend autorizada |

4. Crea las tablas, genera el cliente de Prisma y carga los datos de prueba:

   ```bash
   npx prisma migrate deploy
   npx prisma generate
   npx prisma db seed
   ```

5. Inicia el servidor:

   ```bash
   npm run start:dev
   ```

- API: `http://localhost:3000/api`
- Swagger: `http://localhost:3000/docs`

6. Para volver a empezar con los datos iniciales (borra toda la base local):

```bash
npx prisma migrate reset
npx prisma db seed
```

## Endpoints

| Método             | Ruta                                     | Descripción                                   |
| ------------------ | ---------------------------------------- | --------------------------------------------- |
| GET, POST          | `/api/operators`                         | Listar y registrar operadores                 |
| GET, PATCH, DELETE | `/api/operators/:id`                     | Ver, editar y desactivar un operador          |
| GET, POST          | `/api/services`                          | Listar y registrar servicios                  |
| GET, PATCH, DELETE | `/api/services/:id`                      | Ver, editar y desactivar un servicio          |
| GET, POST          | `/api/packages`                          | Listar y registrar paquetes                   |
| GET, PATCH, DELETE | `/api/packages/:id`                      | Ver, editar y desactivar un paquete           |
| GET                | `/api/invoices/:code`                    | Deudas pendientes de un código                |
| POST               | `/api/transactions/recharge`             | Registrar una recarga                         |
| POST               | `/api/transactions/package`              | Registrar la compra de un paquete             |
| POST               | `/api/transactions/invoice`              | Registrar el pago de una factura              |
| GET                | `/api/transactions`                      | Listar por estado, tipo y fechas, con páginas |
| GET                | `/api/transactions/:id`                  | Detalle por identificador                     |
| GET                | `/api/transactions/reference/:reference` | Detalle por referencia del comprobante        |
| GET                | `/api/dashboard`                         | Cantidad y monto por estado                   |
| GET                | `/api/customers`                         | Clientes y su número de operaciones           |

Los tres pagos exigen el encabezado `Idempotency-Key` con un UUID.

## Estado del proyecto

### Completo

- CRUD de operadores, servicios y paquetes, con eliminación lógica
- Recarga, compra de paquetes y pago de facturas
- Consulta y filtros de transacciones por estado, tipo y fecha
- Dashboard y clientes
- Validaciones, idempotencia, CORS y Swagger
- Migraciones y datos de prueba

### Pendiente

- **Autenticación con JWT y roles.** Los endpoints administrativos todavía están abiertos, así que esta versión no debe publicarse en internet. El plan es agregar la tabla `users` con la contraseña cifrada, `POST /api/auth/login` y un guard en las rutas del panel. Seguirían siendo públicos los pagos, la consulta por referencia y las listas que usa el portal.
