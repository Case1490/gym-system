# FASE 6 — Inventario y tienda (módulo opcional)

> Detalle completo de cada tarea (archivos, entregable, aceptación) en `ROADMAP.md`. Aquí solo el resumen y el
> prompt para arrancar. Estado real de cada tarea en `docs/progress/STATUS.md` §2.

| ID | Tarea | Rol | Depende de |
|---|---|---|---|
| T-6.1 | Inventario (API) | BACKEND | T-1.5 |
| T-6.2 | Venta rápida en recepción (API) | BACKEND | T-6.1, T-4.3 |
| T-6.3 | UI de inventario y POS | FRONTEND | T-6.2, T-2.4 |

---

## Prompt para iniciar esta fase (siguiente tarea: T-6.1)

```
GymCore — ROL: BACKEND. Sesión limpia.

TAREA: T-6.1 — Inventario (API)

Lee solo: docs/progress/STATUS.md, la entrada T-6.1 de ROADMAP.md.

Alcance de escritura: apps/api/src/modules/inventory/**, packages/contracts/src/inventory/**.

Entregable: productos con SKU, categorías, costo y precio, stock por movimientos (IN | OUT | ADJUST | SALE),
stock mínimo con alerta, proveedores.

Verificación: el stock siempre es la suma de movimientos; stock negativo imposible (check constraint, test lo
demuestra); ajuste exige motivo y queda auditado. pnpm verify && pnpm --filter @gymcore/api test

Cierra con:
1. docs/progress/STATUS.md actualizado (tablero, bitácora, siguiente tarea T-6.2).
2. Commit atómico: feat(inventory): add product and stock-movement tracking
3. Resumen ≤10 líneas: archivos, cambios, verificación, bloqueos.
```
