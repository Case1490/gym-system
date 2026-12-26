# GymCore

Sistema de gestión integral para gimnasios. Monorepo TypeScript, 100% Docker, coste 0 en licencias.

Requerimiento completo: `docs/context/REQUIREMENTS.md`. Plan de ejecución: `ROADMAP.md` y `docs/progress/`.
Reglas de desarrollo: `CLAUDE.md`. Roles y delegación: `AGENTS.md`.

## Arranque en desarrollo

```bash
cp .env.example .env            # editar secretos locales
pnpm install
docker compose up -d --build    # postgres, redis, minio, mailpit, api, web, caddy
pnpm dev                        # turbo: api + web en watch
```

## Comandos principales

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm verify                     # lint + typecheck + test — gate obligatorio antes de PR
pnpm build
```

Ver `CLAUDE.md` §6 para comandos de base de datos, build de producción y despliegue.
