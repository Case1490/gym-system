# FASE 2 — Núcleo del frontend

> Detalle completo de cada tarea (archivos, entregable, aceptación) en `ROADMAP.md`. Aquí solo el resumen y el
> prompt para arrancar. Estado real de cada tarea en `docs/progress/STATUS.md` §2.

| ID | Tarea | Rol | Depende de |
|---|---|---|---|
| T-2.1 | Bootstrap de Next.js + sistema de diseño | FRONTEND | T-0.2 |
| T-2.2 | Capa de datos y cliente HTTP | FRONTEND | T-2.1, T-1.4 |
| T-2.3 | Login y guardas de sesión | FRONTEND | T-2.2 |
| T-2.4 | Shell del panel y componentes compartidos | FRONTEND | T-2.3, T-1.5 |

---

## Prompt para iniciar esta fase (siguiente tarea: T-2.1)

```
GymCore — ROL: FRONTEND. Sesión limpia.

TAREA: T-2.1 — Bootstrap de Next.js + sistema de diseño

Lee solo: docs/progress/STATUS.md, la entrada T-2.1 de ROADMAP.md.

Alcance de escritura: apps/web/package.json, apps/web/src/app/layout.tsx, apps/web/src/styles/globals.css,
apps/web/tailwind.config.ts, apps/web/src/components/ui/**.

Obligatorio: APLICA LA SKILL `frontend-design` ANTES de escribir UI. Prohibido el aspecto genérico de IA.

Entregable: App Router, Tailwind 4, shadcn/ui inicializado, tokens de diseño en CSS variables, tipografía
variable con cifras tabulares, modo claro/oscuro.

Verificación: pnpm build pasa; la página raíz no contiene gradientes morados ni plantilla genérica; el toggle
de tema persiste.

Cierra con:
1. docs/progress/STATUS.md actualizado (tablero, bitácora, siguiente tarea T-2.2).
2. Commit atómico: feat(web): bootstrap Next.js app and design tokens
3. Resumen ≤10 líneas: archivos, cambios, verificación, bloqueos.
```
