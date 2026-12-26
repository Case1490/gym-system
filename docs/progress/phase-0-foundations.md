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

## Prompt para iniciar esta fase (siguiente tarea: T-0.1)

```
GymCore — ROL: DEVOPS. Sesión limpia.

TAREA: T-0.1 — Esqueleto del monorepo

Lee solo: docs/progress/STATUS.md, la entrada T-0.1 de ROADMAP.md.

Alcance de escritura: package.json (raíz), pnpm-workspace.yaml, turbo.json, .gitignore, .editorconfig, .nvmrc, README.md, apps/*/package.json (solo manifest mínimo si aún no existen), packages/*/package.json (solo manifest mínimo si aún no existen).

Entregable: workspace pnpm con apps/* y packages/*, scripts raíz (dev, build, lint, typecheck, test, verify).

Verificación: pnpm install (sin errores) && pnpm -r exec node -v (lista los paquetes).

Cierra con:
1. docs/progress/STATUS.md actualizado (tablero, bitácora, siguiente tarea T-0.2).
2. Commit atómico: chore: bootstrap monorepo
3. Resumen ≤10 líneas: archivos, cambios, verificación, bloqueos.
```
