# FASE 7 — Dashboard y reportes

> Detalle completo de cada tarea (archivos, entregable, aceptación) en `ROADMAP.md`. Aquí solo el resumen y el
> prompt para arrancar. Estado real de cada tarea en `docs/progress/STATUS.md` §2.

| ID | Tarea | Rol | Depende de |
|---|---|---|---|
| T-7.1 | Métricas agregadas (API) | BACKEND | T-4.3, T-3.4 |
| T-7.2 | Exportaciones CSV/XLSX/PDF | BACKEND | T-7.1 |
| T-7.3 | Dashboard (UI) | FRONTEND | T-7.1, T-2.4 |
| T-7.4 | Centro de reportes (UI) | FRONTEND | T-7.2, T-7.3 |

---

## Prompt para iniciar esta fase (siguiente tarea: T-7.1)

```
GymCore — ROL: BACKEND. Sesión limpia.

TAREA: T-7.1 — Métricas agregadas (API)

Lee solo: docs/progress/STATUS.md, la entrada T-7.1 de ROADMAP.md.

Alcance de escritura: apps/api/src/modules/reports/metrics/**, packages/contracts/src/reports/**.

Entregable: socios activos, altas/bajas del periodo, ingresos por periodo y método, renovaciones próximas, tasa
de retención/churn, horas pico de asistencia, ticket promedio. Consultas SQL agregadas con índices, caché en
Redis con TTL corto.

Verificación: cifras cuadran contra el seed; cada endpoint responde en < 300 ms con 40 socios y 400
asistencias; sin N+1. pnpm verify && pnpm --filter @gymcore/api test

Cierra con:
1. docs/progress/STATUS.md actualizado (tablero, bitácora, siguiente tarea T-7.2).
2. Commit atómico: feat(reports): add aggregated business metrics
3. Resumen ≤10 líneas: archivos, cambios, verificación, bloqueos.
```
