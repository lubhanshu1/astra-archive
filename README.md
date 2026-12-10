# ASTRA Archive

ASTRA Archive is an interactive digital museum for spacecraft, rockets, landers, probes, space telescopes and orbital infrastructure. It includes a 3D artifact viewer, a searchable archive, a mission index, a research workspace, a timeline, an engineering lab and a live-data dashboard.

## Stack

- Next.js 16, React 19 and TypeScript
- Tailwind CSS 4
- Three.js, React Three Fiber and Drei
- next-intl (English and Hindi route prefixes)
- Zustand and TanStack Query
- Prisma 7 with PostgreSQL support

## Local development

Requirements: Node.js 20 or newer and npm.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. The locale proxy routes page requests to the English or Hindi version.

## Environment variables

- `NASA_API_KEY` — optional for Mission Control. Without it, the API uses NASA's rate-limited `DEMO_KEY`.
- `DATABASE_URL` — PostgreSQL connection string for database-backed work.
- `DIRECT_URL` — optional direct PostgreSQL connection string for Prisma CLI operations; defaults to `DATABASE_URL`.

The public archive, mission index, discovery page and research workspace use the bundled archive dataset and do not require a configured PostgreSQL database. Database administration commands such as `npm run db:push` do require a real PostgreSQL connection.

Never commit `.env.local`, API keys, database passwords or other credentials. A NASA key that was previously committed to a public repository should be revoked/rotated in the NASA API account and replaced in the deployment environment.

## Useful commands

```bash
npm run dev
npm run lint
npm run build
npm start
npm run db:push
```

## Main routes

- `/en` and `/hi` — home
- `/[locale]/archive` — artifact catalogue
- `/[locale]/artifacts/[id]` — artifact detail and 3D viewer
- `/[locale]/missions` — mission index derived from archive data
- `/[locale]/timeline` — historical timeline
- `/[locale]/research` — filters, knowledge graph, analytics and CSV export
- `/[locale]/discoveries` — local research notes
- `/[locale]/mission-control` — ISS, launch, APOD and near-Earth-object feeds
- `/[locale]/lab` — orbital and mission planning educational tools
- `/[locale]/map` — simulated solar-system map

Mission Control requests are proxied through server routes so the NASA API key is not shipped to the browser.

## Deploy on Vercel

Import this repository into Vercel with the project root set to `.`, framework set to Next.js (auto-detected), and the standard `npm run build` build command. Add `NASA_API_KEY` as a server-side environment variable if a personal NASA API quota is needed. Database environment variables are only needed for database-backed features and Prisma CLI tasks.
