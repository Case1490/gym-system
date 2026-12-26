# STATUS — Estado vivo del proyecto

> **Este es el único handoff entre sesiones.** Si abres una sesión nueva, lee este archivo primero y nada más
> hasta saber qué toca. Se actualiza en el **mismo commit/PR** que cierra una tarea. Nunca se deja desactualizado.
>
> El requerimiento (qué construir) vive en `docs/context/REQUIREMENTS.md`. El plan maestro de tareas vive en
> `ROADMAP.md`. Este archivo solo dice **en qué estamos** y **qué sigue**. El prompt para arrancar cada fase está
> al final del archivo `docs/progress/phase-N-*.md` correspondiente.

**Última actualización:** 2026-12-25
**Fase actual:** FASE 0 — Fundaciones (`docs/progress/phase-0-foundations.md`)
**Tarea actual:** `T-0.1` — Esqueleto del monorepo (en curso, no cerrada)
**Rama actual:** `main`, repo inicializado, remoto `origin` → `https://github.com/Case1490/gym-system.git`, push ya hecho.

---

## 1. Siguiente acción concreta

Terminar el entregable real de `T-0.1` (ver `docs/progress/phase-0-foundations.md`): workspace pnpm con
`package.json` raíz, `pnpm-workspace.yaml`, `turbo.json`, `.gitignore`, `.editorconfig`, `.nvmrc`, `README.md`,
`apps/*` y `packages/*`, scripts raíz (`dev`, `build`, `lint`, `typecheck`, `test`, `verify`).

**Aceptación pendiente:** `pnpm install` sin errores; `pnpm -r exec node -v` lista paquetes; commit
`chore: bootstrap monorepo`.

---

## 2. Tablero de tareas

| ID | Tarea | Rol | Estado | PR / Commit |
|---|---|---|---|---|
| T-0.1 | Esqueleto del monorepo | DEVOPS | WIP | — |
| T-0.2 | Config compartida TS/ESLint | DEVOPS | TODO | — |
| T-0.3 | Docker Compose de desarrollo | DEVOPS | TODO | — |
| T-0.4 | Dockerfiles + Caddy + compose prod | DEVOPS | TODO | — |
| T-0.5 | Hooks de Git y CI | DEVOPS | TODO | — |
| T-1.1 | Bootstrap NestJS | BACKEND | TODO | — |
| T-1.2 | Prisma base + migración inicial | BACKEND | TODO | — |
| T-1.3 | Errores, paginación, auditoría | BACKEND | TODO | — |
| T-1.4 | Auth + refresh rotativo | BACKEND | TODO | — |
| T-1.5 | RBAC con CASL | BACKEND | TODO | — |
| T-1.6 | Seed demo | BACKEND | TODO | — |
| T-2.1 | Bootstrap Next.js + design system | FRONTEND | TODO | — |
| T-2.2 | Capa de datos y cliente HTTP | FRONTEND | TODO | — |
| T-2.3 | Login y guardas de sesión | FRONTEND | TODO | — |
| T-2.4 | Shell del panel + componentes | FRONTEND | TODO | — |
| T-3.1 | Socios (API) | BACKEND | TODO | — |
| T-3.2 | Estados de socio | BACKEND | TODO | — |
| T-3.3 | UI de socios | FRONTEND | TODO | — |
| T-3.4 | Check-in (API) | BACKEND | TODO | — |
| T-3.5 | UI de check-in | FRONTEND | TODO | — |
| T-4.1 | Planes y precios | BACKEND | TODO | — |
| T-4.2 | Motor de membresías | BACKEND | TODO | — |
| T-4.3 | Pagos y comprobantes | BACKEND | TODO | — |
| T-4.4 | Recibo PDF | BACKEND | TODO | — |
| T-4.5 | Alertas de vencimiento (jobs) | BACKEND | TODO | — |
| T-4.6 | UI planes/membresías/pagos | FRONTEND | TODO | — |
| T-5.1 | Staff y entrenadores | BACKEND | TODO | — |
| T-5.2 | Clases y reservas | BACKEND | TODO | — |
| T-5.3 | Rutinas y progreso | BACKEND | TODO | — |
| T-5.4 | UI clases y calendario | FRONTEND | TODO | — |
| T-5.5 | UI staff y rutinas | FRONTEND | TODO | — |
| T-6.1 | Inventario | BACKEND | TODO | — |
| T-6.2 | Venta rápida | BACKEND | TODO | — |
| T-6.3 | UI inventario y POS | FRONTEND | TODO | — |
| T-7.1 | Métricas agregadas | BACKEND | TODO | — |
| T-7.2 | Exportaciones CSV/XLSX/PDF | BACKEND | TODO | — |
| T-7.3 | Dashboard | FRONTEND | TODO | — |
| T-7.4 | Centro de reportes | FRONTEND | TODO | — |
| T-8.1 | Auditoría y bitácora | BACKEND+FRONTEND | TODO | — |
| T-8.2 | Suite E2E | QA | TODO | — |
| T-8.3 | Seguridad y rendimiento | QA | TODO | — |
| T-8.4 | Respaldos y restauración | DEVOPS | TODO | — |
| T-8.5 | Documentación y despliegue | DOCS+DEVOPS | TODO | — |

---

## 3. Decisiones tomadas

| Fecha | Decisión | Motivo |
|---|---|---|
| 2026-11-24 | NestJS + Prisma + PostgreSQL para la API | Dominio transaccional y relacional; migraciones versionadas; coste 0 |
| 2026-11-24 | Next.js 15 + Tailwind 4 + shadcn/ui para la web | Server Components para listados, control total del diseño, sin licencias |
| 2026-11-24 | Sin pasarela de pago: registro manual con comprobante | Restricción de coste 0; Yape/Plin no ofrecen API gratuita para este caso |
| 2026-11-24 | Dinero en `Int` de céntimos | Evita errores de coma flotante en importes |
| 2026-11-24 | `packages/contracts` como único contrato API ⇄ Web | Elimina la deriva de tipos entre capas |
| 2026-11-24 | MinIO en lugar de almacenamiento en la nube | Self-hosted, compatible S3, coste 0 |
| 2026-11-24 | Pagos inmutables con asiento de reverso | Trazabilidad contable y auditoría real |
| 2026-12-25 | `docs/` se reorganiza en `context/` (qué construir) y `progress/` (cómo vamos, por fase) | `PROGRESS.md` mezclaba estado vivo con prompts de arranque; mareaba entre sesiones |

---

## 4. Deuda técnica y hallazgos

*(Aquí se anota lo que se descubre fuera del alcance de la tarea en curso, sin desviarse a arreglarlo.)*

| ID | Hallazgo | Origen | Prioridad |
|---|---|---|---|
| H-1 | El primer commit (`879cfaa "first commit"`) subió solo docs + docker-compose + .env.example; no cumple el mensaje `chore: bootstrap monorepo` que pide el criterio de aceptación de T-0.1. No se revierte, se completa con el siguiente commit atómico. | T-0.1 | Baja |

---

## 5. Bloqueos abiertos

*(Vacío.)*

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

*(Vacío. Las entradas más recientes van arriba.)*
