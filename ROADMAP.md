# ROADMAP — GymCore

Plan maestro por **fases** y **tareas atómicas**. Una tarea = una sesión limpia = un commit/PR.

**Formato de cada tarea:**
`ID` · Título · `Rol` · `Depende de` · **Archivos** (alcance de escritura cerrado) · **Entregable** · **Aceptación** (verificable)

Leyenda de estado en `docs/progress/STATUS.md`: `TODO` · `WIP` · `DONE` · `BLOCKED`

---

## FASE 0 — Fundaciones (infra y monorepo)

### T-0.1 · Esqueleto del monorepo · DEVOPS · dep: —
**Archivos:** `package.json`, `pnpm-workspace.yaml`, `turbo.json`, `.gitignore`, `.editorconfig`, `.nvmrc`, `README.md`
**Entregable:** workspace pnpm con `apps/*` y `packages/*`, scripts raíz (`dev`, `build`, `lint`, `typecheck`, `test`, `verify`).
**Aceptación:** `pnpm install` sin errores; `pnpm -r exec node -v` lista los paquetes; `git log` con un commit `chore: bootstrap monorepo`.

### T-0.2 · Config compartida de TS y ESLint · DEVOPS · dep: T-0.1
**Archivos:** `packages/config-ts/**`, `packages/config-eslint/**`, `.prettierrc`, `eslint.config.js`
**Entregable:** `tsconfig.base.json` con `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`; flat config de ESLint 9 con reglas de import y de límites entre capas.
**Aceptación:** `pnpm lint` y `pnpm typecheck` pasan en verde sobre el repo vacío.

### T-0.3 · Docker Compose de desarrollo · DEVOPS · dep: T-0.1
**Archivos:** `docker-compose.yml`, `.env.example`, `docker/postgres/init.sql`
**Entregable:** servicios `postgres:16.4-alpine`, `redis:7.4-alpine`, `minio`, `mailpit` con healthchecks y volúmenes nombrados.
**Aceptación:** `docker compose up -d` deja los 4 servicios `healthy`; `psql` conecta; MinIO responde en `:9001`; Mailpit en `:8025`.

### T-0.4 · Dockerfiles de API y Web + Caddy · DEVOPS · dep: T-0.3, T-1.1, T-2.1
**Archivos:** `docker/api.Dockerfile`, `docker/web.Dockerfile`, `docker/Caddyfile`, `docker-compose.prod.yml`
**Entregable:** builds multi-stage (deps → build → runner con usuario no root), compose de producción con Caddy.
**Aceptación:** `docker compose -f docker-compose.prod.yml up -d --build` sirve la web en `:80` y la API tras `/api`; tamaño de imagen de API < 400 MB.

### T-0.5 · Hooks de Git y CI · DEVOPS · dep: T-0.2
**Archivos:** `.husky/**`, `commitlint.config.js`, `lint-staged.config.js`, `.github/workflows/ci.yml`
**Entregable:** pre-commit (lint-staged), commit-msg (commitlint), workflow de CI con lint + typecheck + test + build.
**Aceptación:** un commit con mensaje inválido se rechaza; el workflow pasa en verde en un PR de prueba.

---

## FASE 1 — Núcleo del backend

### T-1.1 · Bootstrap de NestJS · BACKEND · dep: T-0.2
**Archivos:** `apps/api/package.json`, `apps/api/src/main.ts`, `apps/api/src/app.module.ts`, `apps/api/src/config/**`
**Entregable:** API con config validada por Zod, `ValidationPipe` global con `nestjs-zod`, CORS, Helmet, prefijo `/api/v1`, Swagger en `/api/docs`, logging Pino con `traceId`, endpoint `/health`.
**Aceptación:** `GET /api/v1/health` → `200 {"status":"ok"}`; Swagger carga; arranque falla si falta una variable de entorno obligatoria.

### T-1.2 · Esquema Prisma base + migración inicial · BACKEND · dep: T-1.1, T-0.3
**Archivos:** `apps/api/prisma/schema.prisma`, `apps/api/prisma/migrations/**`, `apps/api/src/infra/prisma/**`, `docs/context/DATA-MODEL.md`
**Entregable:** modelos `User`, `Role`, `Member`, `Plan`, `Membership`, `Payment`, `Attendance`, `AuditLog` con índices y restricciones.
**Aceptación:** `pnpm db:migrate` aplica limpio sobre base vacía; `pnpm db:generate` sin errores; `docs/context/DATA-MODEL.md` refleja el esquema.

