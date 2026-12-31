# STATUS — Estado vivo del proyecto

> **Este es el único handoff entre sesiones.** Si abres una sesión nueva, lee este archivo primero y nada más
> hasta saber qué toca. Se actualiza en el **mismo commit/PR** que cierra una tarea. Nunca se deja desactualizado.
>
> El requerimiento (qué construir) vive en `docs/context/REQUIREMENTS.md`. El plan maestro de tareas vive en
> `ROADMAP.md`. Este archivo solo dice **en qué estamos** y **qué sigue**. El prompt para arrancar cada fase está
> al final del archivo `docs/progress/phase-N-*.md` correspondiente.

**Última actualización:** 2026-12-31
**Fase actual:** FASE 1 cerrada (Núcleo del backend); FASE 3 en curso (`T-3.1`, `T-3.2`, `T-3.4` cerradas); FASE 4 en curso (`T-4.1`, `T-4.2` cerradas)
**Tarea actual:** `T-4.3` — Pagos y comprobantes (BACKEND) o `T-3.5`/`T-3.3`/`T-2.1` (FRONTEND)
**Rama actual:** `main`, remoto `origin` → `https://github.com/Case1490/gym-system.git`.

---

## 1. Siguiente acción concreta

`T-0.4` (Dockerfiles + Caddy + compose prod) sigue bloqueada por su mitad FRONTEND: `T-1.1` ya cerró y
aporta un build-stage real para `apps/api`, pero `T-2.1` (FRONTEND) sigue `TODO` y `apps/web` sigue stub.
No avanzar T-0.4 hasta que T-2.1 cierre.

Siguiente paso: BACKEND continua con `T-4.3` (Pagos y comprobantes) o FRONTEND ejecuta
`T-2.1`/`T-3.3`/`T-3.5` (ver `ROADMAP.md`).

---

## 2. Tablero de tareas

| ID    | Tarea                              | Rol              | Estado           | PR / Commit                                                                    |
| ----- | ---------------------------------- | ---------------- | ---------------- | ------------------------------------------------------------------------------ |
| T-0.1 | Esqueleto del monorepo             | DEVOPS           | DONE             | `chore: bootstrap monorepo`                                                    |
| T-0.2 | Config compartida TS/ESLint        | DEVOPS           | DONE             | `chore(config): add shared tsconfig and eslint flat config`                    |
| T-0.3 | Docker Compose de desarrollo       | DEVOPS           | DONE             | `chore(docker): swap minio image and split console after Docker Hub removal`   |
| T-0.4 | Dockerfiles + Caddy + compose prod | DEVOPS           | TODO (bloqueada) | —                                                                              |
| T-0.5 | Hooks de Git y CI                  | DEVOPS           | DONE             | `chore(git): add husky hooks, commitlint and ci workflow`                      |
| T-1.1 | Bootstrap NestJS                   | BACKEND          | DONE             | `feat(api): bootstrap nestjs with config, swagger and health endpoint`         |
| T-1.2 | Prisma base + migración inicial    | BACKEND          | DONE             | `feat(api): add prisma schema and initial migration`                           |
| T-1.3 | Errores, paginación, auditoría     | BACKEND          | DONE             | `feat(api): add common error handling, pagination and audit interceptor`       |
| T-1.4 | Auth + refresh rotativo            | BACKEND          | DONE             | `feat(api): add auth module with rotating refresh tokens`                      |
| T-1.5 | RBAC con CASL                      | BACKEND          | DONE             | `feat(api): add RBAC with CASL abilities`                                      |
| T-1.6 | Seed demo                          | BACKEND          | DONE             | `feat(api): add demo seed data`                                                |
| T-2.1 | Bootstrap Next.js + design system  | FRONTEND         | TODO             | —                                                                              |
| T-2.2 | Capa de datos y cliente HTTP       | FRONTEND         | TODO             | —                                                                              |
| T-2.3 | Login y guardas de sesión          | FRONTEND         | TODO             | —                                                                              |
| T-2.4 | Shell del panel + componentes      | FRONTEND         | TODO             | —                                                                              |
| T-3.1 | Socios (API)                       | BACKEND          | DONE             | `feat(api): add members module with CRUD, QR and MinIO photo upload`           |
| T-3.2 | Estados de socio                   | BACKEND          | DONE             | `feat(api): add membership status derivation engine`                           |
| T-3.3 | UI de socios                       | FRONTEND         | TODO             | —                                                                              |
| T-3.4 | Check-in (API)                     | BACKEND          | DONE             | `feat(api): add checkin and attendance module`                                 |
| T-3.5 | UI de check-in                     | FRONTEND         | TODO             | —                                                                              |
| T-4.1 | Planes y precios                   | BACKEND          | DONE             | `feat(api): add plans module with CRUD and price history via audit log`        |
| T-4.2 | Motor de membresías                | BACKEND          | DONE             | `feat(api): add membership engine with sale, renewal, freeze and cancellation` |
| T-4.3 | Pagos y comprobantes               | BACKEND          | TODO             | —                                                                              |
| T-4.4 | Recibo PDF                         | BACKEND          | TODO             | —                                                                              |
| T-4.5 | Alertas de vencimiento (jobs)      | BACKEND          | TODO             | —                                                                              |
| T-4.6 | UI planes/membresías/pagos         | FRONTEND         | TODO             | —                                                                              |
| T-5.1 | Staff y entrenadores               | BACKEND          | TODO             | —                                                                              |
| T-5.2 | Clases y reservas                  | BACKEND          | TODO             | —                                                                              |
| T-5.3 | Rutinas y progreso                 | BACKEND          | TODO             | —                                                                              |
| T-5.4 | UI clases y calendario             | FRONTEND         | TODO             | —                                                                              |
| T-5.5 | UI staff y rutinas                 | FRONTEND         | TODO             | —                                                                              |
| T-6.1 | Inventario                         | BACKEND          | TODO             | —                                                                              |
| T-6.2 | Venta rápida                       | BACKEND          | TODO             | —                                                                              |
| T-6.3 | UI inventario y POS                | FRONTEND         | TODO             | —                                                                              |
| T-7.1 | Métricas agregadas                 | BACKEND          | TODO             | —                                                                              |
| T-7.2 | Exportaciones CSV/XLSX/PDF         | BACKEND          | TODO             | —                                                                              |
| T-7.3 | Dashboard                          | FRONTEND         | TODO             | —                                                                              |
| T-7.4 | Centro de reportes                 | FRONTEND         | TODO             | —                                                                              |
| T-8.1 | Auditoría y bitácora               | BACKEND+FRONTEND | TODO             | —                                                                              |
| T-8.2 | Suite E2E                          | QA               | TODO             | —                                                                              |
| T-8.3 | Seguridad y rendimiento            | QA               | TODO             | —                                                                              |
| T-8.4 | Respaldos y restauración           | DEVOPS           | TODO             | —                                                                              |
| T-8.5 | Documentación y despliegue         | DOCS+DEVOPS      | TODO             | —                                                                              |

---

## 3. Decisiones tomadas

