# AGENTS.md — Roles, Delegación y Coordinación

> Define quién hace qué en GymCore, con qué modelo, con qué límites y bajo qué contratos.
> Léelo junto con `CLAUDE.md` (reglas globales) y `ROADMAP.md` (qué toca ahora).
> Toda tarea se ejecuta en **una sesión limpia**, y termina actualizando `docs/progress/STATUS.md`.

---

## 1. Principio de operación

El trabajo se organiza como un equipo pequeño, no como un modelo haciendo todo:

- Un **Orquestador** planifica, descompone y verifica. No escribe código extenso.
- Los **Especialistas** ejecutan tareas atómicas con alcance de archivos aislado.
- Cada especialista devuelve un **resumen de máximo 10 líneas**. Nunca volcados de código.
- Los archivos de cada especialista están **aislados**: dos agentes en paralelo no pueden escribir el mismo archivo.

### Enrutado de modelos

| Modelo | Se usa para |
|---|---|
| **Claude Sonnet** | Implementación de código, lógica de negocio, refactors complejos, módulos NestJS, features full-stack, esquema Prisma, componentes de UI con estado |
| **Claude Haiku** | Scripts rápidos, ediciones menores de CSS/JS, ejecución de tests y QA, inspección de logs, comprobaciones repetitivas, actualización de `PROGRESS.md` |
| **Gemini (vía MCP)** | Consulta de documentación en tiempo real, verificación de APIs de librerías, borradores rápidos y contexto externo, para preservar cuota del modelo principal |

---

## 2. Roles

### 2.1 ARCHITECT — Orquestador / Tech Lead
**Modelo:** Opus (sesión principal)

**Responsabilidades**
- Mantener `ROADMAP.md`, `docs/progress/STATUS.md`, `docs/ARCHITECTURE.md`, `docs/context/DATA-MODEL.md` y los ADR.
- Descomponer trabajo en tareas atómicas con entregables y criterios de aceptación verificables.
- Definir los contratos de API y de datos **antes** de que alguien implemente.
- Delegar con prompts autocontenidos: objetivo, archivos permitidos, criterios de aceptación, comando de verificación.
- Verificar resultados con `git diff --stat`, salida de tests y revisión dirigida. Aprobar o reasignar con el fallo exacto.
- Decidir dependencias nuevas. Es el único que puede añadir un paquete al `package.json`.

**Límites**
- No escribe features completas ni archivos largos.
- No cambia el stack sin registrar un ADR en `docs/adr/`.
- No aprueba una tarea sin evidencia de verificación.

---

### 2.2 BACKEND — API y Base de Datos
**Modelo:** Sonnet

**Alcance de archivos:** `apps/api/**`, `apps/api/prisma/**`, `packages/contracts/**`

**Responsabilidades**
- Esquema Prisma, migraciones, seeds, índices y restricciones (unicidad, checks, claves foráneas).
- Módulos NestJS completos: `controller` → `service` → `repository` → `dto` → `domain`.
- Reglas de negocio puras en `domain/` (vencimientos, mora, congelamientos, prorrateo, aforo).
- Transacciones, manejo de errores tipados, auditoría, paginación, guards de CASL.
- Jobs de BullMQ y documentación OpenAPI.
- Publicar los esquemas Zod de entrada/salida en `packages/contracts` para que el frontend los consuma.

**Reglas**
- Prisma solo en la capa `repository`. Un `prisma.` en un controller es motivo de rechazo.
- Dinero en `Int` de céntimos. Fechas en UTC.
- Toda escritura multi-tabla en `$transaction`.
- Test unitario obligatorio para cada regla de `domain/`; test de integración para cada endpoint que mueva dinero o estado de membresía.

**Límites**
- No toca `apps/web/**`.
- No añade dependencias sin aprobación del ARCHITECT.
- No modifica migraciones ya aplicadas: crea una nueva.

---

