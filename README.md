# AI Safety Manager

An occupational Health, Safety & Environment (HSE) intelligence platform built for UAE and GCC construction operations, aligned with ISO 45001, Abu Dhabi OSHAD CoP, and Dubai Municipality Code workflows.

## Screenshots

### Site Risk Overview & Executive Dashboard
Live site risk gauge, KPI metrics (active permits, open incidents, overdue actions, HSE score), contractor risk overview, and interactive site risk calibrator.

![Site Risk Overview & Dashboard](docs/screenshots/dashboard.png)

### PTW Permits Hub & SIMOPS Conflict Auditor
Request and manage Permit-to-Work (PTW) records alongside an automated space-time overlap auditor that detects spatial/trade conflicts between concurrent high-risk activities.

![PTW Permits Hub](docs/screenshots/permits-hub.png)

### RAMS / JSA Generator
Draft task-specific Risk Assessments and Method Statements (RAMS) using Gulf civil work templates with initial vs. residual risk ratings, identified hazards, and engineering/administrative controls.

![RAMS / JSA Generator](docs/screenshots/rams-generator.png)

### Incident Forensics & CAPA Analyzer
Log near-misses and safety observations with photo attachments, classify contributing vectors (human, equipment, environment, systemic management), and generate corrective/preventive actions.

![Incident Forensics & CAPA Analyzer](docs/screenshots/incidents-forensics.png)

### Go-Live & Client Onboarding
Built-in system readiness checklist, dry-run stress tests (PTW overlap blocking, expired permit check, incident escalation), and step-by-step client onboarding workflow.

![Go-Live & Onboarding](docs/screenshots/go-live-onboarding.png)

## Key Features

- **Site Risk Scoring & Calibration**: Dynamic 0–100 site risk scoring with interactive sliders and deterministic fallback analytics when external AI APIs are rate-limited or unavailable.
- **Permit-to-Work (PTW) Intelligence**: Create, approve, suspend, and close PTWs across site zones, plus automated SIMOPS spatial conflict detection.
- **RAMS / JSA Authoring**: Compile structured Risk Assessments & Method Statements tailored to work scope, ambient site conditions, and UAE/GCC compliance guidelines.
- **Incident Forensics & CAPA**: Log field observations, run root-cause and ISO factor classification, and track immediate corrective actions and long-term CAPA plans.
- **Interactive HSE Command Center**: Expandable sidebar categories, mobile-responsive navigation, Alerts & Escalations drawer, Corrective Actions tracker, Live Site Map view, Settings panel, and an AI Safety Assistant chat modal.
- **Go-Live Readiness & Onboarding**: Real-time compliance readiness checks, interactive dry-run safety simulations, and a multi-step onboarding wizard.

## Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Lucide React, Motion
- **Backend**: Node.js, Express 4 (`server.ts`), Vite 6
- **AI Integration**: `@google/genai` (server-side proxy endpoints under `/api/*` with deterministic fallbacks)

## Getting Started

### Prerequisites

- Node.js 18+
- npm

### Environment Variables

Create a `.env` file in the project root based on `.env.example`:

```env
GEMINI_API_KEY="your_gemini_api_key"
APP_URL="http://localhost:3000"
```

### Installation & Development

```bash
npm install
npm run dev
```

The application and API server run together on `http://localhost:3000`.

### Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the Express + Vite development server on port 3000 |
| `npm run lint` | Run TypeScript type checking (`tsc --noEmit`) |
| `npm run build` | Build the frontend (`dist/`) and bundle the server (`dist/server.cjs`) |
| `npm start` | Start the production server from `dist/server.cjs` |