| Fecha      | Decisión                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | Motivo                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-11-24 | NestJS + Prisma + PostgreSQL para la API                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | Dominio transaccional y relacional; migraciones versionadas; coste 0                                                                                                                                                                                                                                                                                                                                                                                            |
| 2026-11-24 | Next.js 15 + Tailwind 4 + shadcn/ui para la web                                                                                                                                                                                                                                                                                                                                                                                                                                                               | Server Components para listados, control total del diseño, sin licencias                                                                                                                                                                                                                                                                                                                                                                                        |
| 2026-11-24 | Sin pasarela de pago: registro manual con comprobante                                                                                                                                                                                                                                                                                                                                                                                                                                                         | Restricción de coste 0; Yape/Plin no ofrecen API gratuita para este caso                                                                                                                                                                                                                                                                                                                                                                                        |
| 2026-11-24 | Dinero en `Int` de céntimos                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | Evita errores de coma flotante en importes                                                                                                                                                                                                                                                                                                                                                                                                                      |
| 2026-11-24 | `packages/contracts` como único contrato API ⇄ Web                                                                                                                                                                                                                                                                                                                                                                                                                                                            | Elimina la deriva de tipos entre capas                                                                                                                                                                                                                                                                                                                                                                                                                          |
| 2026-11-24 | MinIO en lugar de almacenamiento en la nube                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | Self-hosted, compatible S3, coste 0                                                                                                                                                                                                                                                                                                                                                                                                                             |
| 2026-11-24 | Pagos inmutables con asiento de reverso                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Trazabilidad contable y auditoría real                                                                                                                                                                                                                                                                                                                                                                                                                          |
| 2026-12-25 | `docs/` se reorganiza en `context/` (qué construir) y `progress/` (cómo vamos, por fase)                                                                                                                                                                                                                                                                                                                                                                                                                      | `PROGRESS.md` mezclaba estado vivo con prompts de arranque; mareaba entre sesiones                                                                                                                                                                                                                                                                                                                                                                              |
| 2026-12-26 | Imagen de MinIO: `bitnamilegacy/minio:2025.7.23-debian-12-r2` en vez de `minio/minio`                                                                                                                                                                                                                                                                                                                                                                                                                         | MinIO retiró `minio/minio` y `minio/mc` de Docker Hub (ago-2025); ver H-3                                                                                                                                                                                                                                                                                                                                                                                       |
| 2026-12-26 | Consola web de MinIO en servicio aparte `minio-console` (`bitnamilegacy/minio-object-browser`), API sigue solo en `:9000`                                                                                                                                                                                                                                                                                                                                                                                     | MinIO quitó la consola embebida del binario del servidor en builds recientes; se restauró la consola en `:9001` como contenedor separado para cumplir la aceptación de T-0.3                                                                                                                                                                                                                                                                                    |
| 2026-12-26 | `apps/api` fija `typescript@^5.9.3` en vez del `latest` de npm (TypeScript 7.x, el port nativo)                                                                                                                                                                                                                                                                                                                                                                                                               | TS7 es una reescritura reciente; sin confirmar su soporte de `emitDecoratorMetadata`/`experimentalDecorators` (clave para la inyección de dependencias de Nest) se prefirió la rama 5.x estable y ya probada con Nest 11                                                                                                                                                                                                                                        |
| 2026-12-26 | Secretos JWT (`JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`) y `DATABASE_URL`/`COOKIE_DOMAIN` son las variables obligatorias que hacen fallar el arranque si faltan (validación Zod en `env.schema.ts`)                                                                                                                                                                                                                                                                                                           | Son las únicas variables de `.env.example` que se entregan en blanco a propósito; exigirlas fuerza a rellenar secretos reales antes de levantar la API, incluso antes de que T-1.4 (auth) las consuma                                                                                                                                                                                                                                                           |
| 2026-12-28 | `env.schema.ts`/`app-config.service.ts` (fuera del alcance declarado de T-3.1) se extendieron con `S3_ENDPOINT/S3_REGION/S3_FORCE_PATH_STYLE/MINIO_ROOT_USER/MINIO_ROOT_PASSWORD/MINIO_BUCKET` (getter `AppConfigService.storage`), todas con default igual al valor ya presente en `.env.example`                                                                                                                                                                                                            | T-3.1 fue el primer consumidor de MinIO/S3 en la API; el patrón obligatorio (`AppConfigService`) no existía aún para esas variables y crearlo era la única forma de no hardcodear nombres de env vars fuera de ese servicio; se usaron defaults (no secretos nuevos en blanco) para no romper `env.schema.spec.ts`                                                                                                                                              |
| 2026-12-31 | `deriveMembershipDisplayStatus` (dominio de `members/`) solo recomputa por fecha los estados `ACTIVE\|EXPIRING\|OVERDUE` a partir de `endDate` vs `now`; `FROZEN`, `CANCELLED` e `INACTIVE` persistidos se devuelven sin cambios (passthrough)                                                                                                                                                                                                                                                                | El modelo `Membership` no tiene un campo `frozenUntil`; "congelado" es un estado manual que otra pieza (T-4.2) debe terminar, no algo que se derive de fechas. `CANCELLED` queda fuera del alcance del motor (ROADMAP T-3.2) y se preserva tal cual si aparece. Un `INACTIVE` ya persistido tampoco se "reactiva" por fecha: solo la ausencia de membresía produce `INACTIVE` nuevo                                                                             |
| 2026-12-31 | `OVERDUE` = cualquier `endDate` ya pasado (sin un segundo umbral de gracia); `INACTIVE` = sin membresía (o ya persistido así). No se usó `OVERDUE_GRACE_DAYS` (ya reservado en `.env.example` pero sin wiring) porque el `ROADMAP.md` de T-3.2 no define un segundo umbral                                                                                                                                                                                                                                    | Evita inventar una regla de negocio no pedida; se deja la variable para cuando una tarea futura (T-4.2 o un hardening) la necesite                                                                                                                                                                                                                                                                                                                              |
| 2026-12-31 | El margen configurable de "por vencer" reusa la env var ya reservada `EXPIRING_THRESHOLD_DAYS` (existía en `.env.example` sin wiring) en vez de crear una nueva, cableada ahora en `env.schema.ts`/`AppConfigService.membership.expiringSoonDays`                                                                                                                                                                                                                                                             | Evita una segunda variable paralela para el mismo concepto; la comparación es por día calendario UTC (no por instante), para que "vence hoy"/"vence mañana" sean deterministas sin importar la hora exacta                                                                                                                                                                                                                                                      |
| 2026-12-28 | `PoliciesGuard` y `AbilityFactory` (de `common/guards/**` y `modules/auth/ability/**`) se registran como `providers` propios de `MembersModule` en vez de exportarse desde `AuthModule`                                                                                                                                                                                                                                                                                                                       | Ninguno de los dos se exporta hoy desde `AuthModule` (H-5/T-1.5 solo los dejó testeados, no "wireados" para consumo real); ambas clases son stateless (sin dependencias propias más allá de `Reflector`, global en Nest), así que registrarlas localmente es válido y no requiere tocar `modules/auth/**`. Próximos módulos que consuman RBAC (T-3.4, T-4.x, T-5.x) deberán repetir este mismo patrón o, en un refactor aparte, `AuthModule` podría exportarlas |
| 2026-12-31 | El método `CODE` de `POST /attendance/checkin` resuelve contra el mismo `Member.documentId` que `DOCUMENT` (no hay campo de "codigo corto" en el schema y crearlo requeriria tocar `schema.prisma`, fuera del alcance de T-3.4); se mantiene como valor de enum separado solo para distinguir en reportes/auditoria el canal de ingreso (ej. kiosko) del tipeo manual de recepcion. `QR` matchea contra `Member.qrCode` tal cual (string guardado), sin relacion con lo que el PNG fisico codifica (ver H-11) | Evita inventar un campo nuevo en `Member`; prioriza no tocar el schema (prohibido en el alcance de la tarea) sobre una semantica perfecta de "codigo corto"                                                                                                                                                                                                                                                                                                     |
| 2026-12-31 | Socio no encontrado en `POST /attendance/checkin` responde `404 MEMBER_NOT_FOUND` sin crear fila en `Attendance` (no `201 allowed:false`)                                                                                                                                                                                                                                                                                                                                                                     | `Attendance.memberId` es FK obligatoria sin nullable: no hay forma de persistir un intento sin socio real; el criterio de aceptacion del ROADMAP solo exige 201/409 para los casos donde el socio existe                                                                                                                                                                                                                                                        |
| 2026-12-31 | La ventana antirrebote de check-in reusa la env var ya reservada `CHECKIN_DEBOUNCE_MINUTES` (existia en `.env.example` sin wiring, mismo patron que `EXPIRING_THRESHOLD_DAYS` en T-3.2) en vez de crear `CHECKIN_DEDUPE_WINDOW_SECONDS`; cableada en `env.schema.ts`/`AppConfigService.attendance.checkinDebounceMinutes`, default sin cambiar (60)                                                                                                                                                           | Evita una segunda variable paralela para el mismo concepto                                                                                                                                                                                                                                                                                                                                                                                                      |
| 2026-12-31 | El antirrebote compara contra el `Attendance` mas reciente del socio sin importar si fue `allowed:true` o `allowed:false`                                                                                                                                                                                                                                                                                                                                                                                     | El objetivo es evitar duplicar el registro fisico de un mismo evento de escaneo/tecleo, no solo los check-ins exitosos                                                                                                                                                                                                                                                                                                                                          |
| 2026-12-31 | "Historial de precios" (ROADMAP T-4.1) se satisface con `audit_logs` (`@Audit()` en update captura `beforeData`/`afterData`, incluido `priceCents`), no con una tabla `PriceHistory` nueva; no se toco `schema.prisma` (prohibido en el alcance de la tarea)                                                                                                                                                                                                                                                  | `Membership.priceCentsSnapshot` ya resuelve "no alterar membresias vendidas" como columna independiente que `PlansModule` nunca escribe; la auditoria obligatoria (T-1.3) ya captura el antes/despues de cada cambio de precio sin inventar una tabla paralela                                                                                                                                                                                                  |
| 2026-12-31 | Se agrego `Subject: 'Plan'` a `packages/contracts/src/rbac/permission-matrix.ts` (no existia): `ADMIN` ya lo cubre via `manage all`; `RECEPTION` recibe `{ action: 'read', subject: 'Plan' }`; `COACH`/`MEMBER` sin reglas (403)                                                                                                                                                                                                                                                                              | El catalogo de planes y su precio es decision administrativa; recepcion solo consulta el catalogo para vender (T-4.2/T-4.6), no crea/edita/borra planes                                                                                                                                                                                                                                                                                                         |
| 2026-12-31 | `permission-matrix.ts` **no** se toco para T-4.2: `Subject: 'Membership'` ya existia con `RECEPTION manage`, que CASL resuelve como wildcard para create/read/update/delete sobre ese subject; no hizo falta la excepcion autorizada del alcance                                                                                                                                                                                                                                                              | Evita un cambio innecesario fuera del alcance declarado de T-4.2 (`packages/contracts/src/memberships/**` y `apps/api/src/modules/memberships/**` unicamente)                                                                                                                                                                                                                                                                                                   |
| 2026-12-31 | `MembershipsRepository` consulta `Member`/`Plan` directo via Prisma (`findMemberInTx`/`findPlanInTx`) en vez de inyectar `MembersRepository`/`PlansRepository`: ninguno de los dos exporta su repositorio hoy, y exportarlos exigia tocar `members.module.ts`/`plans.module.ts`, fuera del alcance de escritura de T-4.2. Mismo precedente que `AttendanceRepository` (T-3.4) consultando `Member`/`Membership` directo                                                                                       | Permite leer socio+plan y chequear solapamiento/limite de congelamiento dentro de la misma `prisma.$transaction` que escribe, sin acoplar `MembershipsModule` a otros modulos ni tocar sus archivos                                                                                                                                                                                                                                                             |
| 2026-12-31 | El solapamiento de venta (`409 MEMBERSHIP_OVERLAP`) solo compara contra memberships `status: 'ACTIVE'` del mismo socio (cualquier plan), con intervalo semiabierto (`aStart < bEnd && bStart < aEnd`): dos rangos que solo se tocan en un extremo no cuentan como solape                                                                                                                                                                                                                                      | Literal al criterio de aceptacion del ROADMAP ("dos `ACTIVE` solapadas"); el intervalo semiabierto es lo que permite que una renovacion encadene exactamente desde el `endDate` anterior sin disparar este mismo chequeo                                                                                                                                                                                                                                        |
| 2026-12-31 | La renovacion (`POST /memberships/:id/renew`) no corre el chequeo de solapamiento: crea una fila `Membership` nueva para el mismo socio/plan que la vigente (`:id`), con `startDate` encadenado desde el `endDate` actual (si no vencio) o desde `now` (si ya vencio), y un `priceCentsSnapshot` nuevo tomado del precio actual del plan                                                                                                                                                                      | ROADMAP T-4.2 define renovacion como operacion propia que encadena fechas, no como caso especial de venta; evita que el propio chequeo de solapamiento bloquee la operacion disenada para ocurrir justo al borde de la membresia vigente                                                                                                                                                                                                                        |
| 2026-12-31 | Si `Plan.durationDays` es `null` al vender o renovar, se lanza `400 PLAN_MISSING_DURATION` en vez de inventar una duracion por defecto; `Membership.endDate` no es nullable, asi que todo plan vendido necesita `durationDays` real (el seed de T-1.6 fija `durationDays: 60` incluso para `SESSION_PACK`)                                                                                                                                                                                                    | No se toco `schema.prisma`/`plans/**` (fuera del alcance); evita adivinar una regla de negocio no pedida (ej. vigencia magica para "pack de sesiones sin dias")                                                                                                                                                                                                                                                                                                 |
| 2026-12-31 | El filtro de rango de fechas del historial paginado (`GET /memberships?filters[dateFrom]&filters[dateTo]`) acota `startDate`, no `endDate`                                                                                                                                                                                                                                                                                                                                                                    | ROADMAP no especifica que campo filtrar; se eligio `startDate` por el mismo rol que `checkedInAt` cumple en `attendance-list-filter.ts` (T-3.4)                                                                                                                                                                                                                                                                                                                 |
| 2026-12-31 | La reactivacion (`POST /memberships/:id/reactivate`) solo es valida si la membresia esta persistida como `FROZEN` (si no, `409 MEMBERSHIP_NOT_FROZEN`); al reactivar se llama a `deriveMembershipDisplayStatus` con un `status` de entrada ficticio (`'ACTIVE'`, no persistido) solo para forzar el recalculo por fecha en vez del passthrough que la funcion aplica a `FROZEN`, y el resultado se persiste como el nuevo `status`                                                                            | Es literalmente "vuelve a status derivado por fecha" (ROADMAP T-4.2) reusando el motor de T-3.2 sin reinventarlo                                                                                                                                                                                                                                                                                                                                                |

