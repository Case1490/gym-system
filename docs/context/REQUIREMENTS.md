# REQUIREMENTS — GymCore

> Documento de requerimiento, escrito como si un cliente lo hubiera entregado antes de empezar a construir.
> Es contexto fijo: no cambia por avance de sprint. Si el alcance cambia de verdad, se edita aquí y se anota la fecha.
> El plan de ejecución (fases, tareas, estado) vive en `docs/progress/`, no en este archivo.

---

## 1. Qué es GymCore

Sistema de gestión integral para un gimnasio: socios, membresías, pagos, asistencia, clases, staff, rutinas,
inventario/tienda y reportes. Un solo sistema, un solo lugar de verdad, reemplaza planillas y WhatsApp.

## 2. Usuarios y roles

| Rol | Qué necesita hacer |
|---|---|
| `ADMIN` | Todo. Dueño/gerente. Ve reportes financieros, audita, gestiona staff y planes. |
| `RECEPTION` | Alta de socios, check-in, cobro de membresías y ventas de tienda, caja diaria. Sin acceso a reportes financieros agregados. |
| `COACH` | Ve y gestiona solo los socios/clases que tiene asignados: rutinas, medidas, asistencia a su clase. Sin acceso a datos médicos salvo lo necesario, sin acceso a pagos. |
| `MEMBER` | (fuera del alcance de UI en la primera versión salvo que una fase futura lo agregue) — su información es la que el staff gestiona por él. |

La UI oculta lo que un rol no puede hacer, pero **la autorización real vive siempre en el servidor**.

## 3. Alcance funcional (qué debe hacer el sistema)

1. **Socios** — ficha completa (datos, foto, documento único, contacto de emergencia, ficha médica sensible),
   código QR de socio, búsqueda y filtros, estado calculado (`ACTIVE | EXPIRING | OVERDUE | FROZEN | INACTIVE`).
2. **Check-in / asistencia** — marcar entrada por QR, documento o código; bloquear si la membresía no está vigente
   pero dejar constancia del intento; sin duplicados dentro de una ventana corta.
3. **Planes** — catálogo de tipos de plan (pase diario, paquete de sesiones, mensual, trimestral, anual), precio
   histórico (cambiar el precio no debe afectar membresías ya vendidas).
4. **Membresías** — venta, renovación, congelamiento (con límite de días por plan), cancelación, historial completo
   por socio.
5. **Pagos** — registro manual de efectivo, transferencia, Yape, Plin o tarjeta, con número de operación y
   comprobante adjunto. Un pago registrado **nunca se edita ni se borra**: un error se corrige con un reverso.
   Recibo en PDF descargable, caja diaria por usuario de recepción.
6. **Alertas de vencimiento** — aviso automático unos días antes de vencer y al caer en mora, por email interno.
7. **Staff y entrenadores** — alta de personal, asignación de rol, especialidades y disponibilidad de los coaches.
8. **Clases** — calendario de clases recurrentes, aforo, reserva/cancelación con ventana, lista de espera con
   promoción automática, asistencia a clase.
9. **Rutinas y progreso** — plantillas de rutina, asignación de un coach a sus socios, registro de series/cargas,
   medidas corporales con histórico (peso, medidas, IMC).
10. **Inventario y venta rápida (opcional)** — productos, stock por movimientos, punto de venta en recepción que
    reutiliza el módulo de pagos.
11. **Dashboard y reportes** — KPIs del negocio (socios activos, altas/bajas, ingresos, retención, churn, horas
    pico), exportación en CSV, XLSX y PDF.
12. **Auditoría** — toda escritura relevante (alta, edición, borrado, pago, cambio de rol) queda registrada con
    actor, acción, entidad y diff de valores. Solo `ADMIN` la consulta.

## 4. Reglas de negocio no negociables

- Dinero siempre en enteros de céntimos (`PEN`), nunca en float.
- Un pago es un hecho contable inmutable; se reversa, no se edita.
- Dos membresías `ACTIVE` del mismo socio no pueden solaparse.
- Congelar una membresía extiende `endDate` exactamente por los días congelados, dentro del límite del plan.
- Reservar una clase sobre aforo lleno es imposible aunque lleguen 20 solicitudes a la vez (concurrencia real).
- Datos médicos y de contacto de emergencia son sensibles: solo `ADMIN`/`RECEPTION`, quedan fuera de exportaciones
  genéricas y su acceso se audita.
- Zona horaria de negocio: `America/Lima`. Moneda: `PEN`.

## 5. Restricciones duras del proyecto

- **Coste cero.** Nada de SaaS de pago, pasarela de pago con comisión/mensualidad, Auth0/Clerk, bases de datos
  gestionadas, librerías con licencia comercial.
- Todo self-hosted sobre Docker: Postgres, Redis, MinIO (S3 compatible), Mailpit para email de desarrollo, Caddy
  como reverse proxy en despliegue.
- Debe poder levantarse completo en Windows 11 + Docker Desktop con un solo `docker compose up -d --build`.

## 6. Fuera de alcance (por ahora)

- Pasarela de pago en línea / cobro con tarjeta en tiempo real.
- App móvil nativa para el socio.
- Multi-sede / multi-tenant.
- Facturación electrónica SUNAT.

## 7. Criterio general de éxito

El stack técnico y el detalle de **cómo** se construye cada pieza (arquitectura, convenciones, comandos) vive en
`CLAUDE.md` y `apps/*/CLAUDE.md`. El **plan de ejecución por fases y tareas** vive en `ROADMAP.md`, con su estado
vivo en `docs/progress/STATUS.md`.
