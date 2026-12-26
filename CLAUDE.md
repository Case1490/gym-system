# CLAUDE.md — Reglas Globales del Proyecto

> **GymCore** — Sistema de Gestión Integral para Gimnasios.
> Monorepo TypeScript, 100% Docker, stack open-source sin coste de licencias.
> Este archivo es la fuente de verdad para cualquier agente o persona que trabaje en el repo.

---

## 1. Identidad del proyecto

| Clave | Valor |
|---|---|
| Nombre | GymCore |
| Tipo | Proyecto personal de portafolio con calidad de producción |
| Objetivo | Gestión de socios, membresías, pagos, clases, staff, inventario y reportes |
| Restricción dura | **0 coste en licencias o servicios de pago**. Solo software libre / self-hosted |
| Entorno de desarrollo | Windows 11 + Docker Desktop + Portainer + pnpm + Git |
| Idioma de código | Inglés (identificadores, commits, comentarios, nombres de tabla) |
| Idioma de UI y documentación de producto | Español (es-PE) |
| Zona horaria y moneda por defecto | `America/Lima`, `PEN` |

---

## 2. Stack tecnológico (fijo — no cambiar sin ADR)

### Backend
- **NestJS 11** (TypeScript, arquitectura modular por dominio)
- **PostgreSQL 16** (base de datos relacional principal)
- **Prisma 6** (ORM + migraciones versionadas)
- **Redis 7** (caché, rate limiting, sesiones de refresh token)
- **BullMQ** (colas: recordatorios de vencimiento, generación de reportes, emails)
- **Zod** + `nestjs-zod` (validación de entrada y generación de tipos compartidos)
- **Passport JWT** con access token corto + refresh token rotativo en cookie `httpOnly`
- **CASL** (autorización basada en habilidades/roles)
- **Pino** (logging estructurado JSON)
- **OpenAPI/Swagger** autogenerado desde los DTO

### Frontend
- **Next.js 15** (App Router, Server Components, Server Actions solo para mutaciones triviales)
- **React 19** + **TypeScript strict**
- **Tailwind CSS 4** + **shadcn/ui** (Radix primitives) — base, nunca el look por defecto
- **TanStack Query 5** (estado de servidor) + **TanStack Table 8** (grillas, paginación server-side)
- **React Hook Form** + resolver Zod (esquemas compartidos con el backend)
- **Recharts** (gráficas del dashboard)
- **next-themes** (modo claro/oscuro)
- **Sonner** (toasts), **cmdk** (command palette)

### Reportes y exportables
- **ExcelJS** — XLSX
- **@fast-csv/format** — CSV
- **Puppeteer** + plantilla HTML/Tailwind — PDF de recibos, contratos y reportes
- **bwip-js** / **qrcode** — generación de QR de socio y códigos de barras

### Infraestructura
- **Docker + Docker Compose** (dev y prod, mismos Dockerfiles multi-stage)
- **MinIO** (S3 compatible, self-hosted: fotos de socio, PDFs generados, respaldos)
- **Caddy** (reverse proxy con HTTPS automático en despliegue)
- **Mailpit** (captura de emails en desarrollo, sin servicios externos)
- **Turborepo** + **pnpm workspaces** (monorepo, caché de tareas)

### Calidad
- **Vitest** (unit), **Supertest** (integración HTTP), **Testcontainers** o servicio Postgres efímero (integración DB)
- **Playwright** (E2E de los flujos críticos)
- **ESLint 9** (flat config) + **Prettier** + **TypeScript strict** + `noUncheckedIndexedAccess`
- **Husky** + **lint-staged** + **commitlint** (Conventional Commits)
- **GitHub Actions** (lint, typecheck, test, build — tier gratuito)

### Prohibido
- Servicios SaaS de pago, pasarelas con mensualidad, Auth0/Clerk, Vercel Pro, bases de datos gestionadas.
- Librerías con licencia comercial (AG Grid Enterprise, Highcharts, FullCalendar Premium).
- Mongo/NoSQL como almacén principal. El dominio es relacional y transaccional.

---

## 3. Estructura del repositorio

