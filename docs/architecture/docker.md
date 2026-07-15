# Syntrix Docker Infrastructure

## Services

- PostgreSQL (5432)
- TimescaleDB (5433)
- Redis (6379)
- Adminer (8080)
- Twin Engine (7001)
- UDM (7002)
- Ingestion (7003)
- Identity (7004)
- UI (3000)

## Commands

docker compose up -d --build
docker compose down
docker ps
docker logs <service>