### T-1.3 · Capa común: errores, paginación, auditoría · BACKEND · dep: T-1.1
**Archivos:** `apps/api/src/common/**`
**Entregable:** `AllExceptionsFilter` con el cuerpo de error estándar, jerarquía `DomainError`, `PaginationQueryDto`, helper `paginate()`, `AuditInterceptor`, decorador `@Audit()`.
**Aceptación:** test de integración: error de dominio → `409` con `code` estable; un `POST` auditado crea una fila en `audit_logs`.

### T-1.4 · Autenticación y refresh rotativo · BACKEND · dep: T-1.2, T-1.3
**Archivos:** `apps/api/src/modules/auth/**`, `apps/api/src/infra/redis/**`, `packages/contracts/src/auth/**`
**Entregable:** login con argon2id, access token 15 min, refresh 7 días en cookie `httpOnly` con rotación y detección de reuso, logout, `/auth/me`, rate limiting en `/auth/*`.
**Aceptación:** tests: login OK; password incorrecto → `401`; refresh rota el token; reusar un refresh revocado invalida la familia completa → `401`; 6º intento fallido → `429`.

### T-1.5 · RBAC con CASL · BACKEND · dep: T-1.4
**Archivos:** `apps/api/src/modules/auth/ability/**`, `apps/api/src/common/guards/**`, `packages/contracts/src/rbac/**`
**Entregable:** roles `ADMIN`, `RECEPTION`, `COACH`, `MEMBER`; `PoliciesGuard` + decorador `@CheckAbility()`; matriz de permisos exportada al frontend.
**Aceptación:** test por rol sobre un endpoint protegido: permitido/denegado según matriz; `COACH` no puede leer ficha médica → `403`.

### T-1.6 · Seed de datos demo · BACKEND · dep: T-1.5
**Archivos:** `apps/api/prisma/seed.ts`
**Entregable:** 1 admin, 1 recepción, 2 coaches, 4 planes, 40 socios con estados variados, 120 pagos, 400 asistencias históricas.
**Aceptación:** `pnpm db:reset && pnpm db:seed` deja la base poblada e idempotente; login con el admin del seed funciona.

---

## FASE 2 — Núcleo del frontend

### T-2.1 · Bootstrap de Next.js + sistema de diseño · FRONTEND · dep: T-0.2
**Archivos:** `apps/web/package.json`, `apps/web/src/app/layout.tsx`, `apps/web/src/styles/globals.css`, `apps/web/tailwind.config.ts`, `apps/web/src/components/ui/**`
**Entregable:** App Router, Tailwind 4, shadcn/ui inicializado, tokens de diseño en CSS variables, tipografía variable con cifras tabulares, modo claro/oscuro.
**Aceptación:** **se aplicó la skill `frontend-design`**; `pnpm build` pasa; la página raíz no contiene gradientes morados ni plantilla genérica; el toggle de tema persiste.

### T-2.2 · Capa de datos y cliente HTTP · FRONTEND · dep: T-2.1, T-1.4
**Archivos:** `apps/web/src/lib/{api-client.ts,query-client.ts,formatters.ts}`, `apps/web/src/providers/**`
**Entregable:** fetcher tipado que consume `@gymcore/contracts`, refresh automático en `401` con reintento único, `QueryClientProvider`, mapeo de `code` de error a mensaje, `formatMoney`/`formatDate` en zona `America/Lima`.
**Aceptación:** test del fetcher: un `401` dispara refresh y reintenta una sola vez; `formatMoney(123456)` → `S/ 1,234.56`.

### T-2.3 · Login y guardas de sesión · FRONTEND · dep: T-2.2
**Archivos:** `apps/web/src/app/(auth)/login/**`, `apps/web/src/middleware.ts`, `apps/web/src/features/auth/**`
**Entregable:** pantalla de login, middleware que protege `(dashboard)`, redirección post-login por rol, logout.
**Aceptación:** sin sesión, `/dashboard` redirige a `/login`; credenciales inválidas muestran el error del backend; E2E de login en verde.

