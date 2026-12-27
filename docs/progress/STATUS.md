# STATUS — Estado vivo del proyecto

> **Este es el único handoff entre sesiones.** Si abres una sesión nueva, lee este archivo primero y nada más
> hasta saber qué toca. Se actualiza en el **mismo commit/PR** que cierra una tarea. Nunca se deja desactualizado.
>
> El requerimiento (qué construir) vive en `docs/context/REQUIREMENTS.md`. El plan maestro de tareas vive en
> `ROADMAP.md`. Este archivo solo dice **en qué estamos** y **qué sigue**. El prompt para arrancar cada fase está
> al final del archivo `docs/progress/phase-N-*.md` correspondiente.

**Última actualización:** 2026-12-26
**Fase actual:** FASE 0 — Fundaciones (`docs/progress/phase-0-foundations.md`)
**Tarea actual:** `T-1.1` — Bootstrap de NestJS (BACKEND) o `T-2.1` — Bootstrap Next.js (FRONTEND)
**Rama actual:** `main`, remoto `origin` → `https://github.com/Case1490/gym-system.git`.

---

## 1. Siguiente acción concreta

`T-0.4` (Dockerfiles + Caddy + compose prod) sigue bloqueada: depende de T-1.1 y T-2.1, aún `TODO` — sin
código real en `apps/api`/`apps/web` no hay qué empaquetar en el build-stage. No avanzar T-0.4 hasta que
alguna de las dos cierre.

Siguiente paso: BACKEND ejecuta `T-1.1` o FRONTEND ejecuta `T-2.1` (ver `ROADMAP.md`), lo que destrabe antes.

---

## 2. Tablero de tareas

| ID    | Tarea                              | Rol              | Estado           | PR / Commit                                                                  |
| ----- | ---------------------------------- | ---------------- | ---------------- | ---------------------------------------------------------------------------- |
| T-0.1 | Esqueleto del monorepo             | DEVOPS           | DONE             | `chore: bootstrap monorepo`                                                  |
| T-0.2 | Config compartida TS/ESLint        | DEVOPS           | DONE             | `chore(config): add shared tsconfig and eslint flat config`                  |
| T-0.3 | Docker Compose de desarrollo       | DEVOPS           | DONE             | `chore(docker): swap minio image and split console after Docker Hub removal` |
| T-0.4 | Dockerfiles + Caddy + compose prod | DEVOPS           | TODO (bloqueada) | —                                                                            |
| T-0.5 | Hooks de Git y CI                  | DEVOPS           | DONE             | `chore(git): add husky hooks, commitlint and ci workflow`                    |
| T-1.1 | Bootstrap NestJS                   | BACKEND          | TODO             | —                                                                            |
| T-1.2 | Prisma base + migración inicial    | BACKEND          | TODO             | —                                                                            |
| T-1.3 | Errores, paginación, auditoría     | BACKEND          | TODO             | —                                                                            |
| T-1.4 | Auth + refresh rotativo            | BACKEND          | TODO             | —                                                                            |
| T-1.5 | RBAC con CASL                      | BACKEND          | TODO             | —                                                                            |
| T-1.6 | Seed demo                          | BACKEND          | TODO             | —                                                                            |
| T-2.1 | Bootstrap Next.js + design system  | FRONTEND         | TODO             | —                                                                            |
| T-2.2 | Capa de datos y cliente HTTP       | FRONTEND         | TODO             | —                                                                            |
| T-2.3 | Login y guardas de sesión          | FRONTEND         | TODO             | —                                                                            |
| T-2.4 | Shell del panel + componentes      | FRONTEND         | TODO             | —                                                                            |
| T-3.1 | Socios (API)                       | BACKEND          | TODO             | —                                                                            |
| T-3.2 | Estados de socio                   | BACKEND          | TODO             | —                                                                            |
| T-3.3 | UI de socios                       | FRONTEND         | TODO             | —                                                                            |
| T-3.4 | Check-in (API)                     | BACKEND          | TODO             | —                                                                            |
| T-3.5 | UI de check-in                     | FRONTEND         | TODO             | —                                                                            |
| T-4.1 | Planes y precios                   | BACKEND          | TODO             | —                                                                            |
| T-4.2 | Motor de membresías                | BACKEND          | TODO             | —                                                                            |
| T-4.3 | Pagos y comprobantes               | BACKEND          | TODO             | —                                                                            |
| T-4.4 | Recibo PDF                         | BACKEND          | TODO             | —                                                                            |
| T-4.5 | Alertas de vencimiento (jobs)      | BACKEND          | TODO             | —                                                                            |
| T-4.6 | UI planes/membresías/pagos         | FRONTEND         | TODO             | —                                                                            |
| T-5.1 | Staff y entrenadores               | BACKEND          | TODO             | —                                                                            |
| T-5.2 | Clases y reservas                  | BACKEND          | TODO             | —                                                                            |
| T-5.3 | Rutinas y progreso                 | BACKEND          | TODO             | —                                                                            |
| T-5.4 | UI clases y calendario             | FRONTEND         | TODO             | —                                                                            |
| T-5.5 | UI staff y rutinas                 | FRONTEND         | TODO             | —                                                                            |
| T-6.1 | Inventario                         | BACKEND          | TODO             | —                                                                            |
| T-6.2 | Venta rápida                       | BACKEND          | TODO             | —                                                                            |
| T-6.3 | UI inventario y POS                | FRONTEND         | TODO             | —                                                                            |
| T-7.1 | Métricas agregadas                 | BACKEND          | TODO             | —                                                                            |
| T-7.2 | Exportaciones CSV/XLSX/PDF         | BACKEND          | TODO             | —                                                                            |
| T-7.3 | Dashboard                          | FRONTEND         | TODO             | —                                                                            |
| T-7.4 | Centro de reportes                 | FRONTEND         | TODO             | —                                                                            |
| T-8.1 | Auditoría y bitácora               | BACKEND+FRONTEND | TODO             | —                                                                            |
| T-8.2 | Suite E2E                          | QA               | TODO             | —                                                                            |
| T-8.3 | Seguridad y rendimiento            | QA               | TODO             | —                                                                            |
| T-8.4 | Respaldos y restauración           | DEVOPS           | TODO             | —                                                                            |
| T-8.5 | Documentación y despliegue         | DOCS+DEVOPS      | TODO             | —                                                                            |