---

## 4. Deuda técnica y hallazgos

_(Aquí se anota lo que se descubre fuera del alcance de la tarea en curso, sin desviarse a arreglarlo.)_

| ID   | Hallazgo                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | Origen | Prioridad                                     |
| ---- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | --------------------------------------------- |
| H-1  | El primer commit (`879cfaa "first commit"`) subió solo docs + docker-compose + .env.example; no traía el mensaje `chore: bootstrap monorepo`. Resuelto: el skeleton real se cerró en un commit aparte con ese mensaje.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | T-0.1  | Cerrado                                       |
| H-2  | `apps/api/package.json` y `apps/web/package.json` llevan scripts stub (`echo ... pending T-X.Y`) solo para que `pnpm -r` reconozca el workspace. T-1.1 y T-2.1 deben reemplazarlos por completo, no extenderlos. T-1.1 ya reemplazó el de `apps/api` por completo; `apps/web` sigue stub hasta que T-2.1 cierre.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | T-0.1  | Media (parcial)                               |
| H-4  | En esta máquina, el servicio nativo de Windows `postgresql-x64-18` escucha también en `:5432` y compite con el proxy de Docker, haciendo fallar la autenticación de Prisma contra el Postgres del `docker-compose.yml`. Se verificó T-1.2 remapeando temporalmente `POSTGRES_PORT` a `5433` solo en `.env` local (no versionado) y revirtiendo después. Si vuelve a aparecer, remapear puerto en `.env` local o detener el servicio nativo — no tocar `docker-compose.yml`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | T-1.2  | Media (solo esta máquina)                     |
| H-3  | `minio/minio` y `minio/mc` ya no existen en Docker Hub (retirados ago-2025, licenciamiento). Se migró a `bitnamilegacy/minio` + `bitnamilegacy/minio-object-browser` (espejo congelado, sin actualizaciones futuras). Revisar en T-0.4/T-8.4/despliegue si para entonces conviene mudarse a una imagen con soporte activo (candidatos vistos: imagen oficial de Chainguard, o alternativa S3 self-hosted como SeaweedFS/Garage) — requeriría ADR por ser cambio de stack.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | T-0.3  | Media                                         |
| H-5  | El stack de testing instalado resuelve Vite 8 + Oxc como transform de Vitest (no esbuild). Oxc no infiere `experimentalDecorators`/`emitDecoratorMetadata` desde `apps/api/tsconfig.json` para `*.spec.ts` (ese tsconfig los excluye vía `exclude`), así que los specs de integración con decoradores de Nest (`@Controller`, `@Audit()`, DI por constructor) fallaban. Se fijó explícito en `apps/api/vitest.config.ts` → `oxc.decorator = { legacy: true, emitDecoratorMetadata: true }`. Los tests de integración de `AllExceptionsFilter`/`AuditInterceptor` usan un `Test.createTestingModule` desechable con un `PrismaService` mockeado — no tocan Postgres real. Falta wiring real: `AllExceptionsFilter` como `APP_FILTER`, `AuditInterceptor`/`@Audit()` en un módulo de negocio, y `paginate()`/`PaginationQueryDto` en un repositorio — pendiente para el primer módulo que los consuma (T-1.4+). También falta `test:int` + Testcontainers/Postgres efímero en CI (`CLAUDE.md` §Calidad) para integración contra DB real; hoy `pnpm test` en CI no tiene servicio Postgres. | T-1.3  | Media                                         |
| H-6  | Revisión de seguridad automática sobre el commit de T-1.3 encontró 3 hallazgos en `AuditInterceptor`, corregidos en el mismo PR: (1) `afterData` guardaba el `result` completo del controller sin redacción — ahora es opt-in vía `@Audit({ captureResult: true })`, default `false`; (2) la escritura en `audit_logs` era _fire-and-forget_ (`tap` + `void`), así que un fallo de Prisma dejaba la respuesta en éxito sin auditoría — ahora el interceptor usa `switchMap` y espera la escritura: si falla, la petición falla (auditoría es obligatoria, no best-effort); (3) `traceId` venía sin sanear de `request.id`, que a su vez puede venir del header `x-request-id` del cliente (`main.ts`, T-1.1) — ahora se valida contra `^[a-zA-Z0-9_-]{1,100}$` antes de persistir. Pendiente (fuera del alcance de `common/**`): `main.ts`/`pinoHttp.genReqId` sigue confiando en el header del cliente tal cual para los logs de Pino — revisar cuando se toque esa config (posible candidato: T-1.4 o un hardening posterior).                                                         | T-1.3  | Media (parcial, ver pendiente)                |
| H-7  | `domain/token-family.ts::decideRefreshOutcome` clasifica como `'reused'` (→ revoca la familia completa) **cualquier** fila con `revokedAt` no nulo, sin distinguir "revocado por rotación/reuso" de "revocado por logout". Es intencional y más seguro (cualquier intento de reusar un token ya muerto re-dispara la revocación de familia, que es idempotente), pero implica que reusar un refresh token tras `logout` también responde `401 REFRESH_TOKEN_REUSED` en vez de `REFRESH_TOKEN_INVALID`. Documentado aquí porque no es obvio desde el código ni desde el `ROADMAP.md`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | T-1.4  | Baja (comportamiento intencional, no bloquea) |
| H-8  | En esta máquina, el servicio nativo `postgresql-x64-18` sigue compitiendo con `:5432` (ver H-4): no se pudo correr `prisma migrate status`/`migrate deploy` contra el Postgres de Docker en esta sesión (auth falla con el servicio nativo). Se verificó igual que la migración `20261227042847_add_refresh_tokens` ya estaba aplicada y la tabla `refresh_tokens` existe con el esquema esperado en el volumen de Docker (`docker compose exec postgres psql -c '\dt'`), y el SQL de la migración es una `CREATE TABLE` simple sin dependencias riesgosas. No se forzó un reseteo del volumen local (acción destructiva fuera de lo que corresponde a un sub-agente). Pendiente si hace falta confirmar un `migrate deploy` 100% limpio: remapear `POSTGRES_PORT` en `.env` local como ya se hizo en T-1.2.                                                                                                                                                                                                                                                                             | T-1.4  | Baja (mismo hallazgo que H-4, no bloquea)     |
| H-9  | `PrismaModule` (`@Global()`) nunca se importaba en `AppModule`, así que `PrismaService` no estaba disponible en el arranque real (`UnknownDependenciesException` al resolver `AuthRepository`). Cerrado en la misma sesión que lo encontró: se añadió `import PrismaModule` en `AppModule` (`src/app.module.ts`). Verificado con `node dist/main.js` + `curl /api/v1/auth/login` con el admin del seed → `200` con `accessToken` real.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | T-1.6  | Cerrado                                       |
| H-10 | Recurrencia de H-4/H-8 en esta máquina: con el stack de Docker `healthy` (confirmado con `docker compose exec postgres psql -c "select 1"` → OK) y `.env` apuntando a `localhost:5432`, `node dist/main.js` falla igual en `PrismaService.onModuleInit` con `P1000 Authentication failed` — el servicio nativo `postgresql-x64-18` sigue interceptando `:5432` en el host. No se pudo hacer un boot end-to-end real de `MembersModule`/`StorageModule` en esta sesión por este motivo (ya documentado, no introducido por T-3.1); la verificación de T-3.1 se apoyó en `pnpm verify` (50/50 tests, incluida la integración mockeada de `members.integration.spec.ts`) y en `tsc build` limpio. Pendiente igual que H-4/H-8: remapear `POSTGRES_PORT` en `.env` local o detener el servicio nativo si se necesita un boot real.                                                                                                                                                                                                                                                           | T-3.1  | Media (misma causa que H-4/H-8, no bloquea)   |
| H-11 | `Member.qrCode` (T-3.1) guarda la URL del PNG subido a MinIO, pero el contenido fisico que ese PNG codifica es el `Member.id` (`QRCode.toBuffer(memberId)` en `members.service.ts`), no la URL. `POST /attendance/checkin` con `method: 'QR'` matchea el `value` recibido contra el campo `Member.qrCode` tal cual (la URL), siguiendo literalmente el enunciado de T-3.4 ("QR → qrCode value"). Si un lector fisico de QR se usa contra la imagen real, el valor escaneado seria el `id` del socio, no la URL — en ese caso el front (T-3.5) deberia enviar `method: 'QR'` con `value` = `id` y el backend tendria que matchear por `Member.id`, no por `qrCode`. No se tocó nada de T-3.1 ni del schema para esta tarea; queda como decisión a confirmar cuando T-3.5 (UI de check-in) defina el flujo real de escaneo.                                                                                                                                                                                                                                                                | T-3.4  | Media (no bloquea; definir en T-3.5)          |