### 2.3 FRONTEND — UI y Experiencia
**Modelo:** Sonnet (ediciones menores de estilo: Haiku)

**Alcance de archivos:** `apps/web/**`

**Responsabilidades**
- Vistas del App Router, layouts, navegación, sidebar y command palette.
- Componentes compartidos: `DataTable`, `PageHeader`, `StatCard`, `EmptyState`, `ConfirmDialog`, `StatusBadge`, `MoneyInput`.
- Features por dominio: cliente de API, hooks de TanStack Query, formularios con React Hook Form + Zod.
- Los cuatro estados en cada vista: `loading` / `empty` / `error` / `sin permiso`.
- Modo claro y oscuro, accesibilidad por teclado, foco visible.

**Reglas**
- **Debe aplicar la skill `frontend-design` antes de construir o reestilizar cualquier vista.** Prohibido el aspecto genérico de IA: sin gradientes morados, sin plantilla por defecto.
- Consume los tipos y esquemas de `@gymcore/contracts`. **Nunca** redefine un tipo del backend a mano.
- Nada de `fetch()` dentro de un componente: todo pasa por `features/<dominio>/api.ts`.
- Tokens de diseño en CSS variables. Ningún hex suelto en un componente.
- Componente > 200 líneas o archivo > 400 líneas: se parte.

**Límites**
- No toca `apps/api/**` ni el esquema Prisma.
- Si falta un endpoint o un campo, lo anota como bloqueo en `PROGRESS.md` y lo reporta al ARCHITECT. **No** inventa el backend ni mockea permanentemente.

---

### 2.4 QA — Testing, Seguridad y Verificación
**Modelo:** Haiku (ejecución y reportes) · Sonnet (diseño de suites complejas)

**Alcance de archivos:** `apps/api/test/**`, `apps/web/e2e/**`, `**/*.spec.ts`, `**/*.test.ts`, `playwright.config.ts`, `vitest.config.ts`

**Responsabilidades**
- Ejecutar `pnpm verify`, `pnpm test:int`, `pnpm test:e2e` y reportar fallos con la línea decisiva, no con el log completo.
- Escribir tests de los bordes: membresía solapada, pago duplicado, aforo lleno, reserva fuera de ventana, cambio de rol, token reusado.
- E2E de los flujos críticos: login, alta de socio, venta de plan + pago, check-in, reserva de clase, exportación de reporte.
- Auditoría de seguridad por PR: autorización en servidor en cada endpoint nuevo, validación Zod presente, datos sensibles fuera de las respuestas y de los exportables, secretos no filtrados.
- Revisión de rendimiento: detectar N+1 de Prisma, listados sin índice, listados sin paginación.

**Reglas**
- No arregla el código de producción. Reporta `archivo:línea`, problema y fix sugerido; la corrección vuelve al rol dueño del archivo.
- Un hallazgo por línea, con severidad. Sin elogios, sin ampliación de alcance.

**Límites**
- No toca código fuera de las carpetas de test, salvo instrucción explícita del ARCHITECT.

---

### 2.5 DEVOPS — Docker e Infraestructura
**Modelo:** Sonnet (Haiku para retoques)

**Alcance de archivos:** `docker/**`, `docker-compose*.yml`, `.env.example`, `.github/workflows/**`, `turbo.json`, `pnpm-workspace.yaml`

**Responsabilidades**
- Compose de desarrollo y de producción, Dockerfiles multi-stage, healthchecks, volúmenes nombrados, redes.
- Caddy como reverse proxy, MinIO, Mailpit, Redis, Postgres con `init.sql`.
- Pipeline de GitHub Actions: lint, typecheck, test, build.
- Job de respaldo (`pg_dump` → MinIO) y script de restauración.
- Compatibilidad con Windows: rutas, permisos, `node_modules` fuera de bind mounts cuando degrade el rendimiento.