---

## 3. Decisiones tomadas

| Fecha      | Decisión                                                                                                                  | Motivo                                                                                                                                                                       |
| ---------- | ------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-11-24 | NestJS + Prisma + PostgreSQL para la API                                                                                  | Dominio transaccional y relacional; migraciones versionadas; coste 0                                                                                                         |
| 2026-11-24 | Next.js 15 + Tailwind 4 + shadcn/ui para la web                                                                           | Server Components para listados, control total del diseño, sin licencias                                                                                                     |
| 2026-11-24 | Sin pasarela de pago: registro manual con comprobante                                                                     | Restricción de coste 0; Yape/Plin no ofrecen API gratuita para este caso                                                                                                     |
| 2026-11-24 | Dinero en `Int` de céntimos                                                                                               | Evita errores de coma flotante en importes                                                                                                                                   |
| 2026-11-24 | `packages/contracts` como único contrato API ⇄ Web                                                                        | Elimina la deriva de tipos entre capas                                                                                                                                       |
| 2026-11-24 | MinIO en lugar de almacenamiento en la nube                                                                               | Self-hosted, compatible S3, coste 0                                                                                                                                          |
| 2026-11-24 | Pagos inmutables con asiento de reverso                                                                                   | Trazabilidad contable y auditoría real                                                                                                                                       |
| 2026-12-25 | `docs/` se reorganiza en `context/` (qué construir) y `progress/` (cómo vamos, por fase)                                  | `PROGRESS.md` mezclaba estado vivo con prompts de arranque; mareaba entre sesiones                                                                                           |
| 2026-12-26 | Imagen de MinIO: `bitnamilegacy/minio:2025.7.23-debian-12-r2` en vez de `minio/minio`                                     | MinIO retiró `minio/minio` y `minio/mc` de Docker Hub (ago-2025); ver H-3                                                                                                    |
| 2026-12-26 | Consola web de MinIO en servicio aparte `minio-console` (`bitnamilegacy/minio-object-browser`), API sigue solo en `:9000` | MinIO quitó la consola embebida del binario del servidor en builds recientes; se restauró la consola en `:9001` como contenedor separado para cumplir la aceptación de T-0.3 |

---

## 4. Deuda técnica y hallazgos

_(Aquí se anota lo que se descubre fuera del alcance de la tarea en curso, sin desviarse a arreglarlo.)_

| ID  | Hallazgo                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | Origen | Prioridad |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | --------- |
| H-1 | El primer commit (`879cfaa "first commit"`) subió solo docs + docker-compose + .env.example; no traía el mensaje `chore: bootstrap monorepo`. Resuelto: el skeleton real se cerró en un commit aparte con ese mensaje.                                                                                                                                                                                                                                                    | T-0.1  | Cerrado   |
| H-2 | `apps/api/package.json` y `apps/web/package.json` llevan scripts stub (`echo ... pending T-X.Y`) solo para que `pnpm -r` reconozca el workspace. T-1.1 y T-2.1 deben reemplazarlos por completo, no extenderlos.                                                                                                                                                                                                                                                          | T-0.1  | Media     |
| H-3 | `minio/minio` y `minio/mc` ya no existen en Docker Hub (retirados ago-2025, licenciamiento). Se migró a `bitnamilegacy/minio` + `bitnamilegacy/minio-object-browser` (espejo congelado, sin actualizaciones futuras). Revisar en T-0.4/T-8.4/despliegue si para entonces conviene mudarse a una imagen con soporte activo (candidatos vistos: imagen oficial de Chainguard, o alternativa S3 self-hosted como SeaweedFS/Garage) — requeriría ADR por ser cambio de stack. | T-0.3  | Media     |

---

## 5. Bloqueos abiertos

| ID  | Bloqueo                                                                                                                                            | Depende de   | Desde      |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ | ---------- |
| B-1 | `T-0.4` (Dockerfiles + Caddy + compose prod) no puede avanzar: sin código real en `apps/api`/`apps/web`, los build-stages no tienen qué empaquetar | T-1.1, T-2.1 | 2026-12-26 |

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