---

## 5. Bloqueos abiertos

| ID  | Bloqueo                                                                                                                                                                              | Depende de                  | Desde      |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------- | ---------- |
| B-1 | `T-0.4` sigue sin poder avanzar, ahora solo por su mitad FRONTEND: `T-1.1` cerró y `apps/api` ya tiene código real para el build-stage; `apps/web` sigue stub a la espera de `T-2.1` | T-2.1 (T-1.1 ya no bloquea) | 2026-12-26 |

---

## 6. Plantilla de cierre de tarea

Copiar al final de cada sesión, antes del commit:

```md
### T-X.Y — <título> · DONE · <fecha>

- Archivos: <lista>
- Cambios: <2 líneas máximo>
- Verificación: pnpm verify → OK | tests: N pasados
- Decisiones: <si hubo, pasan a la sección 3>
- Hallazgos: <si hubo, pasan a la sección 4>
- Siguiente tarea: T-X.Z
```

---

## 7. Bitácora de tareas cerradas

### T-0.1 — Esqueleto del monorepo · DONE · 2026-12-25

- Archivos: `package.json`, `pnpm-workspace.yaml`, `turbo.json`, `.gitignore`, `.editorconfig`, `.nvmrc`,
  `README.md`, `apps/api/package.json`, `apps/web/package.json`
- Cambios: workspace pnpm (`apps/*`, `packages/*`) con turbo para `dev/build/lint/typecheck/test/verify`;
  stubs de package.json en `apps/api` y `apps/web` para que el workspace tenga miembros reales.
- Verificación: `pnpm install` → OK | `pnpm -r exec node -v` lista 2 paquetes | `pnpm verify` → 6/6 tasks OK
- Decisiones: ninguna nueva (ver §3)
- Hallazgos: H-1 (cerrado), H-2 (ver §4)
- Siguiente tarea: T-0.2

### T-0.2 — Config compartida de TS y ESLint · DONE · 2026-12-26

- Archivos: `packages/config-ts/{package.json,tsconfig.base.json}`,
  `packages/config-eslint/{package.json,index.js}`, `.prettierrc`, `eslint.config.js`, `package.json`
  (añade `@gymcore/config-eslint` y `eslint` como devDependencies), `pnpm-lock.yaml`
- Cambios: `tsconfig.base.json` con `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`;
  flat config de ESLint 9 (`@gymcore/config-eslint`) con `import/order`, `import/no-cycle` y
  `boundaries/element-types` que aíslan `apps/api` ⇄ `apps/web` (ambos solo pueden importar
  `packages/contracts`); root `eslint.config.js` consume la config compartida.
- Verificación: `pnpm lint` → OK (2/2) | `pnpm typecheck` → OK (2/2) | `npx eslint` sobre los propios
  archivos de config → limpio tras `--fix` de orden de imports
- Decisiones: ninguna nueva (ver §3)
- Hallazgos: ninguno
- Siguiente tarea: T-0.3

### T-0.3 — Docker Compose de desarrollo · DONE · 2026-12-26

- Archivos: `docker-compose.yml`, `.env.example` (ya existían desde `879cfaa`; se corrigió la imagen y el
  servicio de MinIO)
