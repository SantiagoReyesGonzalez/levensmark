# Levensmark

Sitio oficial de **Levensmark** (*Comunidad · Propósito · Legado*), construido con **Astro 5**, **Tailwind CSS v4**, **TypeScript**, **Cloudflare Pages Functions** y **Cloudflare D1** (SQL relacional gratuito y siempre activo).

## Estructura del proyecto

- `src/data/`: Configuración centralizada de navegación (`site.ts`), evento activo (`event.ts`), experiencias (`experiences.ts`), los 4 pilares (`pillars.ts`) y equipo (`team.ts`).
- `src/components/`: Capítulos modulares de la landing (`Hero`, `ExperiencesRail`, `FullBleedStatement`, `PillarsShowcase`, `Manifesto`, `UpcomingEventBand`, `TeamSection`, `FinalCta`, `Header`, `Footer`).
- `src/pages/`: Home (`index.astro`), inscripción al evento (`evento.astro`), panel administrativo (`admin.astro`) y política de privacidad (`politica-privacidad.astro`).
- `db/schema.sql`: Esquema SQL multi-evento (`events`, `registrations`, `community_subscribers`).
- `functions/api/`: Endpoints serverless (`POST /api/register`, `POST /api/subscribe`, `/api/admin/login`, `/api/admin/logout`, `GET/DELETE /api/admin/registrations`).

## Desarrollo local

> En PowerShell con políticas restrictivas de scripts, utiliza `npm.cmd` y `npx.cmd`.

```powershell
# 1. Instalar dependencias
npm.cmd install

# 2. Crear .dev.vars local (no se sube a git) con la clave del panel /admin
# ADMIN_PASSWORD=TuClaveSegura
# ADMIN_SESSION_SECRET=tu-secreto-largo

# 3. Verificar tipos y compilar
npx.cmd astro check
npm.cmd run build

# 4. Inicializar base de datos local Cloudflare D1
npx.cmd wrangler d1 execute levensmark-db --local --file=./db/schema.sql

# 5. Levantar sitio + API + D1 local en http://127.0.0.1:8788
npx.cmd wrangler pages dev dist --port 8788
```

## Despliegue en producción (Cloudflare Pages + D1)

1. Crea la base de datos en Cloudflare:
   ```powershell
   npx.cmd wrangler d1 create levensmark-db
   ```
2. Copia el `database_id` generado dentro de `wrangler.toml`.
3. Ejecuta el esquema en producción:
   ```powershell
   npx.cmd wrangler d1 execute levensmark-db --remote --file=./db/schema.sql
   ```
4. Configura los secretos en Cloudflare Pages (Dashboard → Settings → Environment variables o vía Wrangler):
   ```powershell
   npx.cmd wrangler pages secret put ADMIN_PASSWORD --project-name levensmark
   npx.cmd wrangler pages secret put ADMIN_SESSION_SECRET --project-name levensmark
   ```
5. Conecta el repositorio `SantiagoReyesGonzalez/levensmark` en **Cloudflare Pages** con:
   - Build command: `npm run build`
   - Build output directory: `dist`
   - Binding D1: `DB` -> `levensmark-db`
   - Dominio personalizado: `levensmark.com`
