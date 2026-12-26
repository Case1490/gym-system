# FASE 5 — Staff, clases y entrenamiento

> Detalle completo de cada tarea (archivos, entregable, aceptación) en `ROADMAP.md`. Aquí solo el resumen y el
> prompt para arrancar. Estado real de cada tarea en `docs/progress/STATUS.md` §2.

| ID | Tarea | Rol | Depende de |
|---|---|---|---|
| T-5.1 | Staff y entrenadores (API) | BACKEND | T-1.5 |
| T-5.2 | Clases, horarios y reservas (API) | BACKEND | T-5.1, T-4.2 |
| T-5.3 | Rutinas y progreso corporal (API) | BACKEND | T-3.1, T-5.1 |
| T-5.4 | UI de clases y calendario | FRONTEND | T-5.2, T-2.4 |
| T-5.5 | UI de staff, rutinas y progreso | FRONTEND | T-5.3, T-2.4 |

---

## Prompt para iniciar esta fase (siguiente tarea: T-5.1)

```
GymCore — ROL: BACKEND. Sesión limpia.

TAREA: T-5.1 — Staff y entrenadores (API)

Lee solo: docs/progress/STATUS.md, la entrada T-5.1 de ROADMAP.md.

Alcance de escritura: apps/api/src/modules/{users,trainers}/**, packages/contracts/src/staff/**.

Entregable: gestión de usuarios de staff, asignación de rol, especialidades y disponibilidad horaria del
coach, activación/desactivación.

Verificación: solo ADMIN crea staff → 403 para los demás; cambio de rol auditado; desactivar un coach con
clases futuras avisa con 409 COACH_HAS_FUTURE_CLASSES. pnpm verify && pnpm --filter @gymcore/api test

Cierra con:
1. docs/progress/STATUS.md actualizado (tablero, bitácora, siguiente tarea T-5.2).
2. Commit atómico: feat(staff): add staff and trainer management
3. Resumen ≤10 líneas: archivos, cambios, verificación, bloqueos.
```
