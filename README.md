# Arjun Sankar SS · portfolio

React (Vite) front end, Node/Express API, Autodesk Platform Services viewer for real BIM models.

## What is in it

- Pages: Home, Work, project case studies, Digital twin demo, Speaking, About, Contact.
- `src/components/ApsViewer.tsx` loads the APS Viewer v7 and streams translated Revit models.
- `src/components/FallbackTwin.tsx` is a Three.js building shown when a model has no URN yet, so the site never shows an empty box.
- `server/index.js`
  - `GET /api/config` tells the front end which models are live
  - `GET /api/token` returns a viewer-only (`viewables:read`) APS token; the client secret never leaves the server
  - `GET /api/sensors/stream` streams simulated IoT readings over server-sent events
- All text lives in `src/data/content.ts`.

## Run locally

```bash
npm install
cp .env.example .env   # add APS keys and URNs
npm run dev            # web on http://localhost:5173, API on :8080
```

## Put your real models in

1. In aps.autodesk.com, open your app (the one used by the KTU dashboard) and copy its Client ID and Secret into `.env`.
2. Use the base64 URNs of models you already translated (the KTU dashboard uses one). Set `APS_URN_KTU_TWIN`, `APS_URN_KTU_CAD2BIM`, `APS_URN_HANGER_DEMO`.
3. To colour real elements on the twin page by sensor health, put each sensor's Revit `dbId` in `server/models.js` under `sensorDbIds`, for example `{ 'AHU-KTU-01': 1234 }`.

## Deploy

### GitHub Pages (automatic)

Every push to `main` runs `.github/workflows/deploy.yml`, which type-checks, builds and publishes the site to
`https://arjunsankarss16-svg.github.io/portfolio/`. Check progress in the repo's **Actions** tab.

To update the site: edit files (text lives in `src/data/content.ts`), commit, push. That's it.

GitHub Pages only hosts static files, so on its own the site shows the built-in study model. To show the real KTU
models, also run the Node API on Render (below), then in GitHub go to Settings > Secrets and variables > Actions >
Variables and add `API_BASE` = your Render URL (for example `https://arjun-portfolio.onrender.com`). Push again or
re-run the workflow.

### Render (Node API + full site)

1. In Render, New > Blueprint, pick this repo. `render.yaml` sets build and start commands.
2. Enter `APS_CLIENT_ID` and `APS_CLIENT_SECRET` from the APS app that uploaded the KTU models.
3. `ALLOWED_ORIGINS` already lets the GitHub Pages site call the API.
4. Optional: add your own domain under Settings > Custom domains.

The free Render plan sleeps after inactivity, so the first visit can take 30 to 60 seconds.
