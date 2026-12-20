# Portfolio Website

Personal portfolio built with **React**, **Vite**, **TypeScript**, and **Tailwind CSS v4**, deployed to GitHub Pages.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:5173/PortFolio_web/](http://localhost:5173/PortFolio_web/) in your browser.

## Scripts

- `npm run dev` — Start Vite dev server
- `npm run build` — Build production bundle into `dist/` (fetches GitHub repos at build time via `GITHUB_TOKEN` if set, with automatic fallback)
- `npm run preview` — Preview the production build locally
- `npm run lint` — Run ESLint

## Deployment

Pushes to `main` or `master` trigger `.github/workflows/deploy.yml`, which builds `dist/` and deploys to GitHub Pages with SPA routing support (`public/404.html`).

If deploying to a user page (`<username>.github.io`) instead of a project subpath, set `VITE_BASE_PATH=/` during build.
