# DATA-MODEL — Modelo de datos clave

PostgreSQL 16 + Prisma 6. Tablas en `snake_case` plural, modelos en `PascalCase` singular con `@@map`.
Convenciones: `id` como `uuid` v7, `createdAt`/`updatedAt` en todas las tablas, `deletedAt` para borrado lógico en entidades de negocio, dinero en `Int` de céntimos (`amountCents`), fechas en UTC.

---

## 1. Mapa de dominios

```
IDENTIDAD        users · roles · refresh_tokens · audit_logs
SOCIOS           members · member_medical_info · member_documents
COMERCIAL        plans · plan_prices · memberships · membership_freezes
FINANZAS         payments · payment_entries · receipts · cash_sessions
ACCESO           attendances
CLASES           class_definitions · class_sessions · class_bookings
ENTRENAMIENTO    trainers · exercises · routines · routine_items · member_routines · body_measurements
TIENDA           products · stock_movements · sales · sale_items · suppliers
```

---

## 2. Identidad

### `users`
Staff y cuentas de socio con acceso.

| Campo | Tipo | Notas |
|---|---|---|
| id | uuid | PK |
| email | citext | único |
| passwordHash | text | argon2id |
| firstName, lastName | text | |
| role | enum `UserRole` | `ADMIN \| RECEPTION \| COACH \| MEMBER` |
| memberId | uuid? | FK → `members`, solo si `role = MEMBER` |
| isActive | boolean | |
| lastLoginAt | timestamptz? | |
| deletedAt | timestamptz? | |

Índices: `email` único, `role`, `memberId` único parcial.

### `refresh_tokens`
Rotación con detección de reuso.

| Campo | Tipo | Notas |
|---|---|---|
| id | uuid | PK |
| userId | uuid | FK → `users` |
| familyId | uuid | agrupa la cadena de rotación |
| tokenHash | text | sha256 del token |
| expiresAt | timestamptz | |
| revokedAt | timestamptz? | |
| replacedById | uuid? | FK autorreferencial |
| userAgent, ip | text? | |

Regla: si llega un token con `revokedAt != null`, se revoca la **familia completa**.

### `audit_logs`

| Campo | Tipo | Notas |
|---|---|---|
| id | uuid | PK |
| actorId | uuid? | FK → `users`, null en jobs del sistema |
| action | text | `members.create`, `payments.reverse`, … |
| entity | text | nombre de tabla |
| entityId | text | |
| before, after | jsonb? | solo los campos cambiados |
| ip, userAgent | text? | |
| createdAt | timestamptz | |

Índices: `(entity, entityId)`, `actorId`, `createdAt desc`.

---

## 3. Socios

### `members`

| Campo | Tipo | Notas |
|---|---|---|
| id | uuid | PK |
| code | text | código interno legible, único, secuencial |
| documentType | enum | `DNI \| CE \| PASSPORT` |
| documentNumber | text | único junto a `documentType` |
| firstName, lastName | text | |
| birthDate | date? | |
| gender | enum? | |
| phone, email | text? | |
| address | text? | |
| photoKey | text? | objeto en MinIO |
| qrToken | text | único, opaco, para check-in |
| status | enum `MemberStatus` | **derivado y materializado**: `ACTIVE \| EXPIRING \| OVERDUE \| FROZEN \| INACTIVE` |
| joinedAt | timestamptz | |
| notes | text? | |
| deletedAt | timestamptz? | |

Índices: `(documentType, documentNumber)` único, `code` único, `qrToken` único, `status`, búsqueda trigram sobre `firstName || lastName`.

`status` lo recalcula el dominio (T-3.2) al vender/renovar/congelar y el job diario (T-4.5). La verdad última siempre es la membresía vigente; la columna es caché para listados.

### `member_medical_info`
Datos sensibles separados: facilita el control de acceso y la exclusión de exportables.

| Campo | Tipo |
|---|---|
| memberId | uuid PK/FK |
| bloodType | text? |
| conditions | text? |
| allergies | text? |
| medications | text? |
| emergencyContactName | text |
| emergencyContactPhone | text |
| emergencyContactRelation | text? |

Acceso: `ADMIN`, `RECEPTION`. Toda lectura queda auditada.

---

## 4. Comercial

### `plans`

| Campo | Tipo | Notas |
|---|---|---|
| id | uuid | PK |
| name | text | |
| type | enum `PlanType` | `DAY_PASS \| SESSION_PACK \| MONTHLY \| QUARTERLY \| ANNUAL` |
| durationDays | int? | null en `SESSION_PACK` |
| sessionCount | int? | solo en `SESSION_PACK`/`DAY_PASS` |
| priceCents | int | precio vigente |
| freezeDaysAllowed | int | default 0 |
| accessScope | jsonb? | horarios o áreas permitidas |
| isActive | boolean | |
| deletedAt | timestamptz? | |

`plan_prices` guarda el histórico (`priceCents`, `validFrom`, `validTo`). Una membresía vendida **copia** el precio; cambiar el plan no altera lo vendido.

### `memberships`