- Cambios: `minio/minio` y `minio/mc` fueron retirados de Docker Hub (ver H-3) — se cambió la imagen a
  `bitnamilegacy/minio:2025.7.23-debian-12-r2` (crea buckets vía `MINIO_DEFAULT_BUCKETS`, se eliminó el
  sidecar `minio-init`); la consola web ya no viene embebida en el servidor, así que se agregó el servicio
  `minio-console` (`bitnamilegacy/minio-object-browser`) sirviendo `:9001` (sin healthcheck: la imagen no
  trae shell/curl). Se sumaron `MINIO_CONSOLE_PBKDF_PASSPHRASE/SALT` a `.env.example`.
- Verificación: `docker compose up -d` → postgres, redis, minio, mailpit `healthy` (4/4) | `psql -U gymcore -d
gymcore -c "select 1"` → OK | `curl :9001` → 200 | `curl :8025` → 200
- Decisiones: ver §3 (2026-12-26, dos entradas sobre MinIO)
- Hallazgos: H-3 (ver §4)
- Siguiente tarea: T-0.4

### T-0.5 — Hooks de Git y CI · DONE · 2026-12-26

- Archivos: `package.json` (añade husky/commitlint/lint-staged como devDependencies + script `prepare`),
  `.husky/pre-commit`, `.husky/commit-msg`, `commitlint.config.js`, `lint-staged.config.js`,
  `.github/workflows/ci.yml`
- Cambios: pre-commit corre `lint-staged` (eslint --fix + prettier sobre staged); commit-msg valida
  Conventional Commits con `@commitlint/config-conventional`; CI en GitHub Actions corre
  install → lint → typecheck → test → build en `pull_request` y push a `main`.
- Verificación: `echo "bad message" | npx commitlint` → rechaza (exit 1) | `pnpm verify` → 6/6 OK (tareas
  stub, ver H-2) | hooks marcados `100755` en el índice de git
- Decisiones: ninguna nueva (ver §3)
- Hallazgos: ninguno nuevo. `T-0.4` queda bloqueada — ver §5 B-1
- Siguiente tarea: T-1.1 o T-2.1 (destraba T-0.4)

### T-1.1 — Bootstrap de NestJS · DONE · 2026-12-26

- Archivos: `apps/api/package.json`, `apps/api/tsconfig.json`, `apps/api/vitest.config.ts`,
  `apps/api/src/main.ts`, `apps/api/src/app.module.ts`, `apps/api/src/app.controller.ts`,
  `apps/api/src/app.service.ts`, `apps/api/src/config/env.schema.ts`,
  `apps/api/src/config/env.schema.spec.ts`, `apps/api/src/config/app-config.module.ts`,
  `apps/api/src/config/app-config.service.ts`, `pnpm-workspace.yaml` (builds aprobados:
  `esbuild` sí, `@scarf/scarf` no), `pnpm-lock.yaml`
- Cambios: Nest 11 con config validada por Zod (`ConfigModule.forRoot({ validate })`) que hace fallar el
  arranque si falta `DATABASE_URL`/`JWT_ACCESS_SECRET`/`JWT_REFRESH_SECRET`/`COOKIE_DOMAIN`; pipe global
  `ZodValidationPipe` (`nestjs-zod`); Helmet + CORS (origen derivado de `WEB_PORT`); prefijo `/api/v1`;
  Swagger en `/api/docs` vía `cleanupOpenApiDoc`; logging Pino (`nestjs-pino`) con `traceId` por request;
  `GET /api/v1/health` → `{"status":"ok"}`. Reemplazó por completo el stub de `apps/api/package.json` (H-2).
- Verificación: `pnpm verify` → 6/6 OK | build real (`node dist/main.js`) con `.env` completo →
  `curl /api/v1/health` → `200 {"status":"ok"}`, `curl /api/docs` → `200` | mismo build con
  `JWT_ACCESS_SECRET` vacío → arranque falla (`Error: Variables de entorno invalidas: JWT_ACCESS_SECRET...`)
  y el proceso termina
- Decisiones: TypeScript fijado en `^5.9.3` en vez del `latest` (TS7); variables obligatorias de arranque
  (ver §3)
- Hallazgos: ninguno nuevo. H-2 queda parcial (solo falta `apps/web`, T-2.1). B-1 ya no depende de T-1.1
  (ver §5)
- Siguiente tarea: T-1.2 (Prisma base) — o T-2.1 si lo toma FRONTEND

### T-1.2 — Esquema Prisma base + migración inicial · DONE · 2026-12-27

- Archivos: `apps/api/prisma/schema.prisma`, `apps/api/prisma/migrations/20261227035457_init/**`,
  `apps/api/src/infra/prisma/{prisma.service.ts,prisma.module.ts}`, `docs/context/DATA-MODEL.md`,
  `apps/api/package.json` (deps `prisma`/`@prisma/client` + scripts `db:*`), `package.json` raíz
  (scripts `db:*` → `pnpm --filter @gymcore/api`), `pnpm-workspace.yaml` (aprueba build scripts de
  `prisma`/`@prisma/client`), `pnpm-lock.yaml`
- Cambios: modelos `User`, `Member`, `Plan`, `Membership`, `Payment`, `Attendance`, `AuditLog` (`Role`
  como enum nativo en `User`, no tabla aparte — RBAC de 4 roles fijos); dinero en `Int` céntimos;
  `deletedAt` en entidades de negocio, sin él en `Attendance`/`AuditLog` (logs inmutables); `Payment`
  inmutable con reverso self-relation (`reversalOfPaymentId`); `PrismaService`/`PrismaModule` (`@Global`)
  en `infra/prisma`.
- Verificación: `pnpm db:migrate` aplicó limpio sobre base vacía (migración `20261227035457_init`) |
  `pnpm db:generate` → OK | `pnpm verify` → 6/6 OK
- Decisiones: `Role` es enum en `User`, no modelo/tabla propia (ver entregable T-1.2 del ROADMAP)
- Hallazgos: H-4 — conflicto de puerto `:5432` con Postgres nativo de Windows en esta máquina (ver §4)
- Siguiente tarea: T-1.3 (errores/paginación/auditoría) — o T-2.1 si lo toma FRONTEND

### T-1.3 — Capa común: errores, paginación, auditoría · DONE · 2026-12-27

- Archivos: `apps/api/src/common/errors/{domain-error.ts,http-domain-errors.ts,error-response.ts,http-domain-errors.spec.ts}`,
  `apps/api/src/common/filters/{all-exceptions.filter.ts,all-exceptions.filter.integration.spec.ts}`,
  `apps/api/src/common/pagination/{pagination-query.dto.ts,pagination-query.dto.spec.ts,paginate.ts,paginate.spec.ts}`,
  `apps/api/src/common/audit/{audit.constants.ts,audit.decorator.ts,audit.interceptor.ts,audit.interceptor.integration.spec.ts}`,
  `apps/api/vitest.config.ts`, `apps/api/package.json` (+ `@nestjs/testing`, `supertest`, `@types/supertest`), `pnpm-lock.yaml`
- Cambios: jerarquía `DomainError` abstracta (`statusCode`/`code` por subclase: Validation 400, Unauthorized 401,
  Forbidden 403, NotFound 404, Conflict 409) con `code` estable por instancia; `AllExceptionsFilter` (`@Catch()`)
  traduce `DomainError`/`HttpException`/desconocido a `{statusCode, code, message, details, traceId}`, `traceId`
  leído de `request.id` (ya puesto por `pinoHttp.genReqId` en T-1.1, sin logger propio); `PaginationQueryDto` (Zod:
  `page`, `pageSize` tope 100, `sort`, `q`, `filters`) y helper `paginate()` genérico sobre `{findMany,count}`;
  `@Audit({action,entityType})` + `AuditInterceptor` que escribe en `audit_logs` vía `PrismaService` tras la
  respuesta (`tap`), con `entityId` tomado del `id` del resultado o de `params.id`.
- Verificación: `pnpm --filter @gymcore/api test` → 6/6 archivos, 15/15 tests (incluye integración HTTP real vía
  `@nestjs/testing` + `supertest`: domain error → 409 con `code` estable; `HttpException` → código `HTTP_ERROR`;
  excepción desconocida → 500 `INTERNAL_ERROR`; POST con `@Audit()` llama `prisma.auditLog.create` con
  `action`/`entityType`/`entityId` esperados) | `pnpm verify` → 6/6 OK
