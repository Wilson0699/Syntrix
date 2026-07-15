# Syntrix Microservice Architecture

## Service Locations

- Twin Engine Service → src/services/operate/twin-engine-service
- UDM Service → src/services/design/udm-service
- Ingestion Service → src/services/build/ingestion-service
- Identity Service → src/services/plan/identity-service
- UI Service → src/ui

## Core Logic Mapping

- src/core/twin-engine → used by twin-engine-service
- src/core/udm → used by udm-service
- src/core/ingestion → used by ingestion-service
- src/core/identity → used by identity-service

## Docker Integration

Each service contains:

- Dockerfile
- package.json
- index.js

docker-compose.yml builds these services and connects them to:

- PostgreSQL
- TimescaleDB
- Redis