| Campo | Tipo | Notas |
|---|---|---|
| id | uuid | PK |
| memberId | uuid | FK |
| planId | uuid | FK |
| planSnapshot | jsonb | nombre, tipo, duración y precio al momento de la venta |
| pricedCents | int | lo que realmente se cobró |
| startDate | date | |
| endDate | date | |
| sessionsRemaining | int? | solo packs |
| status | enum `MembershipStatus` | `ACTIVE \| EXPIRED \| FROZEN \| CANCELLED` |
| frozenDaysUsed | int | default 0 |
| soldById | uuid | FK → `users` |
| cancelledAt, cancelReason | | |

**Invariante 1:** no puede existir más de una membresía `ACTIVE` por socio con rangos `[startDate, endDate]` solapados. Se garantiza con constraint de exclusión de Postgres:

```sql
ALTER TABLE memberships
  ADD CONSTRAINT memberships_no_overlap
  EXCLUDE USING gist (
    member_id WITH =,
    daterange(start_date, end_date, '[]') WITH &&
  ) WHERE (status IN ('ACTIVE','FROZEN'));
```

### `membership_freezes`

| Campo | Tipo |
|---|---|
| id | uuid |
| membershipId | uuid FK |
| startDate | date |
| endDate | date? (null = congelado en curso) |
| days | int? |
| reason | text? |
| createdById | uuid FK |

**Invariante 6:** reactivar suma `days` a `memberships.endDate`, y `frozenDaysUsed + days <= plan.freezeDaysAllowed`.

---

## 5. Finanzas

### `payments`
**Inmutable.** Sin `UPDATE`, sin `DELETE`.

| Campo | Tipo | Notas |
|---|---|---|
| id | uuid | PK |
| memberId | uuid? | FK, null en venta a no socio |
| membershipId | uuid? | FK |
| saleId | uuid? | FK → `sales` |
| amountCents | int | `CHECK (amount_cents > 0)` |
| method | enum `PaymentMethod` | `CASH \| TRANSFER \| YAPE \| PLIN \| CARD \| OTHER` |
| operationNumber | text? | número de operación de Yape/Plin/transferencia |
| proofKey | text? | comprobante en MinIO |
| paidAt | timestamptz | |
| receivedById | uuid | FK → `users` |
| cashSessionId | uuid? | FK → `cash_sessions` |
| notes | text? |

Índices: `memberId`, `paidAt desc`, `method`, `(method, operationNumber)` único parcial donde `operationNumber` no es null.

### `payment_entries`
Libro de asientos con signo. Aquí vive el reverso.

| Campo | Tipo | Notas |
|---|---|---|
| id | uuid | PK |
| paymentId | uuid | FK |
| type | enum | `CHARGE \| REVERSAL` |
| signedAmountCents | int | positivo en `CHARGE`, negativo en `REVERSAL` |
| reversalOfId | uuid? | FK autorreferencial |
| reason | text? | obligatorio en `REVERSAL` |
| createdById | uuid | FK |

**Invariante 2 y 3:** corregir un pago = insertar un `REVERSAL`. El saldo de una membresía es `SUM(signed_amount_cents)` de sus asientos.

### `receipts`

| Campo | Tipo | Notas |
|---|---|---|
| id | uuid | PK |
| paymentId | uuid | FK único |
| series | text | ej. `R001` |
| number | int | secuencial por serie, sin huecos |
| pdfKey | text? | MinIO |
| issuedAt | timestamptz | |

Índice único `(series, number)`. La numeración se obtiene con `SELECT ... FOR UPDATE` sobre una fila de contador, dentro de la transacción del pago.

### `cash_sessions`
Caja por usuario y turno.

| Campo | Tipo |
|---|---|
| id | uuid |
| openedById | uuid FK |
| openedAt | timestamptz |
| openingCents | int |
| closedAt | timestamptz? |
| countedCents | int? |
| expectedCents | int? |
| differenceCents | int? |
| notes | text? |

---

## 6. Acceso

### `attendances`

| Campo | Tipo | Notas |
|---|---|---|
| id | uuid | PK |
| memberId | uuid | FK |
| membershipId | uuid? | FK, la vigente al momento |
| checkedInAt | timestamptz | |
| method | enum | `QR \| DOCUMENT \| CODE \| MANUAL` |
| allowed | boolean | |
| denyReason | enum? | `NO_ACTIVE_MEMBERSHIP \| OVERDUE \| FROZEN \| OUT_OF_SCHEDULE \| NO_SESSIONS_LEFT` |
| registeredById | uuid? | FK → `users` |

Índices: `(memberId, checkedInAt desc)`, `checkedInAt` (reportes de horas pico), índice parcial sobre `allowed = true`.

**Invariante 4:** se registra **también** el intento denegado. Esa información es la base del reporte de mora y de recuperación de socios.

---

## 7. Clases

### `class_definitions`
Qué clase es: nombre, coach por defecto, duración, aforo por defecto, sala.

### `class_sessions`
Instancia concreta en el calendario.

| Campo | Tipo | Notas |
|---|---|---|
| id | uuid | PK |
| classDefinitionId | uuid | FK |
| trainerId | uuid | FK → `trainers` |
| startsAt, endsAt | timestamptz | |
| capacity | int | `CHECK (capacity > 0)` |
| bookedCount | int | contador materializado |
| status | enum | `SCHEDULED \| CANCELLED \| DONE` |