```
gym-sistem/
├─ apps/
│  ├─ api/                        # NestJS
│  │  ├─ prisma/
│  │  │  ├─ schema.prisma
│  │  │  ├─ migrations/
│  │  │  └─ seed.ts
│  │  └─ src/
│  │     ├─ main.ts
│  │     ├─ app.module.ts
│  │     ├─ common/               # filtros, interceptores, guards, decoradores, paginación
│  │     ├─ infra/                # prisma, redis, storage(MinIO), mailer, queue
│  │     └─ modules/
│  │        ├─ auth/
│  │        ├─ users/
│  │        ├─ members/
│  │        ├─ plans/
│  │        ├─ memberships/
│  │        ├─ payments/
│  │        ├─ attendance/
│  │        ├─ classes/
│  │        ├─ trainers/
│  │        ├─ routines/
│  │        ├─ measurements/
│  │        ├─ inventory/
│  │        ├─ sales/
│  │        ├─ reports/
│  │        └─ audit/
│  └─ web/                        # Next.js
│     └─ src/
│        ├─ app/
│        │  ├─ (auth)/login/
│        │  └─ (dashboard)/        # layout con sidebar; una carpeta por módulo
│        ├─ components/
│        │  ├─ ui/                 # shadcn generado
│        │  └─ shared/             # DataTable, PageHeader, StatCard, EmptyState, ConfirmDialog
│        ├─ features/              # un folder por dominio: hooks + api client + formularios
│        ├─ lib/                   # fetcher, formatters, query-client, utils
│        └─ styles/
├─ packages/
│  ├─ contracts/                  # esquemas Zod + tipos compartidos API ⇄ Web
│  ├─ config-eslint/
│  └─ config-ts/
├─ docker/
│  ├─ api.Dockerfile
│  ├─ web.Dockerfile
│  ├─ Caddyfile
│  └─ postgres/init.sql
├─ docs/
│  ├─ context/                    # qué construir — no cambia por avance de sprint
│  │  ├─ REQUIREMENTS.md          # requerimiento tipo "brief de cliente"
│  │  └─ DATA-MODEL.md
│  ├─ progress/                   # cómo vamos — ESTADO VIVO, leer siempre primero
│  │  ├─ STATUS.md                # tablero, decisiones, hallazgos, bloqueos
│  │  ├─ TEMPLATES.md             # prompts reutilizables por rol
│  │  └─ phase-0-foundations.md … phase-8-hardening-delivery.md
│  ├─ ARCHITECTURE.md
│  └─ adr/0001-....md
├─ docker-compose.yml             # desarrollo
├─ docker-compose.prod.yml        # despliegue
├─ .env.example
├─ turbo.json
├─ pnpm-workspace.yaml
├─ ROADMAP.md
├─ AGENTS.md
└─ CLAUDE.md
```

**Regla de oro:** una carpeta por dominio, en API y en Web. Nada de carpetas `utils/` gigantes ni `helpers.ts` de 800 líneas.

---

## 4. Arquitectura y capas

Reglas específicas de capas API (controller/service/repository/domain) → `apps/api/CLAUDE.md`.
Reglas específicas de capas Web (Server/Client Components, features/, formularios) → `apps/web/CLAUDE.md`.
Se cargan solo al trabajar dentro de esa carpeta.

---

## 5. Convenciones de código

- **Archivos y carpetas:** `kebab-case`. Componentes React: `PascalCase` como nombre exportado en archivo `kebab-case.tsx`.
- **Tipos/Interfaces/Clases:** `PascalCase`. Variables y funciones: `camelCase`. Constantes de módulo: `SCREAMING_SNAKE_CASE`.
- **Tablas en DB:** `snake_case` plural (`members`, `membership_payments`). Modelos Prisma en `PascalCase` singular con `@@map`.
- **Enums en DB:** enums nativos de Postgres vía Prisma `enum`.
- **Sin `any`.** Usar `unknown` + narrowing. `as` solo con comentario que justifique.
- **Sin exportaciones por defecto** en el API; en Next.js solo donde el framework lo exige (`page.tsx`, `layout.tsx`).
- **Barrel files** (`index.ts`) solo en `packages/*`, nunca dentro de `apps/*` (rompen el tree-shaking y crean ciclos).
- Comentarios: explican **por qué**, no **qué**. Si el comentario describe el código, borra el comentario y renombra.
- Idioma de los identificadores: **inglés**. Los textos visibles al usuario: **español**, centralizados en `lib/i18n` o constantes, nunca hardcodeados en JSX disperso si se repiten.

---

## 6. Comandos

Todo se ejecuta con **pnpm** y los servicios viven en **Docker**.

### Levantar el entorno
```bash
cp .env.example .env            # editar secretos locales
docker compose up -d --build    # postgres, redis, minio, mailpit, api, web, caddy
docker compose logs -f api
docker compose down             # -v para borrar volúmenes (destruye datos locales)
```

### Desarrollo
```bash
pnpm install
pnpm dev                        # turbo: api + web en watch
pnpm --filter @gymcore/api dev
pnpm --filter @gymcore/web dev
```

### Base de datos
```bash
pnpm db:migrate                 # prisma migrate dev --name <nombre>
pnpm db:deploy                  # prisma migrate deploy (prod/CI)
pnpm db:generate                # prisma generate
pnpm db:seed                    # datos demo: roles, planes, socios de prueba
pnpm db:studio                  # prisma studio
pnpm db:reset                   # ¡destructivo! solo local
```

### Calidad
```bash
pnpm lint                       # eslint
pnpm format                     # prettier --write
pnpm typecheck                  # tsc --noEmit en todos los paquetes
pnpm test                       # vitest unit
pnpm test:int                   # integración contra Postgres efímero
pnpm test:e2e                   # playwright
pnpm verify                     # lint + typecheck + test  ← gate obligatorio antes de PR
```

### Build / despliegue
```bash
pnpm build
docker compose -f docker-compose.prod.yml up -d --build
```

---

## 7. Flujo de trabajo con Git