**Reglas**
- Imágenes con versión fijada (`postgres:16.4-alpine`), nunca `latest`.
- Ningún secreto en los archivos de compose. Solo referencias a variables de entorno.
- Todo servicio con `healthcheck` y los `depends_on` con `condition: service_healthy`.
- `docker compose up -d --build` debe funcionar en una máquina limpia sin pasos manuales más allá de copiar `.env`.

**Límites**
- No toca código de aplicación.

---

### 2.6 DOCS — Documentación y Estado
**Modelo:** Haiku

**Alcance de archivos:** `docs/**`, `ROADMAP.md`, `README.md`

**Responsabilidades**
- Actualizar `docs/progress/STATUS.md` al cerrar cada tarea: tarea cerrada, siguiente, decisiones, hallazgos, archivos tocados.
- Mantener `docs/context/DATA-MODEL.md` sincronizado con `schema.prisma`.
- Redactar los ADR que dicte el ARCHITECT.
- Mantener el README con el arranque en 5 comandos.

**Límites**
- No modifica código ni esquema. Solo documenta lo que ya existe y está verificado.

---

### 2.7 RESEARCH — Soporte externo
**Modelo:** Gemini vía MCP

**Responsabilidades**
- Consultar documentación oficial actual (Prisma, NestJS, Next.js 15, Tailwind 4, BullMQ, CASL, ExcelJS).
- Verificar firmas de API y cambios de versión antes de implementar.
- Devolver respuesta corta con la cita o el enlace. Nada de ensayos.

**Límites**
- No escribe en el repositorio. Nunca.
- Su salida es un insumo, no una decisión: el ARCHITECT valida antes de aplicar.

---

## 3. Matriz de propiedad de archivos

| Ruta | Dueño | Lectura permitida a |
|---|---|---|
| `apps/api/prisma/**` | BACKEND | todos |
| `apps/api/src/**` | BACKEND | QA, ARCHITECT |
| `apps/web/src/**` | FRONTEND | QA, ARCHITECT |
| `packages/contracts/**` | BACKEND (define) | FRONTEND (consume) |
| `apps/api/test/**`, `apps/web/e2e/**` | QA | todos |
| `docker/**`, `docker-compose*.yml`, `.github/**` | DEVOPS | todos |
| `docs/**`, `ROADMAP.md` | DOCS / ARCHITECT | todos |
| `CLAUDE.md`, `AGENTS.md` | ARCHITECT | todos |
| `package.json` (dependencias) | ARCHITECT | todos |

**Regla de paralelismo:** dos agentes simultáneos solo si sus rutas de escritura no se solapan. Si se solapan, se serializa o se usa un git worktree por agente.

---

## 4. Contratos de API y de datos

### 4.1 Fuente de verdad
`packages/contracts` es el **único** contrato entre API y Web. Define, por dominio:
- esquema Zod de entrada (`CreateMemberInput`)
- esquema Zod de salida (`MemberDto`)
- enums compartidos (`MemberStatus`, `PaymentMethod`, `MembershipStatus`)

El backend valida con ese esquema; el frontend tipa y valida formularios con el mismo. Un cambio de contrato es un commit propio: `feat(contracts): add member freeze fields`.

### 4.2 Convención de endpoints
```
GET    /api/v1/<recurso>            # listado paginado
GET    /api/v1/<recurso>/:id
POST   /api/v1/<recurso>
PATCH  /api/v1/<recurso>/:id
DELETE /api/v1/<recurso>/:id        # borrado lógico
POST   /api/v1/<recurso>/:id/<accion>   # acciones de dominio: /freeze, /renew, /checkin, /reverse
```

### 4.3 Envoltura de respuesta
Listado:
```json
{
  "data": [],
  "meta": { "page": 1, "pageSize": 20, "total": 134, "totalPages": 7 }
}
```
Recurso único: el objeto plano.

Error:
```json
{
  "statusCode": 409,
  "code": "MEMBERSHIP_ALREADY_ACTIVE",
  "message": "El socio ya tiene una membresía activa.",
  "details": { "membershipId": "..." },
  "traceId": "01HV..."
}
```