### T-2.4 · Shell del panel y componentes compartidos · FRONTEND · dep: T-2.3, T-1.5
**Archivos:** `apps/web/src/app/(dashboard)/layout.tsx`, `apps/web/src/components/shared/**`
**Entregable:** sidebar filtrado por permisos, topbar con búsqueda global (`cmdk`), breadcrumbs, `PageHeader`, `DataTable` genérico (paginación/orden/filtros server-side en la URL), `StatCard`, `EmptyState`, `ErrorState`, `ConfirmDialog`, `StatusBadge`.
**Aceptación:** **skill `frontend-design` aplicada**; `DataTable` sincroniza estado con la query string; un rol sin permiso no ve la entrada del menú; los 4 estados existen; navegación completa por teclado.

---

## FASE 3 — Socios y asistencia

### T-3.1 · Módulo de socios (API) · BACKEND · dep: T-1.6
**Archivos:** `apps/api/src/modules/members/**`, `packages/contracts/src/members/**`
**Entregable:** CRUD con borrado lógico, documento único, generación de código QR del socio, foto hacia MinIO, ficha médica y contacto de emergencia restringidos por rol, listado con búsqueda y filtros por estado.
**Aceptación:** documento duplicado → `409 MEMBER_DOCUMENT_TAKEN`; `COACH` no recibe los campos médicos; listado paginado con `meta` correcto; auditoría en create/update/delete.

### T-3.2 · Estados de socio y motor de estado · BACKEND · dep: T-3.1
**Archivos:** `apps/api/src/modules/members/domain/**`, tests
**Entregable:** cálculo puro de `ACTIVE | EXPIRING | OVERDUE | FROZEN | INACTIVE` derivado de la membresía vigente y del margen de días configurable.
**Aceptación:** tests unitarios por cada transición y por los bordes (vence hoy, vence mañana, congelado que termina hoy); cero acceso a base de datos en las funciones de dominio.

### T-3.3 · UI de socios · FRONTEND · dep: T-3.1, T-2.4
**Archivos:** `apps/web/src/app/(dashboard)/members/**`, `apps/web/src/features/members/**`
**Entregable:** listado con filtros y acciones en lote, formulario de alta/edición en pasos, ficha de socio con pestañas (datos, membresías, pagos, asistencias, medidas, rutinas), QR imprimible.
**Aceptación:** **skill `frontend-design` aplicada**; validación con el Zod compartido; un error del servidor no borra lo escrito; los 4 estados presentes; E2E de alta de socio en verde.

### T-3.4 · Check-in y asistencia (API) · BACKEND · dep: T-3.2
**Archivos:** `apps/api/src/modules/attendance/**`, `packages/contracts/src/attendance/**`
**Entregable:** `POST /attendance/checkin` por QR, documento o código; valida membresía vigente; registra intentos denegados con motivo; antirrebote de duplicados en ventana configurable; historial paginado.
**Aceptación:** socio `ACTIVE` → `201` con datos del socio; `OVERDUE` → `201` con `allowed:false` y `reason`; segundo check-in dentro de la ventana → `409 ATTENDANCE_DUPLICATE`; todo en una transacción.

### T-3.5 · UI de check-in de recepción · FRONTEND · dep: T-3.4
**Archivos:** `apps/web/src/app/(dashboard)/checkin/**`, `apps/web/src/features/attendance/**`
**Entregable:** pantalla a pantalla completa optimizada para lector/teclado: campo con foco permanente, resultado grande con foto, estado y vencimiento, feedback de color por resultado, cola de los últimos 10 ingresos.
**Aceptación:** **skill `frontend-design` aplicada**; check-in completo en ≤2 acciones; funciona solo con teclado; el resultado es legible a 2 metros; E2E en verde.

---

## FASE 4 — Planes, membresías y pagos

### T-4.1 · Planes y precios (API) · BACKEND · dep: T-1.6
**Archivos:** `apps/api/src/modules/plans/**`, `packages/contracts/src/plans/**`
**Entregable:** CRUD de planes: `DAY_PASS | SESSION_PACK | MONTHLY | QUARTERLY | ANNUAL`, duración, número de sesiones, precio en céntimos, días de congelamiento permitidos, activo/inactivo, historial de precios.
**Aceptación:** cambiar el precio no altera membresías ya vendidas (se guarda el precio en la membresía); plan en uso no se puede borrar → `409 PLAN_IN_USE`.

### T-4.2 · Motor de membresías · BACKEND · dep: T-4.1, T-3.2
**Archivos:** `apps/api/src/modules/memberships/**`, `packages/contracts/src/memberships/**`
**Entregable:** venta, renovación (encadena desde `endDate` si aún vigente), congelamiento/reactivación con extensión exacta de días, cancelación, consulta de vigente y de historial.
**Aceptación:** tests: solapamiento de dos `ACTIVE` → `409 MEMBERSHIP_OVERLAP`; congelar 10 días mueve `endDate` +10; exceder los días de congelamiento del plan → `409 FREEZE_LIMIT_EXCEEDED`; renovar vigente no pierde días.

