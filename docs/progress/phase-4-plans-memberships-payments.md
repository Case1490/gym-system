# FASE 4 — Planes, membresías y pagos

> Detalle completo de cada tarea (archivos, entregable, aceptación) en `ROADMAP.md`. Aquí solo el resumen y el
> prompt para arrancar. Estado real de cada tarea en `docs/progress/STATUS.md` §2.

| ID | Tarea | Rol | Depende de |
|---|---|---|---|
| T-4.1 | Planes y precios (API) | BACKEND | T-1.6 |
| T-4.2 | Motor de membresías | BACKEND | T-4.1, T-3.2 |
| T-4.3 | Pagos y comprobantes (API) | BACKEND | T-4.2 |
| T-4.4 | Recibo en PDF | BACKEND | T-4.3 |
| T-4.5 | Alertas de vencimiento y mora (jobs) | BACKEND | T-4.2 |
| T-4.6 | UI de planes, membresías y pagos | FRONTEND | T-4.3, T-2.4 |

---

## Prompt para iniciar esta fase (siguiente tarea: T-4.1)

```
GymCore — ROL: BACKEND. Sesión limpia.

TAREA: T-4.1 — Planes y precios (API)

Lee solo: docs/progress/STATUS.md, la entrada T-4.1 de ROADMAP.md, apps/api/prisma/schema.prisma.

Alcance de escritura: apps/api/src/modules/plans/**, packages/contracts/src/plans/**.

Entregable: CRUD de planes (DAY_PASS | SESSION_PACK | MONTHLY | QUARTERLY | ANNUAL), duración, número de
sesiones, precio en céntimos, días de congelamiento permitidos, activo/inactivo, historial de precios.

Verificación: cambiar el precio no altera membresías ya vendidas; plan en uso no se puede borrar →
409 PLAN_IN_USE. pnpm verify && pnpm --filter @gymcore/api test

Cierra con:
1. docs/progress/STATUS.md actualizado (tablero, bitácora, siguiente tarea T-4.2).
2. Commit atómico: feat(plans): add plan catalog with price history
3. Resumen ≤10 líneas: archivos, cambios, verificación, bloqueos.
```
