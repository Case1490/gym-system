# FASE 1 — Núcleo del backend

> Detalle completo de cada tarea (archivos, entregable, aceptación) en `ROADMAP.md`. Aquí solo el resumen y el
> prompt para arrancar. Estado real de cada tarea en `docs/progress/STATUS.md` §2.

| ID | Tarea | Rol | Depende de |
|---|---|---|---|
| T-1.1 | Bootstrap de NestJS | BACKEND | T-0.2 |
| T-1.2 | Esquema Prisma base + migración inicial | BACKEND | T-1.1, T-0.3 |
| T-1.3 | Capa común: errores, paginación, auditoría | BACKEND | T-1.1 |
| T-1.4 | Autenticación y refresh rotativo | BACKEND | T-1.2, T-1.3 |
| T-1.5 | RBAC con CASL | BACKEND | T-1.4 |
| T-1.6 | Seed de datos demo | BACKEND | T-1.5 |

---

## Prompt para iniciar esta fase (siguiente tarea: T-1.1)

```
GymCore — ROL: BACKEND. Sesión limpia.

TAREA: T-1.1 — Bootstrap de NestJS

Lee solo: docs/progress/STATUS.md, la entrada T-1.1 de ROADMAP.md.

Alcance de escritura: apps/api/package.json, apps/api/src/main.ts, apps/api/src/app.module.ts, apps/api/src/config/**.

Entregable: API con config validada por Zod, ValidationPipe global con nestjs-zod, CORS, Helmet, prefijo /api/v1,
Swagger en /api/docs, logging Pino con traceId, endpoint /health.

Verificación: GET /api/v1/health → 200 {"status":"ok"}; Swagger carga; arranque falla si falta una variable de
entorno obligatoria.

Cierra con:
1. docs/progress/STATUS.md actualizado (tablero, bitácora, siguiente tarea T-1.2).
2. Commit atómico: feat(api): bootstrap NestJS app
3. Resumen ≤10 líneas: archivos, cambios, verificación, bloqueos.
```