- Decisiones: ninguna nueva de arquitectura (ver hallazgo de tooling en H-5)
- Hallazgos: H-5 — Oxc/Vitest necesitó `decorator.legacy`/`emitDecoratorMetadata` explícitos en
  `vitest.config.ts` para los specs con decoradores de Nest; falta wiring de estas piezas en un módulo real y
  falta `test:int` con Postgres efímero en CI (ver §4)
- Siguiente tarea: T-1.4 (auth + refresh rotativo) — o T-2.1 si lo toma FRONTEND

### T-1.4 — Autenticación y refresh rotativo · DONE · 2026-12-28

- Archivos: `apps/api/src/modules/auth/**` (controller/service/repository/dto/domain completos: login,
  refresh, logout, `/auth/me`), `apps/api/src/infra/redis/{redis.module.ts,redis-client.interface.ts,
redis.constants.ts}`, `packages/contracts/src/auth/**` (+ `package.json`/`tsconfig.json` del paquete),
  `apps/api/prisma/schema.prisma` + migración `20261227042847_add_refresh_tokens` (modelo `RefreshToken`),
  `apps/api/src/app.module.ts` (registra `AuthModule` + `AllExceptionsFilter` como `APP_FILTER`),
  `apps/api/src/config/{env.schema.ts,env.schema.spec.ts,app-config.service.ts}` (`REDIS_URL`,
  `AUTH_MAX_FAILED_ATTEMPTS`, `AUTH_LOCKOUT_MINUTES`), `apps/api/package.json`/`pnpm-workspace.yaml`
  (deps: `argon2`, `ioredis`, `@nestjs/jwt`, `@nestjs/passport`, `passport-jwt`), `pnpm-lock.yaml`.
- Cambios: sesión anterior (interrumpida) ya había dejado el módulo completo (argon2id, JWT 15 min,
  refresh rotativo 7 días en cookie `httpOnly/Secure/SameSite=Lax`, familia de tokens con detección de
  reuso, rate limiting por Redis con lockout a los 5 intentos); esta sesión auditó ese trabajo contra el
  entregable y corrigió 2 bugs reales en `auth.integration.spec.ts` (no en el código de producción):
  faltaba el mock `prisma.auditLog.create` (el login/logout usan `@Audit()`, que ahora es síncrono por
  T-1.3/H-6, así que sin el mock el login devolvía `500`) y 2 aserciones esperaban `REFRESH_TOKEN_INVALID`
  donde el comportamiento real y correcto es `REFRESH_TOKEN_REUSED` (ver H-7).
- Verificación: `pnpm --filter @gymcore/api test` → 9/9 archivos, 28/28 tests (login OK; password
  incorrecto → 401 `INVALID_CREDENTIALS`; refresh rota el token; reuso de token revocado → 401
  `REFRESH_TOKEN_REUSED` e invalida la familia completa; 6º intento fallido → 429
  `TOO_MANY_ATTEMPTS`) | `pnpm verify` → 10/10 tareas OK (lint + typecheck + test en los 5 paquetes) |
  migración `20261227042847_add_refresh_tokens` confirmada ya aplicada y con el esquema esperado contra
  el Postgres de Docker (`\dt` + columnas); no se pudo re-ejecutar `migrate deploy` limpio en esta máquina
  por H-4/H-8 (conflicto de puerto con Postgres nativo), no se forzó un reseteo destructivo del volumen.
- Decisiones: ninguna nueva de arquitectura
- Hallazgos: H-7 (clasificación de reuso tras logout), H-8 (recurrencia de H-4 en esta tarea)
- Siguiente tarea: T-1.5 (RBAC con CASL) — o T-2.1 si lo toma FRONTEND

### T-1.5 — RBAC con CASL · DONE · 2026-12-28

- Archivos: `packages/contracts/src/rbac/{permission-matrix.ts,index.ts}` (+ export en
  `packages/contracts/src/index.ts`), `apps/api/src/modules/auth/ability/{ability.factory.ts,
ability.factory.spec.ts}`, `apps/api/src/common/guards/{check-ability.decorator.ts,policies.guard.ts,
policies.guard.integration.spec.ts}`, `apps/api/package.json` (+ `@casl/ability@^7.1.4`), `pnpm-lock.yaml`.
- Cambios: `PERMISSION_MATRIX` puro por rol (`ADMIN` manage all; `RECEPTION` manage Member/MedicalRecord/
  Membership/Payment/Attendance/Sale + read Class/Report; `COACH` manage Class/Routine/Measurement + read
  Member/Attendance, sin MedicalRecord/Payment/Staff/Audit; `MEMBER` sin reglas — acceso "propio" queda para
  la capa de servicio de cada módulo futuro); `AbilityFactory` construye `AppAbility` (CASL v7,
  `AbilityBuilder`+`createMongoAbility`) desde la matriz; `PoliciesGuard` (opt-in vía `@CheckAbility(...)`,
  401 si no hay `request.user`, 403 `FORBIDDEN_RESOURCE` si `ability.cannot`) corre después de `JwtAuthGuard`.
- Verificación: `pnpm --filter @gymcore/api test` → 11/11 archivos, 36/36 tests (incluye 4 unitarios de
  `AbilityFactory` por rol y 4 de integración de `PoliciesGuard` sobre endpoint protegido con
  `@CheckAbility({action:'read',subject:'MedicalRecord'})`: ADMIN/RECEPTION → 200, COACH/MEMBER → 403) |
  `pnpm verify` → 10/10 tareas OK
- Decisiones: ninguna nueva de arquitectura (matriz vive en `packages/contracts` sin condiciones por
  instancia; ownership por socio se resuelve en servicio cuando exista el módulo correspondiente)
- Hallazgos: ninguno nuevo
- Siguiente tarea: T-1.6 (Seed demo) — o T-2.1 si lo toma FRONTEND

### T-1.6 — Seed de datos demo · DONE · 2026-12-28

- Archivos: `apps/api/prisma/seed.ts` (nuevo); `apps/api/package.json` (+ script `db:seed`, campo
  `prisma.seed` → `tsx prisma/seed.ts`); `package.json` raíz (+ script `db:seed`).
- Cambios: seed idempotente vía `upsert` con ids deterministas (`user-admin-01`, `member-001..040`,
  `membership-001..040`, `payment-0001..0120`, `attendance-0001..0400`) — 1 `ADMIN`, 1 `RECEPTION`,
  2 `COACH` (hash real reusando `hashPassword` de T-1.4, contraseña demo `Demo123!`); 4 `Plan`
  (`DAY_PASS`/`SESSION_PACK`/`MONTHLY`/`ANNUAL`); 40 `Member` (1 cada 3 con `medicalNotes`/contacto de
  emergencia, el resto `null`) con `Membership` cubriendo los 5 estados pedidos
  (`ACTIVE/EXPIRING/OVERDUE/FROZEN/INACTIVE`, fijados a mano — el motor real es T-3.2); 120 `Payment`
  (3 por socio, método y `registeredByUserId` variados, `receiptNumber` secuencial `REC-000001..000120`
  sin huecos); 400 `Attendance` (10 por socio, repartidas en los últimos ~90 días, con `allowed:false`
  para socios `OVERDUE`/`INACTIVE`).
- Verificación: `prisma migrate reset --force` + seed → OK; seed corrido dos veces seguidas sin reset →
  conteos idénticos (`users=4, plans=4, members=40, memberships=40, payments=120, attendances=400`), sin
  duplicados; `pnpm --filter @gymcore/api typecheck`/`lint` → OK; `pnpm verify` → 10/10 tareas OK (36/36
  tests); login del admin del seed: no se pudo probar end-to-end vía `node dist/main.js` en un primer
  intento por H-9 (bug pre-existente), se verificó en su lugar `argon2.verify(hash, 'Demo123!')` → `true`
  contra el hash real ya guardado en la base por el seed.
- Decisiones: ninguna nueva de arquitectura
- Hallazgos: H-9 (`PrismaModule` global nunca importado, bloquea el arranque real del API — ver §4,
  cerrado en la sesión siguiente, ver entrada de abajo)
- Siguiente tarea: resolver H-9, luego T-3.1 (Módulo de socios) — o T-2.1 si lo toma FRONTEND

### H-9 — Fix: `PrismaModule` no se importaba en `AppModule` · DONE · 2026-12-28

- Archivos: `apps/api/src/app.module.ts`
- Cambios: se agregó `import { PrismaModule } from './infra/prisma/prisma.module'` a los `imports` de
  `AppModule`. `PrismaModule` es `@Global()` pero Nest no instancia un módulo global si nada lo importa
  al menos una vez; sin esta línea `PrismaService` no se resolvía en el arranque real (sí en tests, que
  mockean `PrismaService` directo en un `TestingModule`).
