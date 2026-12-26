# FASE 0 — Fundaciones (infra y monorepo)

> Detalle completo de cada tarea (archivos, entregable, aceptación) en `ROADMAP.md`. Aquí solo el resumen y el
> prompt para arrancar. Estado real de cada tarea en `docs/progress/STATUS.md` §2.

| ID | Tarea | Rol | Depende de |
|---|---|---|---|
| T-0.1 | Esqueleto del monorepo | DEVOPS | — |
| T-0.2 | Config compartida de TS y ESLint | DEVOPS | T-0.1 |
| T-0.3 | Docker Compose de desarrollo | DEVOPS | T-0.1 |
| T-0.4 | Dockerfiles de API y Web + Caddy | DEVOPS | T-0.3, T-1.1, T-2.1 |
| T-0.5 | Hooks de Git y CI | DEVOPS | T-0.2 |

---

## Prompt para iniciar esta fase (siguiente tarea: T-0.2)

> T-0.1 ya está `DONE` (ver `docs/progress/STATUS.md` §7). Stubs vivos a reemplazar en T-1.1/T-2.1: ver hallazgo
> H-2 en `docs/progress/STATUS.md` §4.

```
GymCore — ROL: DEVOPS. Sesión limpia.

TAREA: T-0.2 — Config compartida de TS y ESLint

Lee solo: docs/progress/STATUS.md, la entrada T-0.2 de ROADMAP.md.

Alcance de escritura: packages/config-ts/**, packages/config-eslint/**, .prettierrc, eslint.config.js.

Entregable: tsconfig.base.json con strict, noUncheckedIndexedAccess, exactOptionalPropertyTypes; flat config
de ESLint 9 con reglas de import y de límites entre capas.

Verificación: pnpm lint && pnpm typecheck (pasan en verde sobre el repo vacío).

Cierra con:
1. docs/progress/STATUS.md actualizado (tablero, bitácora, siguiente tarea T-0.3).
2. Commit atómico: chore(config): add shared tsconfig and eslint flat config
3. Resumen ≤10 líneas: archivos, cambios, verificación, bloqueos.
```
