# Chraka AI Dashboard

The Chraka AI client dashboard for health records, doctors, OP booking, AI support, family records, care history, plans and issue reporting.

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. The root route opens the dashboard at `/dashboard`.

## App routes

- `/dashboard` — client dashboard
- `/api/ai/ask` — server-side MedGemma request adapter
- `/founders/reports` — founders issue reports

## Service status

This repository is a product prototype. Authentication, cloud record storage, OCR, and production AI credentials are not connected. Uploaded files and dashboard changes currently stay in the browser session or local browser storage. The sample PDFs and seeded records are illustrative only. Do not upload or enter real patient information in this deployment.

To enable the AI adapter in a development environment, configure `MEDGEMMA_BASE_URL`, `MEDGEMMA_MODEL`, and optionally `MEDGEMMA_API_KEY` in an ignored `.env.local` file. Never commit credentials or point a public deployment at a private local model server.