### T-4.3 · Pagos y comprobantes (API) · BACKEND · dep: T-4.2
**Archivos:** `apps/api/src/modules/payments/**`, `packages/contracts/src/payments/**`
**Entregable:** registro de pago (`CASH | TRANSFER | YAPE | PLIN | CARD | OTHER`) con número de operación y comprobante adjunto en MinIO, pagos parciales con saldo pendiente, reverso con asiento `REVERSAL`, numeración de recibo secuencial sin huecos, caja diaria por usuario.
**Aceptación:** pago inmutable: `PATCH` a un pago → `405`; el reverso crea asiento y recalcula el saldo; recibos sin duplicados bajo 50 inserciones concurrentes; `amountCents` entero validado.

### T-4.4 · Recibo en PDF · BACKEND · dep: T-4.3
**Archivos:** `apps/api/src/modules/payments/receipt/**`, `apps/api/src/infra/pdf/**`
**Entregable:** render HTML/Tailwind → PDF con Puppeteer, guardado en MinIO, endpoint de descarga; job en BullMQ para no bloquear la petición.
**Aceptación:** `GET /payments/:id/receipt` devuelve el PDF con socio, plan, monto, método, número de operación y número de recibo; el PDF se genera una sola vez y se cachea.

### T-4.5 · Alertas de vencimiento y mora (jobs) · BACKEND · dep: T-4.2
**Archivos:** `apps/api/src/modules/memberships/jobs/**`, `apps/api/src/infra/queue/**`, `apps/api/src/infra/mailer/**`
**Entregable:** job diario que marca `EXPIRING` (N días antes) y `OVERDUE` (pasado el vencimiento), genera notificaciones y envía email vía Mailpit en desarrollo.
**Aceptación:** job idempotente (dos ejecuciones no duplican nada); test con fechas congeladas cubre los bordes; el email aparece en Mailpit.

### T-4.6 · UI de planes, membresías y pagos · FRONTEND · dep: T-4.3, T-2.4
**Archivos:** `apps/web/src/app/(dashboard)/{plans,memberships,payments}/**`, `apps/web/src/features/{plans,memberships,payments}/**`
**Entregable:** catálogo de planes, flujo "vender plan" (socio → plan → fechas → método de pago → confirmación), registro de pago con subida de comprobante, listado de pagos con filtros por fecha/método/usuario, cierre de caja diario, descarga de recibo, acciones de congelar/reactivar/renovar.
**Aceptación:** **skill `frontend-design` aplicada**; el flujo de venta se completa en una pantalla sin recargas; montos con cifras tabulares; errores de dominio mostrados con su mensaje en español; E2E venta+pago en verde.

---

## FASE 5 — Staff, clases y entrenamiento

### T-5.1 · Staff y entrenadores (API) · BACKEND · dep: T-1.5
**Archivos:** `apps/api/src/modules/{users,trainers}/**`, `packages/contracts/src/staff/**`
**Entregable:** gestión de usuarios de staff, asignación de rol, especialidades y disponibilidad horaria del coach, activación/desactivación.
**Aceptación:** solo `ADMIN` crea staff → `403` para los demás; cambio de rol auditado; desactivar un coach con clases futuras avisa con `409 COACH_HAS_FUTURE_CLASSES`.

### T-5.2 · Clases, horarios y reservas (API) · BACKEND · dep: T-5.1, T-4.2
**Archivos:** `apps/api/src/modules/classes/**`, `packages/contracts/src/classes/**`
**Entregable:** definición de clase, sesiones recurrentes generadas por regla semanal, aforo, reserva y cancelación con ventana configurable, lista de espera con promoción automática, marcado de asistencia a clase.
**Aceptación:** reserva sobre aforo lleno → `409 CLASS_FULL` validado con bloqueo de fila (test concurrente de 20 reservas sobre 10 plazas deja exactamente 10); cancelar fuera de ventana → `409 CANCELLATION_WINDOW_CLOSED`; cancelar promueve al primero de la lista de espera; socio sin membresía vigente no reserva.

