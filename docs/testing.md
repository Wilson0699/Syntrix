# Syntrix — Testing Guide

This guide covers how to test the Syntrix platform locally, via Docker, and with the API.

---

## 1. Prerequisites

| Tool | Required | Version |
|---|---|---|
| Node.js | Yes | 18+ |
| npm | Yes | 9+ |
| Docker | For Docker testing | 24+ |
| Docker Compose | For Docker testing | 2.x |
| kubectl | For K8s testing | 1.28+ |

---

## 2. Local Development (no Docker)

### 2a. Start dependencies (PostgreSQL, TimescaleDB, Redis locally)

You need PostgreSQL + TimescaleDB + Redis running. The simplest way is Docker:

```bash
docker compose up -d postgres timescaledb redis adminer
```

This starts:
- PostgreSQL on `localhost:5432` (user: `syntrix`, password: `syntrix`, db: `syntrix`)
- TimescaleDB on `localhost:5433` (user: `syntrix`, password: `syntrix`, db: `telemetry`)
- Redis on `localhost:6379`
- Adminer on `http://localhost:8080`

### 2b. Run database migrations

Each service has its own migrations. Run them per service:

```bash
# Twin Engine Service (6 migrations)
cd src/services/operate/twin-engine-service
npm install
node utils/migrate.js

# UDM Service (7 migrations)
cd src/services/design/udm-service
npm install
node utils/migrate.js

# Identity Service (2 migrations)
cd src/services/plan/identity-service
npm install
node utils/migrate.js

# Ingestion Service (3 migrations)
cd src/services/build/ingestion-service
npm install
node utils/migrate.js
```

### 2c. Start services

Start each service in a separate terminal:

```bash
# Terminal 1 — Identity (port 7004)
cd src/services/plan/identity-service
npm start

# Terminal 2 — UDM (port 7002)
cd src/services/design/udm-service
npm start

# Terminal 3 — Ingestion (port 7003)
cd src/services/build/ingestion-service
npm start

# Terminal 4 — Twin Engine (port 7001)
cd src/services/operate/twin-engine-service
npm start

# Terminal 5 — UI (port 3000)
cd src/ui
npm install
npm run dev
```

### 2d. Verify services

Check health endpoints:

```bash
curl http://localhost:7001/health   # twin-engine ok
curl http://localhost:7002/health   # udm-service ok
curl http://localhost:7003/health   # ingestion-service ok
curl http://localhost:7004/health   # identity ok
```

Open the UI at **http://localhost:3000**

---

## 3. Docker Testing (full stack)

### 3a. Build and start everything

```bash
docker compose up -d --build
```

This builds and starts all containers:
- `syntrix-postgres` (5432)
- `syntrix-timescaledb` (5433)
- `syntrix-redis` (6379)
- `syntrix-adminer` (8080)
- `syntrix-identity-service` (7004)
- `syntrix-udm-service` (7002)
- `syntrix-twin-engine` (7001)
- `syntrix-ingestion-service` (7003)
- `syntrix-ui` (3000)

### 3b. Check container status

```bash
docker ps
```

All containers should be `Up` (healthy/running)

### 3c. View logs

```bash
docker logs syntrix-twin-engine
docker logs syntrix-udm-service
docker logs syntrix-ingestion-service
docker logs syntrix-identity-service
docker logs syntrix-ui
```

---

## 4. API Testing

### 4a. Identity Service (port 7004)

**Register a user:**

```bash
curl -X POST http://localhost:7004/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@syntrix.io","password":"test1234","role":"admin"}'
```

**Login:**

```bash
curl -X POST http://localhost:7004/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@syntrix.io","password":"test1234"}'
```

Returns `accessToken` and `refreshToken`. Save the access token.

**Get current user:**

```bash
curl http://localhost:7004/auth/me \
  -H "Authorization: Bearer <ACCESS_TOKEN>"
```

**Password reset:**

```bash
# Request reset token
curl -X POST http://localhost:7004/auth/forgot-password \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@syntrix.io"}'

# Reset password with token
curl -X POST http://localhost:7004/auth/reset-password \
  -H "Content-Type: application/json" \
  -d '{"token":"<RESET_TOKEN>","new_password":"newpass123"}'
```

**Email verification:**

```bash
# Generate verification token (requires auth)
curl -X POST http://localhost:7004/auth/send-verification \
  -H "Authorization: Bearer <ACCESS_TOKEN>"

# Verify email
curl -X POST http://localhost:7004/auth/verify-email \
  -H "Content-Type: application/json" \
  -d '{"token":"<VERIFICATION_TOKEN>"}'
```

### 4b. UDM Service (port 7002)

**Create an asset:**

```bash
curl -X POST http://localhost:7002/udm/asset \
  -H "Content-Type: application/json" \
  -d '{"id":"asset-001","name":"Pump 1","type":"pump","facility_id":"facility-001"}'
```

**Get latest version:**

```bash
curl http://localhost:7002/udm/asset/asset-001
```

**Update asset (creates a new version):**

```bash
curl -X PUT http://localhost:7002/udm/asset/asset-001 \
  -H "Content-Type: application/json" \
  -d '{"name":"Pump 1 Updated","type":"pump"}'
```

**Get version history:**

```bash
curl http://localhost:7002/udm/asset/asset-001/versions
```

**Search:**

```bash
curl "http://localhost:7002/udm/search?q=pump"
```

**Validation:**

