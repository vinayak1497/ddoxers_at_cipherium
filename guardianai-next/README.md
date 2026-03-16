# GuardianAI Backend Orchestration Layer

Production-grade Next.js 14 (App Router) architecture that converts static GuardianAI frontend screens into a dynamic cybersecurity platform.

## Stack

- Next.js 14 + TypeScript + App Router
- TanStack Query polling for dashboard status
- SSE stream for Emergency Room live logs
- Supabase PostgreSQL + Supabase Auth (JWT)
- Gemini 1.5 Pro API integration for analyst coaching text
- n8n webhook bridge for phishing telemetry

## Setup

1. Install dependencies:

```bash
npm install
```

2. Copy environment file:

```bash
cp .env.example .env.local
```

3. Run the development server:

```bash
npm run dev
```

4. Open:

```text
http://localhost:3000
```

## Supabase Schema

Run SQL from:

- `supabase/schema.sql`

## API Surface

### n8n Bridge

- `POST /api/v1/telemetry`
	- Receives phishing telemetry JSON from n8n
	- Maps VirusTotal verdict + URLScan report to Live Inbox Sentry rows
	- Computes rolling baseline and 2.5 sigma spike detection
	- Triggers Protocol Gamma 4 on threat

### Real-Time / Polling

- `GET /api/v1/status`
	- Query-polled dashboard summary
- `GET /api/v1/emergency/stream`
	- SSE event stream used by Emergency Room

### Interactive Action Routes

- `POST /api/v1/actions/analyze`
- `POST /api/v1/actions/coach-explanation`
- `POST /api/v1/actions/remediate`
- `POST /api/v1/actions/isolate-ip`

### Simulation Lab Backend

- `GET /api/v1/simulations`
- `POST /api/v1/simulations`
- `GET /api/v1/simulations/:id`
- `PATCH /api/v1/simulations/:id`
- `DELETE /api/v1/simulations/:id`
- `POST /api/v1/simulations/quick-assign`

### Score API

- `GET /api/v1/security-score/:userId`

## Security Notes

- JWT Bearer token expected for protected routes.
- n8n webhook origin can be locked with `N8N_SHARED_SECRET` header check.
- All AI responses include human-in-the-loop disclaimer text.

## Score Algorithm

- Start score at `100`
- Deduct `10` for each weak password
- Deduct `20` for each dark-web leak

## Behavioral Baseline Logic

- Rolling average from historical throughput samples
- Standard deviation computed per sample window
- Flag anomaly if incoming throughput > `mean + 2.5 * stddev`
- Generate Gemini explanation for flagged spikes
