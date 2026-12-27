# DATA-MODEL — Esquema de datos (T-1.2)

> Fuente de verdad real: `apps/api/prisma/schema.prisma`. Este documento la describe; ante cualquier
> discrepancia, el `.prisma` manda.

Convenciones: dinero en `Int` de céntimos (`amountCents`, `priceCents`). Fechas en UTC. Borrado lógico
(`deletedAt`) en entidades de negocio; los logs de evento (`Attendance`, `AuditLog`) no llevan `deletedAt`
por ser registros inmutables de auditoría/trazabilidad.

## Enums

| Enum               | Valores                                                            |
| ------------------ | ------------------------------------------------------------------ |
| `Role`             | `ADMIN`, `RECEPTION`, `COACH`, `MEMBER`                            |
| `PlanType`         | `DAY_PASS`, `SESSION_PACK`, `MONTHLY`, `QUARTERLY`, `ANNUAL`       |
| `MembershipStatus` | `ACTIVE`, `EXPIRING`, `OVERDUE`, `FROZEN`, `CANCELLED`, `INACTIVE` |
| `PaymentMethod`    | `CASH`, `TRANSFER`, `YAPE`, `PLIN`, `CARD`, `OTHER`                |
| `PaymentType`      | `CHARGE`, `REVERSAL`                                               |
| `CheckinMethod`    | `QR`, `DOCUMENT`, `CODE`                                           |

## Modelos

### User → tabla `users`

Staff del sistema (no socios). `role` fijo por usuario (sin tabla puente: el catálogo de roles es
pequeño y cerrado, cubre RBAC de T-1.5). `email` único, `passwordHash` (argon2id, T-1.4), `deletedAt`.
Índice en `role`.

### Member → tabla `members`

Socio del gimnasio. `documentId` único, `qrCode` único opcional, datos sensibles (`medicalNotes`,
`emergencyContact*`) sin restricción a nivel de esquema — el acceso por rol se aplica en el servicio
(T-3.1). `deletedAt` para baja lógica. Relaciona con `Membership[]` y `Attendance[]`.

### Plan → tabla `plans`

Catálogo de planes (`type`, `priceCents`, `durationDays`/`sessionsCount` según tipo,
`freezeDaysAllowed`). `isActive` para desactivar sin borrar. El precio se congela en `Membership` al
vender (`priceCentsSnapshot`), así un cambio de precio no altera membresías ya vendidas.

### Membership → tabla `memberships`

Vínculo socio↔plan con vigencia. `status` denormalizado (motor de estado real en T-3.2/T-4.2).
`priceCentsSnapshot` copia el precio del plan al momento de la venta. `freezeDaysUsed` acumula días de
congelamiento. Índices: `[memberId, status]`, `endDate` (para jobs de vencimiento, T-4.5).

### Payment → tabla `payments`

Pago registrado manualmente (sin pasarela). Inmutable: las correcciones son un `type: REVERSAL` que
apunta a `reversalOfPaymentId` (relación 1-a-1 self, `PaymentReversal`), nunca un `UPDATE` sobre el
original. `receiptNumber` único (numeración secuencial, T-4.3). `registeredByUserId` referencia al
`User` que cobró. Índices: `membershipId`, `paidAt`.

### Attendance → tabla `attendances`

Registro de check-in (T-3.4). `allowed` + `deniedReason` para accesos denegados (socio `OVERDUE`, etc).
Sin `deletedAt`: es un log de evento, no una entidad editable. Índice `[memberId, checkedInAt]` para el
antirrebote de duplicados y el historial.

### AuditLog → tabla `audit_logs`

Bitácora de auditoría (T-1.3/T-8.1). `actorUserId` nullable (acciones de sistema/jobs no tienen actor
humano). `beforeData`/`afterData` en `Json` para el diff. Sin `deletedAt`: un log de auditoría no se
corrige ni se borra. Índices: `[entityType, entityId]`, `createdAt`.

## Pendiente para tareas futuras

- `User` no referencia aún `Member` (un socio con cuenta propia, rol `MEMBER`) — se resuelve si/cuando
  T-1.4/T-3.1 lo requieran; de momento `User` y `Member` son independientes.
- Tablas de `inventory`, `sales`, `classes`, `routines`, `measurements` llegan en sus fases
  correspondientes (T-5.x/T-6.x), no en este esquema base.
