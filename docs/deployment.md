# Syntrix — Deployment Guide

This guide covers three deployment paths:

1. **Docker Compose** — local/single-host deployment  
2. **Kubernetes** — production deployment  
3. **CI/CD Pipeline** — automated build + deploy  

---

## 1. Docker Compose Deployment

### 1a. Prerequisites

- Docker 24+ with Docker Compose v2
- 4GB+ RAM

### 1b. Deploy

```bash
# Build and start all services
docker compose up -d --build

# Verify all containers are healthy
docker ps

# Check logs
docker logs syntrix-twin-engine
docker logs syntrix-ui
```

### 1c. Service URLs

| Service | URL |
|---|---|
| UI | http://localhost:3000 |
| Twin Engine API | http://localhost:7001 |
| UDM API | http://localhost:7002 |
| Ingestion API | http://localhost:7003 |
| Identity API | http://localhost:7004 |
| Adminer (DB UI) | http://localhost:8080 |

### 1d. Management

```bash
# Stop
docker compose down

# Stop + remove volumes (data loss!)
docker compose down -v

# Restart a single service
docker compose restart twin-engine

# Scale a service
docker compose up -d --scale twin-engine=3
```

---

## 2. Kubernetes Deployment

### 2a. Prerequisites

- Kubernetes cluster (minikube, kind, EKS, AKS, GKE)
- `kubectl` CLI configured
- NGINX Ingress Controller installed
- Container registry access (GHCR, Docker Hub)

### 2b. Build and push images

```bash
# Build images
docker build -t syntrix/twin-engine:latest -f src/services/operate/twin-engine-service/Dockerfile .
docker build -t syntrix/udm-service:latest -f src/services/design/udm-service/Dockerfile .
docker build -t syntrix/ingestion-service:latest -f src/services/build/ingestion-service/Dockerfile .
docker build -t syntrix/identity-service:latest -f src/services/plan/identity-service/Dockerfile .
docker build -t syntrix/ui-service:latest -f src/ui/Dockerfile .

# Push to registry
docker push syntrix/twin-engine:latest
docker push syntrix/udm-service:latest
docker push syntrix/ingestion-service:latest
docker push syntrix/identity-service:latest
docker push syntrix/ui-service:latest
```

> **Note:** If using GHCR, the image names will be `ghcr.io/<owner>/syntrix/<service>:<tag>`.

### 2c. Deploy manifests

```bash
# Create namespace
kubectl apply -f tools/k8s/namespace.yaml

# Apply secrets (edit first for production!)
kubectl apply -f tools/k8s/secrets.yaml

# Deploy infrastructure
kubectl apply -f tools/k8s/postgres.yaml
kubectl apply -f tools/k8s/timescaledb.yaml
kubectl apply -f tools/k8s/redis.yaml

# Deploy services
kubectl apply -f tools/k8s/identity-service.yaml
kubectl apply -f tools/k8s/udm-service.yaml
kubectl apply -f tools/k8s/ingestion-service.yaml
kubectl apply -f tools/k8s/twin-engine.yaml
kubectl apply -f tools/k8s/ui-service.yaml

# Deploy ingress + monitoring
kubectl apply -f tools/k8s/ingress.yaml
kubectl apply -f tools/k8s/monitoring.yaml
```

Alternatively, apply everything at once:

```bash
kubectl apply -f tools/k8s/
```

### 2d. Verify deployment

```bash
# Check all pods
kubectl get pods -n syntrix

# Check services
kubectl get svc -n syntrix

# Check logs
kubectl logs -n syntrix deployment/twin-engine

# Port-forward to local
kubectl port-forward -n syntrix svc/ui-service 3000:3000
kubectl port-forward -n syntrix svc/prometheus 9090:9090
kubectl port-forward -n syntrix svc/grafana 3001:3000
```

### 2e. Update / rollback

```bash
# Update image
kubectl set image deployment/twin-engine twin-engine=syntrix/twin-engine:v2 -n syntrix

# Check rollout status
kubectl rollout status deployment/twin-engine -n syntrix

# Rollback
kubectl rollout undo deployment/twin-engine -n syntrix
```

### 2f. Scaling

```bash
# Horizontal scaling
kubectl scale deployment/twin-engine --replicas=5 -n syntrix
kubectl scale deployment/ui-service --replicas=3 -n syntrix
```

---

## 3. CI/CD Pipeline (GitHub Actions)

### 3a. Pipeline stages

The `.github/workflows/deploy.yml` pipeline runs on every push to `main`/`develop`:

```
push → lint → test → build (5 images) → push to GHCR → deploy to K8s
```

### 3b. Required GitHub secrets

| Secret | Purpose |
|---|---|
| `GITHUB_TOKEN` | Auto-provided by GitHub for image push |
| `KUBECONFIG` | Base64-encoded kubeconfig for the target cluster |

### 3c. Add KUBECONFIG secret

```bash
# Encode your kubeconfig
base64 ~/.kube/config > kubeconfig.b64

# Add as GitHub secret:
# Settings → Secrets and variables → Actions → New repository secret
# Name: KUBECONFIG
# Value: (contents of kubeconfig.b64)
```

---

## 4. Production Considerations

### 4a. Before production

- Change all default passwords/keys in `tools/k8s/secrets.yaml`
- Use a managed PostgreSQL/TimescaleDB (AWS RDS, Azure) instead of StatefulSets
- Configure TLS on the ingress
- Set resource limits on deployments
- Add persistent volume storage classes for production

### 4b. Monitoring

Prometheus + Grafana are deployed with the cluster:

| Service | URL | Credentials |
|---|---|---|
| Prometheus | `port-forward svc/prometheus 9090:9090` | — |
| Grafana | `port-forward svc/grafana 3001:3000` | admin / syntrix |

Prometheus scrapes:
- `twin-engine:7001` — service health
- `udm-service:7002` — service health
- `ingestion-service:7003` — service health
- `identity-service:7004` — service health

### 4c. Backup strategy

PostgreSQL + TimescaleDB backups:

```bash
# Manual backup (Docker)
docker exec syntrix-postgres pg_dump -U syntrix syntrix > backup.sql
docker exec syntrix-timescaledb pg_dump -U syntrix telemetry > telemetry_backup.sql

# Manual restore (Docker)
cat backup.sql | docker exec -i syntrix-postgres psql -U syntrix syntrix
```

### 4d. Environment variables

| Service | Variable | Default |
|---|---|---|
| All | `POSTGRES_URL` | `postgresql://syntrix:syntrix@postgres:5432/syntrix` |
| Twin Engine | `REDIS_URL` | `redis://redis:6379` |
| Twin Engine | `PORT` | `7001` |
| Ingestion | `TIMESCALE_URL` | `postgresql://syntrix:syntrix@timescaledb:5432/telemetry` |
| Ingestion | `REDIS_HOST` | `redis` |
| Identity | `JWT_SECRET` | From K8s secret |
| UI | `API_GATEWAY_URL` | `http://localhost:7001` |

---

## 5. Quick Reference — Full Deployment Checklist

```
✅ 1. docker compose up -d --build  (or kubectl apply -f tools/k8s/)
✅ 2. Verify: curl localhost:7001/health, :7002/health, :7003/health, :7004/health
✅ 3. Open UI: http://localhost:3000
✅ 4. Register user + login (identity on 7004)
✅ 5. Create UDM entity (udm on 7002)
✅ 6. Ingest telemetry (ingestion on 7003)
✅ 7. Trigger compute (POST /compute/:assetId on 7001)
✅ 8. Verify twin state, KPIs, lifecycle, alerts, dashboard
✅ 9. Monitoring: Prometheus + Grafana