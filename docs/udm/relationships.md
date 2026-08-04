# UDM Relationships

This document defines the canonical relationship model for UDM v1.0.
These relationships form the graph layer that other Syntrix services will rely on for the UDM API, explorer UI, twin engine, ingestion mapping, telemetry routing, and lifecycle transitions.

## Core relationship model

1. Facility → Assets
   - A facility contains many assets.
   - Cardinality: 1-to-many

2. Asset → Sub-assets
   - Assets can be nested using a parent/child hierarchy.
   - Cardinality: 1-to-many

3. Asset → Signals
   - Each asset exposes signals.
   - Cardinality: 1-to-many

4. Asset → Behavior
   - Each asset has behavior rules.
   - Cardinality: 1-to-many

5. Asset → State
   - Each asset has many states over time.
   - Cardinality: 1-to-many

6. Process → Assets
   - Processes reference the assets participating in workflow.
   - Cardinality: many-to-many

7. Layout → Assets
   - Layout zones contain assets.
   - Cardinality: many-to-many

8. Signal → Telemetry
   - Telemetry points map to UDM signals.
   - Cardinality: 1-to-many

9. Telemetry → Time-series
   - Telemetry records are stored in TimescaleDB for real-time and historical analysis.
   - Cardinality: 1-to-many from signal to telemetry records.

## Relationship graph

```text
facility
  └── asset
        ├── sub-asset
        ├── signal
        ├── behavior
        └── state
process
  └── asset (many-to-many)
layout
  └── asset (many-to-many)
signal
  └── telemetry
```

## Implementation reference

The shared relationship definitions are implemented in [src/core/udm/relationships.js](../../src/core/udm/relationships.js).