```bash
curl -X POST http://localhost:7002/udm/validate \
  -H "Content-Type: application/json" \
  -d '{"entity_type":"asset","payload":{"name":"Missing Type"}}'
# Expect: {"valid":false,"errors":["Missing required field: type"]}
```

**Graph queries:**

```bash
curl http://localhost:7002/udm/graph
curl http://localhost:7002/udm/graph/asset/neighbors
curl "http://localhost:7002/udm/graph/path?from=signal&to=facility"
curl http://localhost:7002/udm/graph/asset/dependencies
```

### 4c. Ingestion Service (port 7003)

**Ingest telemetry:**

```bash
curl -X POST http://localhost:7003/ingest/telemetry \
  -H "Content-Type: application/json" \
  -d '{"asset_id":"asset-001","signal_id":"temperature","value":72.5,"ts":"2026-08-02T08:00:00Z"}'
```

**Batch ingest:**

```bash
curl -X POST http://localhost:7003/ingest/batch \
  -H "Content-Type: application/json" \
  -d '{"records":[
    {"asset_id":"asset-001","signal_id":"temperature","value":72.1,"ts":"2026-08-02T08:01:00Z"},
    {"asset_id":"asset-001","signal_id":"temperature","value":72.8,"ts":"2026-08-02T08:02:00Z"}
  ]}'
```

**Ingest event:**

```bash
curl -X POST http://localhost:7003/ingest/event \
  -H "Content-Type: application/json" \
  -d '{"asset_id":"asset-001","type":"alarm","severity":"high","message":"Temperature high","ts":"2026-08-02T08:00:00Z"}'
```

### 4d. Twin Engine Service (port 7001)

**Create first twin state (via API):**

```bash
curl -X POST http://localhost:7001/compute/asset-001
# Returns null if twin not found yet — need to trigger via ingestion-hook or create state
```

**Trigger compute from ingestion:**

```bash
curl -X POST http://localhost:7001/ingestion-hook/asset-001
```

**Get twin state:**

```bash
curl http://localhost:7001/twin/asset-001
```

**Get KPI history:**

```bash
curl "http://localhost:7001/twin/asset-001/kpis?limit=50"
```

**Get lifecycle:**

```bash
curl http://localhost:7001/twins/asset-001/lifecycle
```

**Get lifecycle events:**

```bash
curl http://localhost:7001/twins/asset-001/lifecycle/events
```

**Transition lifecycle (admin):**

```bash
curl -X POST http://localhost:7001/twins/asset-001/lifecycle/transition \
  -H "Content-Type: application/json" \
  -d '{"target_state":"active","reason":"admin"}'
```

**List twins by state:**

```bash
curl "http://localhost:7001/twins?state=active"
```

**Get active alerts:**

```bash
curl http://localhost:7001/alerts/active
```

**Create an automation rule:**

```bash
curl -X POST http://localhost:7001/automation/rules \
  -H "Content-Type: application/json" \
  -d '{
    "twin_id":"asset-001",
    "name":"Notify on offline",
    "trigger_type":"lifecycle",
    "trigger_match":"offline",
    "action_type":"notify",
    "action_payload":{"message":"Twin went offline!"},
    "cooldown_seconds":60
  }'
```

**Create an orchestration:**

```bash
curl -X POST http://localhost:7001/orchestrations \
  -H "Content-Type: application/json" \
  -d '{
    "name":"Startup Sequence",
    "trigger_type":"manual",
    "steps":[
      {"id":"step-1","twin_id":"asset-001","action":{"type":"set_state","payload":{"state":"active"}},"next":["step-2"]},
      {"id":"step-2","twin_id":"asset-002","action":{"type":"notify","payload":{"message":"Asset 1 started"}},"next":[]}
    ]
  }'
```

**Execute orchestration:**

```bash
curl -X POST http://localhost:7001/orchestrations/<ORCH_ID>/execute \
  -H "Content-Type: application/json" \
  -d '{"twin_id":"asset-001"}'
```

**Get dashboard KPI data:**

```bash
curl http://localhost:7001/dashboard/kpi
```

### 4e. UI (port 3000)

Open **http://localhost:3000** and test:

1. **KPI Dashboard** — fleet health heatmap, top risk twins, 24h trend chart, active alerts
2. **Twin Dashboard** — select a twin, view KPI indicators, lifecycle, telemetry charts
3. **Admin Console** — twin list table, filter by state, admin actions, alert panel, automation rules
4. **Automation** — create/edit/simulate automation rules
5. **Orchestration** — create/workflows, DAG view, run history, playback
6. **UDM Explorer** — browse UDM entities
7. **UDM Admin** — search, model detail, validation rules, D3 graph

---

## 5. Automated Tests

Run tests for individual services:

```bash
# UDM tests
cd src/services/design/udm-service
npm test

# Ingestion tests
cd src/services/build/ingestion-service
npm test
```

---

## 6. Troubleshooting

| Symptom | Fix |
|---|---|
| Service can't connect to Postgres | Check `docker compose ps` and ports are mapped. Verify `POSTGRES_URL` env var. |
| Redis connection refused | Verify Redis is running: `docker ps \| grep redis`. Check `REDIS_URL` env. |
| Migrations fail | Run migration scripts separately with `node utils/migrate.js` in each service dir. |
| UI shows blank page | Check `npm run dev` output. Verify backend services are running (curl /health). |
| WebSocket not connecting | Check browser console. Twin Engine must be reachable on port 7001. |
| Timeline/charts empty | Compute must run on twins first. POST `/compute/:assetId` or wait for the 60s scheduler. |