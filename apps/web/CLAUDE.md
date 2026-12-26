# CLAUDE.md — apps/web

> Reglas de arquitectura y UI/UX para el frontend (Next.js). Ver `CLAUDE.md` raíz para identidad, stack y convenciones globales.

## Arquitectura

1. Server Components para lectura y shell de página; Client Components solo donde hay interacción.
2. El acceso a datos de cliente pasa **siempre** por `features/<dominio>/api.ts` + hooks de TanStack Query. Nada de `fetch()` suelto dentro de un componente.
3. Los formularios usan el **mismo esquema Zod** que valida el backend, importado desde `@gymcore/contracts`.
4. Componentes sin estado de servidor y sin lógica de negocio: la lógica vive en hooks.
5. Un componente > 200 líneas se parte. Un archivo > 400 líneas se parte.

## Estándares de UI/UX

**Antes de construir o reestilizar cualquier vista, aplicar la skill `frontend-design`.**

Principios no negociables:
- **Nada de aspecto genérico de plantilla:** sin gradientes morados, sin tarjetas con `shadow-2xl` por defecto, sin hero decorativo en un panel de gestión.
- **Densidad de herramienta de trabajo.** Recepción usa esto 8 horas al día: tablas densas, atajos de teclado, foco visible, el flujo de check-in debe cerrarse en ≤2 acciones.
- **Sistema de diseño primero:** tokens de color/espaciado/tipografía en `globals.css` como variables CSS. Ningún valor hex suelto en componentes.
- **Tipografía:** una fuente variable sans para UI (Inter o Geist) + variante tabular para cifras y dinero (`font-variant-numeric: tabular-nums`). Escala de tamaños limitada a 6 pasos.
- **Color:** un acento único de marca, grises neutros, y semánticos reservados para estado de socio (activo / por vencer / moroso / congelado). El color comunica estado, no decora.
- **Jerarquía:** cada página = `PageHeader` (título, contexto, acción primaria única) + contenido. Una sola acción primaria por vista.
- **Estados completos obligatorios** en cada vista: `loading` (skeleton, no spinner suelto), `empty` (con acción de salida), `error` (con reintento), `sin permiso`.
- **Tablas:** paginación y ordenamiento server-side, búsqueda con debounce, filtros persistidos en la URL, selección múltiple con acciones en lote, columna de acciones al final.
- **Formularios:** validación en `onBlur`, errores bajo el campo, botón de envío deshabilitado mientras hay mutación en vuelo, y nunca se pierde lo escrito ante un error del servidor.
- **Dinero y fechas:** siempre formateados por helper central (`formatMoney`, `formatDate`). Nunca `toFixed(2)` inline.
- **Accesibilidad:** contraste AA, navegación completa por teclado, `aria-label` en botones de solo icono, `<dialog>` de Radix con foco atrapado. Modo oscuro real, no un filtro invertido.
- **Responsive:** el panel se usa en tablet en recepción. Las tablas scrollean en su propio contenedor; el `body` nunca scrollea en horizontal.
