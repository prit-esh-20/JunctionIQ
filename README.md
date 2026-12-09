# JunctionIQ — AI-Powered Adaptive Traffic Management Platform

JunctionIQ is a full-stack prototype combining a marketing experience, JWT-protected authentication, an operational traffic control dashboard, interactive analytics charts, and purposeful Three.js 3D/2D intersection visualizations.

## Honest Prototype Scope
- **Automatic emergency vehicle detection** is future scope; emergency priority is currently triggered manually by an operator with conflict-matrix safety validation.
- **No real-world city deployments** are claimed, and **no fabricated traffic reduction percentages** are presented.
- When physical CCTV feeds, ESP32/MQTT hardware, or the FastAPI backend are unavailable, the UI clearly labels all displayed figures as **Demonstration / Simulation Data**.

## Tech Stack
- **Frontend**: Next.js (App Router), React, TypeScript, Tailwind CSS v4, Framer Motion, Three.js + React Three Fiber + Drei, Recharts, React Hook Form + Zod, TanStack Query, Lucide React.
- **Backend**: Python, FastAPI, SQLAlchemy, Pydantic, PyJWT, WebSockets (`/ws/traffic`), PostgreSQL / SQLite support.

## Commands
### Frontend
```bash
npm install
npm run dev
# Verification:
npm run typecheck
npm run lint
npm run build
```

### Backend (FastAPI)
```bash
cd backend
python -m pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### Seeded Demo Operator (when FastAPI is running or offline demo fallback)
- **Email**: `operator@junctioniq.demo`
- **Password**: `JunctionIQ#2026`
