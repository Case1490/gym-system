# FASE 3 — Socios y asistencia

> Detalle completo de cada tarea (archivos, entregable, aceptación) en `ROADMAP.md`. Aquí solo el resumen y el
> prompt para arrancar. Estado real de cada tarea en `docs/progress/STATUS.md` §2.

| ID | Tarea | Rol | Depende de |
|---|---|---|---|
| T-3.1 | Módulo de socios (API) | BACKEND | T-1.6 |
| T-3.2 | Estados de socio y motor de estado | BACKEND | T-3.1 |
| T-3.3 | UI de socios | FRONTEND | T-3.1, T-2.4 |
| T-3.4 | Check-in y asistencia (API) | BACKEND | T-3.2 |
| T-3.5 | UI de check-in de recepción | FRONTEND | T-3.4 |

---

## Prompt para iniciar esta fase (siguiente tarea: T-3.1)

```
GymCore — ROL: BACKEND. Sesión limpia.

TAREA: T-3.1 — Módulo de socios (API)

Lee solo: docs/progress/STATUS.md, la entrada T-3.1 de ROADMAP.md, apps/api/prisma/schema.prisma.

Alcance de escritura: apps/api/src/modules/members/**, packages/contracts/src/members/**.

Entregable: CRUD con borrado lógico, documento único, QR del socio, foto hacia MinIO, ficha médica y contacto
de emergencia restringidos por rol, listado con búsqueda y filtros por estado.

Verificación: documento duplicado → 409 MEMBER_DOCUMENT_TAKEN; COACH no recibe campos médicos; listado paginado
con meta correcto; auditoría en create/update/delete. pnpm verify && pnpm --filter @gymcore/api test

Cierra con:
1. docs/progress/STATUS.md actualizado (tablero, bitácora, siguiente tarea T-3.2).
2. Commit atómico: feat(members): add member CRUD with QR and sensitive-field guard
3. Resumen ≤10 líneas: archivos, cambios, verificación, bloqueos.
```