- Verificación: `pnpm --filter @gymcore/api typecheck`/`build` → OK; `node dist/main.js` arranca sin
  error (`PrismaModule dependencies initialized`); `curl -X POST /api/v1/auth/login` con
  `admin@gymcore.pe` / `Demo123!` (seed de T-1.6) → `200` con `accessToken` y `user` reales; `pnpm verify`
  → 10/10 tareas OK (36/36 tests).
- Decisiones: ninguna nueva
- Hallazgos: H-9 cerrado
- Siguiente tarea: T-3.1 (Módulo de socios) — o T-2.1 si lo toma FRONTEND

### T-3.1 — Módulo de socios (API) · DONE · 2026-12-28

- Archivos: `apps/api/src/modules/members/**` (controller/service/repository/module + `dto/**` +
  `domain/**`: `member.errors.ts`, `member-mapper.ts`, `member-photo.ts`,
  `membership-status-filter.ts` + specs), `apps/api/src/infra/storage/{storage.module.ts,
storage.service.ts}` (nuevo, cliente S3 mínimo con `@aws-sdk/client-s3`), `packages/contracts/src/
members/**` (schemas Zod: create/update/response + filtro de estado de membresía),
  `apps/api/src/app.module.ts` (+1 línea: registra `MembersModule`), `apps/api/package.json`
  (+ `@aws-sdk/client-s3`, `qrcode`, `@types/qrcode`, `@types/multer`), `apps/api/src/config/
{env.schema.ts,app-config.service.ts}` (+ variables `S3_*`/`MINIO_*` y getter `storage`, ver §3),
  `pnpm-lock.yaml`.
- Cambios: CRUD de socio con borrado lógico; `documentId` duplicado → `409
MEMBER_DOCUMENT_TAKEN`; QR generado con `qrcode` y subido a MinIO vía `StorageService`
  (URL resultante guardada en `qrCode`); endpoint de foto (`POST /members/:id/photo`, multipart)
  sube a MinIO y guarda `photoUrl`; `medicalNotes`/`emergencyContactName`/`emergencyContactPhone`
  se omiten por completo del DTO de salida (no solo se ocultan) cuando `ability.cannot('read',
'MedicalRecord')`; listado paginado con `?q` (nombre/documento) y filtro por estado de membresía
  reusando `paginate()`/`PaginationQueryDto`; `@Audit()` en create/update/delete.
  `PoliciesGuard`/`AbilityFactory` (de `common/guards/**`/`modules/auth/ability/**`, sin
  exportarse hoy desde `AuthModule`) se registraron como `providers` propios de `MembersModule`
  en vez de tocar `modules/auth/**` (ver decisión en §3) — T-3.1 es el primer consumidor real de
  RBAC fuera de sus propios tests (cerraba parte de H-5).
- Verificación: `pnpm --filter @gymcore/api test` → 15/15 archivos, 50/50 tests (incluye
  `members.integration.spec.ts`: documento duplicado → 409; COACH sin `medicalNotes`/
  `emergencyContact*` vs RECEPTION con esos campos; COACH sin permiso de `create` → 403; listado
  paginado con `meta` correcto; create/update/delete llaman `prisma.auditLog.create`) | `pnpm
verify` → 10/10 tareas OK | `tsc build` del API limpio. No se pudo hacer un boot real end-to-end
  (`node dist/main.js` contra el Postgres de Docker) por H-4/H-8 recurrente en esta máquina — ver
  H-10.
- Decisiones: `env.schema.ts`/`app-config.service.ts` extendidos para las env vars `S3_*`/`MINIO_*`
  (necesarias para que `StorageService` siga el patrón de `AppConfigService`, fuera del alcance
  literal de T-3.1 pero imprescindible); `PoliciesGuard`/`AbilityFactory` registrados localmente en
  `MembersModule` en vez de exportados desde `AuthModule` (ver detalle en §3).
- Hallazgos: H-10 (recurrencia de H-4/H-8, no bloquea; ver §4)
- Siguiente tarea: T-3.2 (Estados de socio) — o T-2.1 si lo toma FRONTEND

### T-3.2 — Estados de socio y motor de estado · DONE · 2026-12-31

- Archivos: `apps/api/src/modules/members/domain/{membership-status-engine.ts,
membership-status-engine.spec.ts}` (nuevos); `apps/api/src/config/{env.schema.ts,
app-config.service.ts}` (+ `EXPIRING_THRESHOLD_DAYS` / getter `AppConfigService.membership`);
  `.env.example` raíz (+1 línea de comentario sobre una variable ya reservada, sin cambiar su valor).
- Cambios: función pura `deriveMembershipDisplayStatus(membership, now, expiringSoonDays)` sin I/O
  que deriva `ACTIVE|EXPIRING|OVERDUE` por día calendario UTC desde `endDate`, y deja pasar
  `FROZEN|CANCELLED|INACTIVE` persistidos sin tocarlos; sin membresía → `INACTIVE`. Reusa el tipo
  `MemberMembershipStatusFilter` ya existente en `packages/contracts` (sin crear un enum paralelo).