Índice: `(startsAt, status)`. Sin solapamiento por `trainerId` y por sala (constraint de exclusión con `tstzrange`).

### `class_bookings`

| Campo | Tipo | Notas |
|---|---|---|
| id | uuid | PK |
| classSessionId | uuid | FK |
| memberId | uuid | FK |
| status | enum | `BOOKED \| WAITLISTED \| CANCELLED \| ATTENDED \| NO_SHOW` |
| waitlistPosition | int? | |
| bookedAt, cancelledAt | timestamptz | |

Índice único parcial `(classSessionId, memberId)` donde `status != 'CANCELLED'`.

**Invariante 5:** la reserva se valida con `SELECT ... FOR UPDATE` sobre `class_sessions` dentro de la transacción. `bookedCount <= capacity` es un check constraint. Cancelar promueve al primero de la lista de espera en la misma transacción.

---

## 8. Entrenamiento

- `trainers`: `userId` FK único, especialidades (`text[]`), biografía, disponibilidad (`jsonb` de franjas semanales).
- `exercises`: catálogo con grupo muscular, equipamiento, media opcional.
- `routines` + `routine_items`: plantilla ordenada (`exerciseId`, series, repeticiones, carga objetivo, descanso, notas).
- `member_routines`: asignación socio ⇄ rutina con `trainerId`, `startDate`, `endDate?`, `isActive`.
- `routine_logs`: ejecución real por sesión (`memberRoutineId`, `exerciseId`, serie, repeticiones, `weightGrams`, `performedAt`).
- `body_measurements`: `memberId`, `measuredAt`, `weightGrams`, `heightMm`, `bodyFatPct`, perímetros (`chestMm`, `waistMm`, `hipMm`, `armMm`, `thighMm`), `measuredById`.

Peso en gramos y longitudes en milímetros: enteros, sin coma flotante. El IMC y los deltas se calculan en `domain/`, no se almacenan.

**Invariante:** un `COACH` solo accede a rutinas y medidas de los socios con `member_routines.trainerId = él`.

---

## 9. Tienda

- `suppliers`: proveedor con contacto.
- `products`: `sku` único, nombre, categoría, `costCents`, `priceCents`, `minStock`, `isActive`.
- `stock_movements`: `productId`, `type` (`IN | OUT | ADJUST | SALE`), `quantity` (signo según tipo), `reason`, `saleId?`, `createdById`. **El stock es la suma de movimientos**, no una columna editable.
- `sales` + `sale_items`: venta con líneas (`productId`, `quantity`, `unitPriceCents`, `discountCents`), total, `memberId?`, `soldById`, `cashSessionId`.

**Invariante 7:** la venta descuenta stock en la misma transacción. Un trigger o un check sobre la vista de stock impide stock negativo (`INSUFFICIENT_STOCK`). El reverso de una venta repone con un movimiento `IN` ligado a la venta.

---

## 10. Índices para los reportes (T-7.1)

```sql
CREATE INDEX idx_payments_paid_at         ON payments (paid_at);
CREATE INDEX idx_payments_method_paid_at  ON payments (method, paid_at);
CREATE INDEX idx_memberships_end_status   ON memberships (end_date, status);
CREATE INDEX idx_memberships_member_status ON memberships (member_id, status);
CREATE INDEX idx_attendances_checked_in   ON attendances (checked_in_at);
CREATE INDEX idx_members_status           ON members (status) WHERE deleted_at IS NULL;
CREATE INDEX idx_class_sessions_starts_at ON class_sessions (starts_at);
```

Reportes pesados (retención, churn, cohortes) se resuelven con SQL agregado y caché en Redis con TTL de 5 minutos, no con lecturas en bucle desde el ORM.

---

## 11. Enums (fuente única en `packages/contracts`)

```ts
UserRole           = ADMIN | RECEPTION | COACH | MEMBER
MemberStatus       = ACTIVE | EXPIRING | OVERDUE | FROZEN | INACTIVE
DocumentType       = DNI | CE | PASSPORT
PlanType           = DAY_PASS | SESSION_PACK | MONTHLY | QUARTERLY | ANNUAL
MembershipStatus   = ACTIVE | EXPIRED | FROZEN | CANCELLED
PaymentMethod      = CASH | TRANSFER | YAPE | PLIN | CARD | OTHER
PaymentEntryType   = CHARGE | REVERSAL
AttendanceMethod   = QR | DOCUMENT | CODE | MANUAL
AttendanceDenyReason = NO_ACTIVE_MEMBERSHIP | OVERDUE | FROZEN | OUT_OF_SCHEDULE | NO_SESSIONS_LEFT
ClassSessionStatus = SCHEDULED | CANCELLED | DONE
BookingStatus      = BOOKED | WAITLISTED | CANCELLED | ATTENDED | NO_SHOW
StockMovementType  = IN | OUT | ADJUST | SALE
```

Los enums de Prisma y los de Zod se generan del mismo origen. Si divergen, es un bug de contrato.
