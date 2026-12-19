# ADAPTIX

ADAPTIX is an interactive local supply-chain decision prototype for a 20-store Egyptian grocery chain.

## Run locally

```powershell
npm install
npm run dev
```

Open `http://localhost:5173`. The Express API runs on `http://localhost:3001`.
Use the theme control in the top bar to switch between Light and Dark mode; the choice is saved in browser storage.

## GitHub Pages demo

This repository includes a GitHub Actions workflow at `.github/workflows/pages.yml`.
After pushing to the `main` branch, enable **Settings → Pages → Build and deployment → GitHub Actions**.
The deployment URL will appear in the workflow run and in the Pages settings.

The public Pages demo is a frontend-only prototype. Demo session, onboarding and workflow state use
the browser's local storage; the Express JSON API is available only when running the project locally.
Do not use real company data or credentials in the public demo.

## Demo account

- Email: `manager@cairofoods.demo`
- Password: `demo123`

Password credentials are demo-only and are not stored in frontend source code.

## Reset demo state

Remove `adaptix_session` and `adaptix_onboarded` from browser local storage, then reload.
API state is stored in `data/adaptix.json`.

## Scripts

- `npm run dev` — Vite and local API
- `npm run server` — API only
- `npm run build` — type-check and production build
- `npm run lint` — Oxlint
- `npm run preview` — preview production build