### T-5.3 · Rutinas y progreso corporal (API) · BACKEND · dep: T-3.1, T-5.1
**Archivos:** `apps/api/src/modules/{routines,measurements,exercises}/**`, `packages/contracts/src/training/**`
**Entregable:** catálogo de ejercicios, plantillas de rutina, asignación de rutina a socio por coach, registro de series/repeticiones/carga, medidas corporales con histórico y cálculo de deltas e IMC.
**Aceptación:** un `COACH` solo ve y edita rutinas de los socios que tiene asignados → `403` en el resto; serie de medidas devuelve delta contra la medición anterior; IMC calculado en dominio puro con test.

### T-5.4 · UI de clases y calendario · FRONTEND · dep: T-5.2, T-2.4
**Archivos:** `apps/web/src/app/(dashboard)/classes/**`, `apps/web/src/features/classes/**`
**Entregable:** calendario semanal propio (sin librería de pago) con sesiones, ocupación visible por sesión, panel de reservas, marcado de asistencia, vista de coach con sus propias clases.
**Aceptación:** **skill `frontend-design` aplicada**; el calendario es usable en tablet; la ocupación se entiende sin leer números; E2E de reserva en verde.

### T-5.5 · UI de staff, rutinas y progreso · FRONTEND · dep: T-5.3, T-2.4
**Archivos:** `apps/web/src/app/(dashboard)/{staff,routines}/**`, `apps/web/src/features/training/**`
**Entregable:** gestión de staff, constructor de rutinas por arrastre, asignación a socio, gráficas de progreso de medidas y de cargas.
**Aceptación:** **skill `frontend-design` aplicada**; el constructor funciona con teclado además de arrastre; las gráficas tienen eje y leyenda legibles en modo oscuro.

---

## FASE 6 — Inventario y tienda (módulo opcional)

### T-6.1 · Inventario (API) · BACKEND · dep: T-1.5
**Archivos:** `apps/api/src/modules/inventory/**`, `packages/contracts/src/inventory/**`
**Entregable:** productos con SKU, categorías, costo y precio, stock por movimientos (`IN | OUT | ADJUST | SALE`), stock mínimo con alerta, proveedores.
**Aceptación:** el stock siempre es la suma de movimientos; stock negativo imposible (check constraint, test lo demuestra); ajuste exige motivo y queda auditado.

### T-6.2 · Venta rápida en recepción (API) · BACKEND · dep: T-6.1, T-4.3
**Archivos:** `apps/api/src/modules/sales/**`, `packages/contracts/src/sales/**`
**Entregable:** venta con varias líneas, descuento, pago reutilizando el módulo de pagos, descuento de stock y comprobante, todo en una transacción.
**Aceptación:** venta sin stock suficiente → `409 INSUFFICIENT_STOCK` y nada se persiste; la venta aparece en la caja diaria; reverso de venta repone el stock.

### T-6.3 · UI de inventario y POS · FRONTEND · dep: T-6.2, T-2.4
**Archivos:** `apps/web/src/app/(dashboard)/{inventory,pos}/**`, `apps/web/src/features/{inventory,sales}/**`
**Entregable:** gestión de productos, movimientos, alertas de stock mínimo y punto de venta rápido con búsqueda por SKU/nombre y cobro en una pantalla.
**Aceptación:** **skill `frontend-design` aplicada**; una venta de 3 líneas se cierra en menos de 20 segundos solo con teclado.

---

## FASE 7 — Dashboard y reportes

### T-7.1 · Métricas agregadas (API) · BACKEND · dep: T-4.3, T-3.4
**Archivos:** `apps/api/src/modules/reports/metrics/**`, `packages/contracts/src/reports/**`
**Entregable:** socios activos, altas y bajas del periodo, ingresos por periodo y por método, renovaciones próximas, tasa de retención y de churn, horas pico de asistencia, ticket promedio. Consultas SQL agregadas con índices, caché en Redis con TTL corto.
**Aceptación:** las cifras cuadran contra el seed (test de aserción sobre datos conocidos); cada endpoint responde en < 300 ms con 40 socios y 400 asistencias; sin N+1.

### T-7.2 · Exportaciones CSV/XLSX/PDF · BACKEND · dep: T-7.1
**Archivos:** `apps/api/src/modules/reports/export/**`, `apps/api/src/infra/{pdf,storage}/**`
**Entregable:** exportación por reporte en CSV, XLSX (ExcelJS con cabecera, formato de moneda y congelación de fila) y PDF; exportaciones grandes vía job de BullMQ con descarga diferida desde MinIO.
**Aceptación:** XLSX abre sin advertencias y las columnas de dinero son numéricas; la exportación respeta los filtros aplicados; los campos sensibles no aparecen; un export de 10k filas no bloquea la API.

