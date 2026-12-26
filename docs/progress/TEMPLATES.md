# TEMPLATES — Prompts reutilizables por rol

> Plantillas genéricas para componer el prompt de arranque de una tarea cualquiera, sin importar la fase.
> El prompt **ya armado** para la tarea siguiente de cada fase está al final de cada
> `docs/progress/phase-N-*.md`. Usa este archivo solo cuando necesites un prompt distinto al de la fase
> (una corrección puntual, una revisión, un cambio de contrato) o para arrancar una tarea que no sea la
> "siguiente" obvia.
>
> Regla base: **una sesión = una tarea = un commit/PR**, y al terminar `/clear`.

---

## 1. Prompt estándar de tarea (el que usarás el 90% del tiempo)

```
Trabajamos en GymCore. Sesión limpia, una sola tarea.

Lee EXACTAMENTE esto y nada más:
1. docs/progress/STATUS.md
2. La entrada T-X.Y en ROADMAP.md
3. Los archivos del campo "Archivos" de esa tarea

TAREA: T-X.Y

Reglas:
- Respeta CLAUDE.md y AGENTS.md (no los leas completos; ya conoces las reglas si están en contexto; si no, lee solo CLAUDE.md §4, §5, §8).
- No toques archivos fuera del alcance declarado en la tarea.
- No añadas dependencias sin preguntarme.
- No refactorices de paso: lo que encuentres va a docs/progress/STATUS.md §4.
- No leas el repositorio completo ni hagas inventario de archivos.

Al terminar:
1. Ejecuta la verificación indicada en la tarea.
2. Actualiza docs/progress/STATUS.md (tablero, bitácora, siguiente tarea).
3. Dame el comando de commit atómico con mensaje en Conventional Commits.
4. Resume en máximo 10 líneas: archivos, cambios, verificación, bloqueos.
```

---

## 2. Prompt corto (cuando ya sabes qué toca)

```
GymCore. Sesión limpia. Ejecuta T-X.Y.
Lee solo docs/progress/STATUS.md + la entrada T-X.Y de ROADMAP.md + los archivos de su alcance.
Cierra con verificación, STATUS.md actualizado y commit atómico. Resumen ≤10 líneas.
```

---

## 3. Prompt de arranque "¿qué toca ahora?"

```
GymCore. Lee solo docs/progress/STATUS.md.
Dime: tarea actual, siguiente acción concreta, bloqueos abiertos y qué archivos tendría que leer para ejecutarla.
No leas nada más y no empieces a implementar.
```

---

## 4. Prompt de tarea de backend

```
GymCore — ROL: BACKEND. Sesión limpia.

TAREA: T-X.Y

Lee solo: docs/progress/STATUS.md, la entrada T-X.Y de ROADMAP.md, apps/api/prisma/schema.prisma (si la tarea toca datos) y los archivos del módulo implicado.

Alcance de escritura: apps/api/**, packages/contracts/**. Nada de apps/web/**.

Obligatorio:
- Capas: controller (solo HTTP) → service (lógica) → repository (único con Prisma) → dto (Zod) → domain (reglas puras).
- Dinero en Int de céntimos. Fechas en UTC. Escrituras multi-tabla en $transaction.
- Errores de dominio tipados con `code` estable en SCREAMING_SNAKE_CASE.
- Auditoría en create/update/delete y en todo pago.
- Esquemas Zod de entrada y salida publicados en packages/contracts.
- Tests unitarios de las reglas de domain/ + integración de los endpoints que mueven dinero o estado.

Verificación: pnpm verify && pnpm --filter @gymcore/api test
Cierra con docs/progress/STATUS.md actualizado, commit atómico y resumen ≤10 líneas.
```

---

## 5. Prompt de tarea de frontend

```
GymCore — ROL: FRONTEND. Sesión limpia.

TAREA: T-X.Y

Lee solo: docs/progress/STATUS.md, la entrada T-X.Y de ROADMAP.md, packages/contracts/src/<dominio>/**, apps/web/src/components/shared/** y apps/web/src/styles/globals.css.

Alcance de escritura: apps/web/**. Nada de apps/api/**.

Obligatorio:
- APLICA LA SKILL `frontend-design` ANTES de escribir UI. Prohibido el aspecto genérico de IA: sin gradientes morados, sin plantilla por defecto.
- Densidad de herramienta de trabajo: tablas densas, atajos de teclado, foco visible.
- Tokens de diseño en CSS variables. Ningún hex suelto en componentes.
- Tipos y validación desde @gymcore/contracts. Nunca redefinas un tipo del backend.
- Acceso a datos solo vía features/<dominio>/api.ts + hooks de TanStack Query.
- Los 4 estados: loading (skeleton), empty (con salida), error (con reintento), sin permiso.
- Modo claro y oscuro. Navegación completa por teclado. Contraste AA.
- Si falta un endpoint o un campo: NO inventes el backend. Anótalo como bloqueo en docs/progress/STATUS.md y pregúntame.

Verificación: pnpm lint && pnpm typecheck && pnpm --filter @gymcore/web build
Cierra con docs/progress/STATUS.md actualizado, commit atómico y resumen ≤10 líneas.
```