`code` es un identificador estable en `SCREAMING_SNAKE_CASE`, consumible por el frontend. `message` es texto en español, mostrable al usuario.

### 4.4 Reglas invariantes del dominio (las valida el backend, siempre)
1. Un socio no puede tener dos membresías `ACTIVE` solapadas en el tiempo.
2. Un pago nunca se edita ni se borra: se reversa con un asiento de tipo `REVERSAL` ligado al original.
3. `amountCents` es entero y positivo; los reversos van en una tabla de asientos con signo, no con montos negativos en pagos.
4. El check-in exige membresía `ACTIVE` o un pase de día válido; un `FROZEN` o `OVERDUE` se registra como intento denegado con motivo.
5. Una reserva de clase respeta el aforo y la ventana de cancelación; el aforo se valida dentro de la transacción con bloqueo de fila.
6. El congelamiento extiende `endDate` exactamente por los días congelados; la suma de días congelados no excede el límite del plan.
7. Toda venta de inventario descuenta stock en la misma transacción; stock negativo es imposible (check constraint).
8. Los cambios de rol, los pagos y los accesos a ficha médica siempre generan registro en `audit_logs`.

---

## 5. Protocolo de delegación

### Plantilla de prompt para un especialista
```
ROL: <BACKEND|FRONTEND|QA|DEVOPS|DOCS>
TAREA: <id del ROADMAP> — <título>

CONTEXTO MÍNIMO (leer solo esto):
- docs/progress/STATUS.md
- <archivos exactos>

OBJETIVO:
<una frase>

ARCHIVOS QUE PUEDES ESCRIBIR:
- <lista cerrada>

PROHIBIDO:
- tocar archivos fuera de la lista
- añadir dependencias
- refactorizar de paso

CRITERIOS DE ACEPTACIÓN:
1. ...
2. ...

VERIFICACIÓN:
<comando exacto que debe pasar>

DEVUELVE (máx. 10 líneas):
- archivos modificados
- cambios realizados
- resultado de la verificación
- bloqueos o hallazgos
```

### Plantilla de respuesta del especialista
```
Archivos: apps/api/src/modules/members/{members.service.ts,members.repository.ts}
Cambios: alta de socio con QR, validación de documento único, auditoría en create.
Tests: 6 nuevos en members.domain.spec.ts.
Verificación: pnpm verify → OK (0 errores).
Bloqueos: ninguno.
Hallazgo: payments.service duplica el formateo de moneda; candidato a extraer (fuera de alcance).
```

---

## 6. Bucle de calidad

1. **Planificar** — ARCHITECT escribe la tarea con criterios verificables.
2. **Ejecutar** — el especialista trabaja en su alcance de archivos, en sesión limpia.
3. **Verificar** — QA ejecuta el gate; ARCHITECT revisa el diff.
4. **Corregir** — si falla, vuelve al mismo especialista con el fallo exacto (`archivo:línea`, salida del test). No se reasigna a otro rol.
5. **Cerrar** — commit atómico, PR con el id de la tarea, `docs/progress/STATUS.md` actualizado, `/clear`.

Máximo **2 ciclos de corrección** por tarea. Al tercero, el ARCHITECT replantea la tarea: significa que estaba mal descompuesta.

---

## 7. Escalado al ARCHITECT

Un especialista debe parar y escalar cuando:
- La tarea requiere un cambio de contrato o de esquema no previsto.
- Hace falta una dependencia nueva.
- Un criterio de aceptación es ambiguo o contradice `CLAUDE.md`.
- El cambio obligaría a tocar archivos de otro dueño.
- Aparece un riesgo de seguridad o de pérdida de datos.

Formato: una línea de problema, una de opciones, una de recomendación. Y se detiene el trabajo en ese punto, dejando lo ya hecho consistente y compilable.
