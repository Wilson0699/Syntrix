# UDM Versioning

This document defines the canonical versioning model for UDM v1.0.
It is designed to support temporal, lifecycle-aware evolution for every UDM entity.

## Version fields

Every UDM entity should include:

- version
- lifecycle_level
- valid_from
- valid_to
- is_latest

## Lifecycle levels

The supported lifecycle levels are:

- conceptual
- engineering
- physical
- operational

## Versioning strategy

Syntrix uses append-only versioning:

- Never update existing rows
- Always insert a new version
- Mark the previous version as no longer current
- Mark the new version as the latest version

## API pattern

The universal UDM versioning API pattern is:

- POST /udm/{entity}
- PUT /udm/{entity}/{id}
- GET /udm/{entity}/{id}
- GET /udm/{entity}/{id}/versions

## Storage model

The storage model uses:

- Primary key: (id, version)
- Unique constraint for latest version lookup
- Indexes for id, is_latest, lifecycle_level, and validity ranges

## SQL example

```sql
ALTER TABLE asset ADD COLUMN version INT NOT NULL DEFAULT 1;
ALTER TABLE asset ADD COLUMN lifecycle_level VARCHAR(50) NOT NULL DEFAULT 'conceptual';
ALTER TABLE asset ADD COLUMN valid_from TIMESTAMP DEFAULT NOW();
ALTER TABLE asset ADD COLUMN valid_to TIMESTAMP;
ALTER TABLE asset ADD COLUMN is_latest BOOLEAN DEFAULT TRUE;
```

## Implementation reference

The shared versioning model is implemented in [src/core/udm/versioning.js](../../src/core/udm/versioning.js).