- **Ramas:** `main` (estable, siempre verde) ← PR desde `feat/<area>-<slug>`, `fix/<slug>`, `chore/<slug>`, `docs/<slug>`, `refactor/<slug>`.
- **Nunca** commitear directo a `main`.
- **Commits atómicos** y en Conventional Commits, en inglés:
  ```
  feat(members): add freeze/unfreeze membership flow
  fix(payments): round proration to cents instead of floats
  chore(docker): pin postgres to 16.4-alpine
  ```
  Un commit = un cambio con sentido propio. Si el mensaje necesita "y", son dos commits.
- **Un PR = una tarea del `ROADMAP.md`.** El título del PR arranca con el id de la tarea: `T-3.2 feat(memberships): renewal engine`.
- Cuerpo del PR: qué, por qué, cómo probarlo, criterios de aceptación marcados, capturas si toca UI.
- `pnpm verify` debe pasar **antes** de abrir el PR. Migraciones incluidas en el mismo PR que el código que las usa.
- No commitear: `.env`, `node_modules`, `dist`, `.next`, volúmenes de Docker, dumps de DB, `*.pdf` generados.
- Al cerrar una tarea: actualizar `docs/progress/STATUS.md` **en el mismo PR**.

---

## 8. Disciplina de contexto (anti-arrastre de tokens)

Esta sección es obligatoria para cualquier agente.

1. **Una sesión = una tarea** del `ROADMAP.md`. Al terminar, `/clear`.
2. **Orden de lectura al iniciar sesión** (y nada más):
   1. `docs/progress/STATUS.md` — estado actual
   2. La entrada de la tarea en `ROADMAP.md` (o el prompt ya armado en `docs/progress/phase-N-*.md`)
   3. Los archivos listados en el campo `Archivos` de esa tarea
   4. `docs/context/DATA-MODEL.md` solo si la tarea toca el esquema
3. **No leas el repo completo.** No hagas inventario de archivos "por contexto". Si necesitas localizar algo, usa búsqueda dirigida por símbolo, no lectura masiva.
4. **No toques archivos fuera del alcance** declarado en la tarea. Si descubres que hace falta, anótalo en `docs/progress/STATUS.md` → sección *Deuda / Hallazgos* y sigue con tu tarea.
5. **No refactorices de paso.** Mejora oportunista = PR aparte.
6. **No vuelvas a leer un archivo que acabas de editar** para "verificar".
7. Resúmenes de sub-agentes: **máximo 10 líneas**, con archivos modificados, cambios y estado de verificación. Nunca volcados de código.
8. Al cerrar la tarea, deja `PROGRESS.md` con: tarea cerrada, siguiente tarea, decisiones tomadas, hallazgos. Ese archivo es el único handoff.
9. Prohibido pegar logs largos. Cita la línea decisiva.

---

## 9. Estándares de UI/UX

**Antes de construir o reestilizar cualquier vista, aplicar la skill `frontend-design`.**

Principios detallados (densidad, color, tipografía, estados, tablas, formularios, accesibilidad) → `apps/web/CLAUDE.md`. Se cargan solo al trabajar dentro de `apps/web`.

---

## 10. Seguridad y datos

- Contraseñas con **argon2id**. Nunca bcrypt con coste bajo, nunca SHA.
- Access token JWT de 15 min en memoria; refresh token rotativo de 7 días en cookie `httpOnly`, `Secure`, `SameSite=Lax`, con detección de reuso.
- **RBAC + CASL**: `ADMIN`, `RECEPTION`, `COACH`, `MEMBER`. Autorización comprobada en el servidor en **cada** endpoint. La UI oculta, el backend decide.
- Rate limiting en `/auth/*` (Redis). Bloqueo temporal tras 5 intentos fallidos.
- Validación de **toda** entrada con Zod en el borde. Nunca confiar en el cliente.
- Datos de salud (ficha médica, contacto de emergencia) son **sensibles**: acceso restringido a `ADMIN`/`RECEPTION`, acceso registrado en auditoría, excluidos de exportaciones genéricas.
- Secretos solo por variables de entorno. `.env` en `.gitignore`. `.env.example` siempre actualizado y sin valores reales.
- Respaldos: `pg_dump` programado por BullMQ hacia MinIO, con retención.
- Pagos: **registro manual** de efectivo/transferencia/Yape/Plin/tarjeta con número de operación y comprobante adjunto. No se integra ninguna pasarela de pago (restricción de coste 0). Todo pago es inmutable: se corrige con un asiento de reverso, nunca con `UPDATE`.

---

## 11. Definición de "terminado"

Una tarea está terminada cuando:
1. Se cumplen todos los criterios de aceptación del `ROADMAP.md`.
2. `pnpm verify` pasa en verde.
3. Hay tests para la lógica de negocio nueva (camino feliz + los bordes que importan).
4. Las migraciones aplican limpio sobre una base vacía y el seed funciona.
5. Los endpoints nuevos aparecen en Swagger con DTO de entrada y salida.
6. Si hay UI: los cuatro estados existen, hay modo oscuro, y funciona con teclado.
7. `docs/progress/STATUS.md` está actualizado y el commit/PR es atómico.
