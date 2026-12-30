# Al Madar

Arabic-first news publishing development project built with React, TypeScript, Vite, Tailwind, Express, PostgreSQL and Prisma.

## Run locally

Install Node.js 22+ and PostgreSQL. Create an empty database named `almadar`, then run in PowerShell.

```powershell
npm install
Copy-Item .env.example .env
# Edit DATABASE_URL in .env to match your local database.
npm run db:generate
npx prisma migrate deploy
npm run db:seed
npm run dev
```

Open the Vite URL printed in the terminal. The API listens on 127.0.0.1:3001. The seed is repeatable and creates illustrative stories, categories, tags and an editorial author.

The footer links to the local editorial workspace at `/editor`. It provides a dashboard, article and category management, rich text, scheduling, tags and image and video URL fields. Scheduled stories become visible when their publication time arrives.

## API

- `GET /api/home` returns published stories, categories and popular stories.
- `GET /api/categories` lists ordered categories.
- `GET /api/articles` accepts `q`, `category`, `from`, `to` and `page`. Dates use YYYY-MM-DD.
- `GET /api/articles/:slug` returns a story, related stories and adjacent stories.
- `POST /api/newsletter` accepts a JSON `email` field.
- `GET /sitemap.xml` and `GET /robots.txt` provide crawler resources.
- Local development endpoints under `/api/editor` provide overview, article and category operations.

## Build and deployment

Run `npm run build` to type-check and build the frontend. Set `NODE_ENV=production`, `DATABASE_URL` and `PUBLIC_URL` in the service environment, apply migrations with `npx prisma migrate deploy`, and run `npm start`. The Express process serves the built frontend and API on its configured port.

## Current limitations

The editorial endpoints are available only outside production mode. This project does not yet include account authentication, role management, an upload library, audit logging, newsletter delivery, push notifications or AI assistance. Article metadata is currently rendered in the browser, so server-rendered social previews and search indexing remain incomplete. Images in the sample content are remote Unsplash URLs and require internet access. No PostgreSQL instance was available for end-to-end verification in this workspace.

The local editorial workspace has no account controls. Keep it on a trusted local machine. The project needs further work before production use.

## Design

The requested Apple design skill is installed in `.agents/skills/apple-design`. The interface uses clear hierarchy, responsive layouts, visible focus indicators and reduced-motion support. Measured text contrast includes 15.94:1 for light primary text, 6.29:1 for light secondary text, 15.54:1 for dark primary text and 9.36:1 for dark secondary text.

