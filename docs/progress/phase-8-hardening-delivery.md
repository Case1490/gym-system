# FASE 8 — Endurecimiento y entrega

> Detalle completo de cada tarea (archivos, entregable, aceptación) en `ROADMAP.md`. Aquí solo el resumen y el
> prompt para arrancar. Estado real de cada tarea en `docs/progress/STATUS.md` §2.

| ID | Tarea | Rol | Depende de |
|---|---|---|---|
| T-8.1 | Auditoría y bitácora (UI + consulta) | BACKEND+FRONTEND | T-1.3, T-2.4 |
| T-8.2 | Suite E2E de flujos críticos | QA | T-7.4 |
| T-8.3 | Auditoría de seguridad y rendimiento | QA | T-8.2 |
| T-8.4 | Respaldos y restauración | DEVOPS | T-0.4 |
| T-8.5 | Documentación final y despliegue | DOCS+DEVOPS | T-8.4 |

---

## Prompt para iniciar esta fase (siguiente tarea: T-8.1)

```
GymCore — ROL: BACKEND+FRONTEND. Sesión limpia.

TAREA: T-8.1 — Auditoría y bitácora (UI + consulta)

Lee solo: docs/progress/STATUS.md, la entrada T-8.1 de ROADMAP.md.

Alcance de escritura: apps/api/src/modules/audit/**, apps/web/src/app/(dashboard)/audit/**.

Entregable: consulta de audit_logs filtrable por actor, entidad, acción y fecha, con diff de valores
antes/después. Solo ADMIN.

Verificación: otro rol → 403; el diff se ve legible; el listado está paginado e indexado. pnpm verify

Cierra con:
1. docs/progress/STATUS.md actualizado (tablero, bitácora, siguiente tarea T-8.2).
2. Commit atómico: feat(audit): add audit log query screen
3. Resumen ≤10 líneas: archivos, cambios, verificación, bloqueos.
```
