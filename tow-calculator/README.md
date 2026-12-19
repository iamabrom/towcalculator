# Tow Calculator (app)

React + TypeScript app built with [Vite](https://vite.dev). Deployed on Vercel.

Requires Node.js 24 (matches the Vercel build).

## Scripts

| Command           | What it does                                       |
| ----------------- | -------------------------------------------------- |
| `npm install`     | Install dependencies                               |
| `npm run dev`     | Start the dev server at http://localhost:5173      |
| `npm test`        | Run unit tests once (`npm run test:watch` to watch) |
| `npm run build`   | Type-check and build to `build/`                   |
| `npm run preview` | Serve the production build locally                 |

## Where things live

- `src/calc.ts` – all towing math (pure functions, no UI)
- `src/calc.test.ts` – tests for the math, including a worked example
- `src/Calculator.tsx` – the form, results, and printable report
- `public/` – static files (logo, favicon, manifest) served as-is