### T-7.3 · Dashboard (UI) · FRONTEND · dep: T-7.1, T-2.4
**Archivos:** `apps/web/src/app/(dashboard)/page.tsx`, `apps/web/src/features/dashboard/**`
**Entregable:** KPIs con comparación contra el periodo anterior, ingresos por periodo, embudo de renovaciones, mapa de horas pico, lista accionable de vencimientos próximos y morosos.
**Aceptación:** **skills `frontend-design` y `dataviz` aplicadas**; cada KPI enlaza a su listado filtrado; las gráficas son legibles en claro y oscuro; carga inicial con skeletons, no con spinner.

### T-7.4 · Centro de reportes (UI) · FRONTEND · dep: T-7.2, T-7.3
**Archivos:** `apps/web/src/app/(dashboard)/reports/**`, `apps/web/src/features/reports/**`
**Entregable:** selector de reporte, rango de fechas, filtros, previsualización en tabla y botones de exportación con estado del job.
**Aceptación:** **skill `frontend-design` aplicada**; el rango de fechas es persistente en la URL; el estado del export se refleja sin recargar.

---

## FASE 8 — Endurecimiento y entrega

### T-8.1 · Auditoría y bitácora (UI + consulta) · BACKEND+FRONTEND · dep: T-1.3, T-2.4
**Archivos:** `apps/api/src/modules/audit/**`, `apps/web/src/app/(dashboard)/audit/**`
**Entregable:** consulta de `audit_logs` filtrable por actor, entidad, acción y fecha, con diff de valores antes/después. Solo `ADMIN`.
**Aceptación:** otro rol → `403`; el diff se ve legible; el listado está paginado e indexado.

### T-8.2 · Suite E2E de flujos críticos · QA · dep: T-7.4
**Archivos:** `apps/web/e2e/**`, `playwright.config.ts`
**Entregable:** E2E de login, alta de socio, venta de plan con pago, check-in, reserva de clase, venta en POS y exportación de reporte, corriendo contra el stack de Docker.
**Aceptación:** `pnpm test:e2e` en verde desde cero (`db:reset && db:seed`); la suite corre en CI.

### T-8.3 · Auditoría de seguridad y rendimiento · QA · dep: T-8.2
**Archivos:** `docs/SECURITY-REVIEW.md`, correcciones asignadas a los dueños
**Entregable:** revisión de autorización endpoint por endpoint, validación de entrada, exposición de datos sensibles, cabeceras, rate limiting, y detección de N+1 y de consultas sin índice.
**Aceptación:** cero hallazgos de severidad alta abiertos; cada hallazgo medio con ticket o justificación escrita.

### T-8.4 · Respaldos y restauración · DEVOPS · dep: T-0.4
**Archivos:** `docker/backup/**`, `apps/api/src/infra/queue/jobs/backup.job.ts`, `docs/RUNBOOK.md`
**Entregable:** `pg_dump` programado hacia MinIO con retención, script de restauración y runbook.
**Aceptación:** restauración probada sobre una base vacía recupera los datos del seed; el runbook se sigue sin conocimiento previo.

### T-8.5 · Documentación final y despliegue · DOCS+DEVOPS · dep: T-8.4
**Archivos:** `README.md`, `docs/ARCHITECTURE.md`, `docs/DEPLOY.md`, `docs/adr/**`
**Entregable:** README con arranque en 5 comandos, diagrama de arquitectura, guía de despliegue en VPS con Caddy y HTTPS, ADR de las decisiones clave.
**Aceptación:** una máquina limpia con Docker levanta el sistema siguiendo solo el README.

---

## Resumen de dependencias

```
FASE 0 ──> FASE 1 ──> FASE 3 ──> FASE 4 ──> FASE 7 ──> FASE 8
       └─> FASE 2 ──┘        └─> FASE 5
                             └─> FASE 6 (opcional)
```

Camino crítico: `T-0.1 → T-0.3 → T-1.1 → T-1.2 → T-1.4 → T-1.5 → T-1.6 → T-3.1 → T-4.1 → T-4.2 → T-4.3 → T-7.1 → T-7.3`.

Las fases 5 y 6 son paralelizables tras la fase 4 (dominios y archivos disjuntos).