- Verificación: `pnpm --filter @gymcore/api test` → 16/16 archivos, 61/61 tests (11 nuevos: boundary
  ACTIVE↔EXPIRING, EXPIRING↔OVERDUE a medianoche, "vence hoy"/"vence mañana", "congelado que termina
  hoy", passthrough de CANCELLED/INACTIVE, estado persistido obsoleto recalculado por fecha) | `pnpm
verify` → 10/10 tareas OK. Cero acceso a base de datos en el archivo de dominio (sin imports de
  Prisma/NestJS).
- Decisiones: reglas de passthrough FROZEN/CANCELLED/INACTIVE, distinción OVERDUE-vs-INACTIVE, y reuso
  de `EXPIRING_THRESHOLD_DAYS` ya reservado en vez de una variable nueva (ver §3, 2026-12-31).
- Hallazgos: ninguno nuevo.
- Siguiente tarea: T-3.4 (Check-in y asistencia, API) — o T-3.3/T-2.1 si lo toma FRONTEND

### T-3.4 — Check-in y asistencia (API) · DONE · 2026-12-31

- Archivos: `apps/api/src/modules/attendance/**` (controller/service/repository/module +
  `dto/**` + `domain/**`: `attendance.errors.ts`, `checkin-decision.ts`, `attendance-dedupe.ts`,
  `attendance-mapper.ts`, `attendance-list-filter.ts` + specs + `attendance.integration.spec.ts`),
  `packages/contracts/src/attendance/**` (schemas Zod: checkin request/response, attendance),
  `apps/api/src/config/{env.schema.ts,app-config.service.ts}` (+ `CHECKIN_DEBOUNCE_MINUTES` /
  getter `AppConfigService.attendance`), `.env.example` raíz (+1 línea de comentario sobre una
  variable ya reservada, sin cambiar su valor), `apps/api/src/app.module.ts` (+1 línea: registra
  `AttendanceModule`).
- Cambios: `POST /attendance/checkin` busca socio por `qrCode` (QR) o `documentId` (DOCUMENT/CODE,
  ver decisión en §3) dentro de una transacción (`prisma.$transaction`) que también chequea
  duplicado y crea el `Attendance`; reusa `deriveMembershipDisplayStatus` (T-3.2) para decidir
  `allowed`/`deniedReason`; socio no encontrado → `404 MEMBER_NOT_FOUND` sin persistir fila (ver
  §3); segundo check-in dentro de `CHECKIN_DEBOUNCE_MINUTES` → `409 ATTENDANCE_DUPLICATE`
  (`ConflictDomainError`) sin crear fila nueva; `GET /attendance` paginado con filtros
  `memberId`/`allowed`/`dateFrom`/`dateTo` vía `paginate()`; `@Audit()` en el checkin; RBAC
  `@CheckAbility` sobre `Subject: 'Attendance'` (RECEPTION `manage`, COACH `read`, ya en
  `permission-matrix.ts`, sin tocarlo). `PoliciesGuard`/`AbilityFactory` registrados como
  `providers` propios de `AttendanceModule`, mismo patrón que `MembersModule`.
- Verificación: `pnpm --filter @gymcore/api test` → 19/19 archivos, 79/79 tests (18 nuevos:
  8 unitarios `checkin-decision.spec.ts`, 4 unitarios `attendance-dedupe.spec.ts`, 6 integración
  `attendance.integration.spec.ts`: ACTIVE → 201 `allowed:true`; OVERDUE → 201 `allowed:false` con
  `deniedReason`; segundo check-in en ventana → 409 `ATTENDANCE_DUPLICATE`; socio inexistente → 404
  `MEMBER_NOT_FOUND` sin fila persistida; COACH sin permiso de checkin → 403; listado paginado con
  `meta` correcto) | `pnpm verify` → 10/10 tareas OK | `pnpm --filter @gymcore/contracts build`
  necesario antes del typecheck del API (el paquete consume `dist/`, no `src/`, de `@gymcore/contracts`).
  No se intentó un boot real end-to-end (`node dist/main.js`) por la recurrencia conocida de H-4/H-8/H-10
  en esta máquina; se confía en `pnpm verify` igual que T-3.1/T-3.2.
- Decisiones: `CODE` reusa `documentId` (no existe campo de código corto, crearlo tocaría el schema
  prohibido en el alcance); socio no encontrado → 404 en vez de 201 `allowed:false` (FK obligatoria
  sin nullable); ventana antirrebote reusa `CHECKIN_DEBOUNCE_MINUTES` ya reservado en vez de una
  variable nueva; el antirrebote compara contra el último `Attendance` sin importar `allowed` (ver
  todas en §3, 2026-12-31).
- Hallazgos: H-11 — `Member.qrCode` guarda la URL del PNG, no el contenido que el PNG codifica
  (`Member.id`); el matching de `method: 'QR'` en checkin es contra el campo `qrCode` tal cual, a
  confirmar/ajustar cuando T-3.5 defina el flujo real de escaneo (ver §4).
- Siguiente tarea: T-4.1 (Planes y precios) — o T-3.3/T-3.5/T-2.1 si lo toma FRONTEND

### T-4.1 — Planes y precios (API) · DONE · 2026-12-31

- Archivos: `apps/api/src/modules/plans/**` (controller/service/repository/module + `dto/**` +
  `domain/**`: `plan.errors.ts`, `plan-list-filter.ts`, `plan-mapper.ts` + specs +
  `plans.integration.spec.ts`), `packages/contracts/src/plans/**` (schemas Zod: create/update/response),
  `packages/contracts/src/index.ts` (+1 export), `packages/contracts/src/rbac/permission-matrix.ts`
  (+ `Subject: 'Plan'`, + regla `RECEPTION` read), `apps/api/src/app.module.ts` (+1 línea: registra
  `PlansModule`).
- Cambios: CRUD de `Plan` (`DAY_PASS|SESSION_PACK|MONTHLY|QUARTERLY|ANNUAL`) con borrado lógico;
  `createPlanSchema` exige `sessionsCount` para `SESSION_PACK` y `durationDays` para los demás tipos
  (`.refine()`); listado paginado con `?q` (nombre) y filtros `type`/`isActive` vía `filters.*`
  (mismo patrón que `attendance-list-filter.ts`); borrar un plan con membresías vigentes (`planId` +
  `deletedAt: null`) → `409 PLAN_IN_USE` sin soft-delete, chequeo + escritura en una sola
  `prisma.$transaction` para evitar la carrera entre el `count` y el `update`; actualizar `priceCents`
  nunca toca `Membership` (su `priceCentsSnapshot` es una columna aparte que este módulo no escribe);
  `@Audit()` en create/update/delete — es el mecanismo de "historial de precios" (ver decisión).
- Verificación: `pnpm --filter @gymcore/api test` → 21/21 archivos, 91/91 tests (12 nuevos: 4 unitarios
  `plan-list-filter.spec.ts`, 8 integración `plans.integration.spec.ts`: create MONTHLY con audit;
  create SESSION_PACK sin `sessionsCount` → 400; update `priceCents` → 200 sin llamar
  `prisma.membership.count`; delete plan sin uso → soft-delete + 404 posterior; delete plan en uso →
  409 `PLAN_IN_USE` y el plan sigue vivo; COACH crea plan → 403; RECEPTION lee catálogo → 200; listado
  paginado con `meta` correcto) | `pnpm --filter @gymcore/contracts build` (necesario antes del
  typecheck del API) → OK | `pnpm verify` → 10/10 tareas OK.
- Decisiones: "historial de precios" = `audit_logs` (no hay tabla `PriceHistory` nueva); RBAC de
  `Plan` agregado a la matriz (`ADMIN` manage all, `RECEPTION` read, `COACH`/`MEMBER` sin acceso) —
  ver ambas en §3, 2026-12-31.
- Hallazgos: ninguno nuevo.
- Siguiente tarea: T-4.2 (Motor de membresías) — o T-3.3/T-3.5/T-2.1 si lo toma FRONTEND

### T-4.2 — Motor de membresías (API) · DONE · 2026-12-31

- Archivos: `apps/api/src/modules/memberships/**` (controller/service/repository/module + `dto/**` +
  `domain/**`: `membership.errors.ts`, `membership-dates.ts`, `membership-overlap.ts`,
  `membership-freeze.ts`, `membership-renewal.ts`, `membership-mapper.ts`, `membership-list-filter.ts`
  - specs + `memberships.integration.spec.ts`), `packages/contracts/src/memberships/**` (schemas Zod:
    sell/freeze/response), `packages/contracts/src/index.ts` (+1 export), `apps/api/src/app.module.ts`
    (+1 línea: registra `MembershipsModule`).
- Cambios: `POST /memberships` vende (precio/duración congelados de `Plan` al momento de la venta,
  `sessionsRemaining` = `Plan.sessionsCount`); solapamiento contra `ACTIVE` del mismo socio →
  `409 MEMBERSHIP_OVERLAP` (intervalo semiabierto, ver §3); `POST /memberships/:id/renew` encadena
  desde `endDate` vigente o desde hoy si ya venció (sin chequeo de solapamiento, ver §3);
  `POST /memberships/:id/freeze` extiende `endDate` exacto y suma `freezeDaysUsed`, con
  `409 FREEZE_LIMIT_EXCEEDED` si excede `Plan.freezeDaysAllowed`; `POST /memberships/:id/reactivate`
  saca de `FROZEN` y recalcula con `deriveMembershipDisplayStatus` (T-3.2, reusado sin tocarlo);
  `POST /memberships/:id/cancel` setea `cancelledAt`/`CANCELLED` sin soft-delete; `GET
/memberships/member/:memberId/current` y `GET /memberships` (paginado, filtros
  `memberId`/`status`/`dateFrom`/`dateTo`) devuelven `displayStatus` calculado en cada lectura. Las
  cinco operaciones de escritura corren en `prisma.$transaction` (lee solapamiento/límite y escribe en
  el mismo paso); `@Audit()` en las cinco. `MembershipsRepository` lee `Member`/`Plan` directo (ver §3).
- Verificación: `pnpm --filter @gymcore/api test` → 26/26 archivos, 119/119 tests (28 nuevos: 18
  unitarios de domain/ — overlap, extensión de congelamiento, límite de `freezeDaysAllowed`, encadenado
  de renovación, filtros — + 10 integración `memberships.integration.spec.ts`: venta con snapshot de
  precio; dos `ACTIVE` solapadas → 409 `MEMBERSHIP_OVERLAP`; renovar vigente no pierde días; congelar
  10 días → `endDate` +10; exceder `freezeDaysAllowed` → 409 `FREEZE_LIMIT_EXCEEDED`; reactivación;
  cancelación sin soft-delete; vigente por socio; COACH sin permiso → 403; listado paginado con `meta`
  correcto) | `pnpm --filter @gymcore/contracts build` (necesario antes del typecheck del API) → OK |
  `pnpm verify` → 10/10 tareas OK.
- Decisiones: `permission-matrix.ts` no se tocó (`Subject: 'Membership'` ya cubría `RECEPTION manage`);
  `MembershipsRepository` consulta `Member`/`Plan` directo en vez de los repos de `members`/`plans`
  (ninguno exporta el suyo); solapamiento solo contra `ACTIVE` con intervalo semiabierto; renovación sin
  chequeo de solapamiento y con `priceCentsSnapshot` nuevo; `400 PLAN_MISSING_DURATION` si
  `Plan.durationDays` es `null`; filtro de fecha del historial acota `startDate`; reactivación fuerza el
  recálculo por fecha del motor de T-3.2 con un `status` de entrada ficticio — todas en §3, 2026-12-31.
- Hallazgos: ninguno nuevo.
- Siguiente tarea: T-4.3 (Pagos y comprobantes) — o T-3.3/T-3.5/T-2.1 si lo toma FRONTEND