---

## 6. Prompt de tarea de QA

```
GymCore — ROL: QA. Sesión limpia.

TAREA: verificar T-X.Y

Lee solo: docs/progress/STATUS.md, la entrada T-X.Y de ROADMAP.md y los archivos que modificó esa tarea (git diff --name-only).

Alcance de escritura: apps/api/test/**, apps/web/e2e/**, **/*.spec.ts.
No arregles código de producción.

Comprueba:
1. Cada criterio de aceptación de la tarea, uno por uno.
2. Bordes: solapamientos, duplicados, aforo lleno, permisos por rol, token reusado.
3. Seguridad: autorización en servidor en cada endpoint nuevo, validación Zod presente, datos sensibles fuera de respuestas y exportables.
4. Rendimiento: N+1 de Prisma, listados sin paginación, consultas sin índice.

Ejecuta: pnpm verify && pnpm test:int
Reporta una línea por hallazgo: `archivo:línea — severidad — problema — fix sugerido`.
No cites logs largos: solo la línea decisiva. Sin elogios. Sin ampliar alcance.
```

---

## 7. Prompt de tarea de infraestructura

```
GymCore — ROL: DEVOPS. Sesión limpia.

TAREA: T-X.Y

Lee solo: docs/progress/STATUS.md, la entrada T-X.Y de ROADMAP.md, docker-compose.yml y .env.example.

Alcance de escritura: docker/**, docker-compose*.yml, .env.example, .github/workflows/**, turbo.json, pnpm-workspace.yaml.

Obligatorio:
- Versiones de imagen fijadas, nunca `latest`.
- Healthcheck en cada servicio y depends_on con condition: service_healthy.
- Cero secretos en los archivos de compose: solo referencias a variables de entorno.
- Debe funcionar en Windows + Docker Desktop. Compatibilidad con bind mounts y node_modules.
- `docker compose up -d --build` en máquina limpia, sin pasos manuales más allá de copiar .env.

Verificación: docker compose config && docker compose up -d --build && docker compose ps
Cierra con docs/progress/STATUS.md actualizado, commit atómico y resumen ≤10 líneas.
```

---

## 8. Prompt de corrección tras fallo de verificación

```
GymCore. T-X.Y falló la verificación.

Fallo exacto:
<pega aquí solo la línea decisiva del error, no el log completo>

Archivos implicados: <lista>

Corrige SOLO eso. No amplíes el alcance, no refactorices, no toques otros archivos.
Vuelve a ejecutar la verificación y dime el resultado en ≤5 líneas.
```

---

## 9. Prompt de revisión antes de PR

```
GymCore. Revisa el diff de la rama actual (git diff main...HEAD).

Verifica contra CLAUDE.md:
- Capas respetadas (nada de Prisma fuera de repository).
- Dinero en Int de céntimos, fechas en UTC.
- Autorización en servidor en cada endpoint nuevo.
- Validación Zod en cada entrada.
- Tests de las reglas nuevas.
- Sin `any`, sin archivos > 400 líneas, sin componentes > 200 líneas.
- docs/progress/STATUS.md actualizado.

Formato: una línea por hallazgo, `archivo:línea — severidad — problema — fix`. Sin elogios.
```

---

## 10. Prompt de cambio de contrato

```
GymCore. Necesito cambiar el contrato de <dominio>.

Lee solo: packages/contracts/src/<dominio>/** y apps/api/src/modules/<dominio>/dto/**.

Cambio: <descripción>

Haz esto en orden:
1. Actualiza el esquema Zod en packages/contracts.
2. Ajusta los DTO de la API.
3. Lista (sin editarlos) los archivos de apps/web que rompen.
4. Commit propio: `feat(contracts): <descripción>`.

No toques apps/web en esta sesión.
```

---

## 11. Reglas de higiene de sesión

1. `/clear` al cerrar cada tarea. Siempre.
2. Si la sesión se desvió a otra tarea: pararla, anotar en `docs/progress/STATUS.md` y abrir sesión nueva.
3. Si pides "explora el proyecto", ya perdiste la sesión. Pide el archivo concreto.
4. Si una tarea necesita leer más de 8 archivos, está mal descompuesta: divídela.
5. Logs: pega solo la línea decisiva.
6. Nunca pidas "resume todo lo hecho": eso ya está en `docs/progress/STATUS.md`.
