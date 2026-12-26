# CLAUDE.md — apps/api

> Reglas de arquitectura por módulo de la API (NestJS). Ver `CLAUDE.md` raíz para identidad, stack y convenciones globales.

### API (por módulo)
```
modules/members/
├─ members.controller.ts     # solo HTTP: rutas, guards, serialización. Cero lógica
├─ members.service.ts        # lógica de aplicación, orquestación, transacciones
├─ members.repository.ts     # único punto que toca PrismaClient para este dominio
├─ dto/                      # Zod + createZodDto. Entrada y salida explícitas
├─ domain/                   # tipos, enums, reglas puras y testeables (sin I/O)
└─ members.module.ts
```

Reglas:
1. **Controller no sabe de Prisma.** Nunca. Si ves `prisma.` en un controller, es un bug.
2. **Service no devuelve entidades Prisma crudas** hacia el controller si contienen campos sensibles. Mapear a DTO de salida.
3. **Reglas de negocio puras viven en `domain/`** y se testean sin base de datos (ej. cálculo de fecha de vencimiento, estado de mora, prorrateo de congelamiento).
4. Toda operación multi-tabla va en **una transacción** (`prisma.$transaction`).
5. **Dinero en entero de céntimos** (`Int`), nunca `Float`. Campo `amountCents`.
6. Fechas en **UTC** en la base de datos; conversión a `America/Lima` en los bordes.
7. Borrado **lógico** (`deletedAt`) en entidades de negocio. Borrado físico solo en tablas de unión.
8. Todo endpoint de listado es **paginado** (`?page&pageSize&sort&q&filters`), máximo `pageSize=100`.
9. Errores de dominio como excepciones tipadas → un `AllExceptionsFilter` las traduce a un cuerpo estándar:
   ```json
   { "statusCode": 409, "code": "MEMBERSHIP_ALREADY_ACTIVE", "message": "...", "details": {}, "traceId": "..." }
   ```
10. **Auditoría obligatoria** en create/update/delete de entidades de negocio y en todo pago: `audit_logs` vía interceptor.
