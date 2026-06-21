---
# **📘 Syntrix Coding Guidelines (v1.0)**

These guidelines ensure consistency, readability, and long‑term maintainability across all Syntrix services, modules, and UI components.

---

# **1. General Principles**

### **1.1 Readability over cleverness**

- Code must be easy to understand.
- Avoid “smart” tricks that reduce clarity.
- Prefer explicit over implicit behavior.

### **1.2 Consistency is more important than preference**

- Follow the established patterns.
- If a pattern doesn’t exist, create one and document it.

### **1.3 Every file should have one purpose**

- One class, one component, or one service per file.
- Avoid “god files” that do too much.

### **1.4 Fail loudly, not silently**

- Throw meaningful errors.
- Never swallow exceptions.

---

# **2. Naming Conventions**

### **2.1 Files & folders**

- Use **kebab-case** for folders and files:

- `twin-engine/`
- `udm-service/`
- `signal-mapping.ts`

### **2.2 Classes & types**

- Use **PascalCase**:

- `TwinRegistry`
- `AssetModel`
- `SignalDefinition`

### **2.3 Variables & functions**

- Use **camelCase**:

- `updateTwinState()`
- `fetchSignals()`
- `assetId`

### **2.4 Constants**

- Use **UPPER_SNAKE_CASE**:

- `DEFAULT_TWIN_STATE`
- `MAX_RETRY_COUNT`

### **2.5 Database tables**

- Use **snake_case**:

- `facility`
- `asset_hierarchy`
- `signal_mapping`

---

# **3. API Design Rules**

### **3.1 REST conventions**

- Use nouns, not verbs:

- `GET /twins`
- `POST /assets`
- `PATCH /signals/{id}`

### **3.2 Consistent response structure**

Every API returns:

```
{
	"success": true,
	"data": {},
	"error": null
}
```

### **3.3 Versioning**

- All APIs must be versioned:

- `/api/v1/twins`
- `/api/v1/udm/assets`

### **3.4 Pagination**

- Use:

- `limit`
- `offset`
- `total`

### **3.5 Errors**

Return structured errors:

```
{
	"success": false,
	"error": {
		"code": "ASSET_NOT_FOUND",
		"message": "Asset with ID 123 not found."
	}
}
```

---

# **4. Logging Rules**

### **4.1 Use structured logs**

Never log raw strings.

Good:

```
{ "event": "TwinUpdated", "twinId": "T-001", "state": "running" }
```

Bad:

```
Twin updated: T-001 running
```

### **4.2 Log levels**

- `debug` → development only
- `info` → normal operations
- `warn` → unexpected but recoverable
- `error` → failures
- `fatal` → system‑level failures

### **4.3 No sensitive data**

Never log:

- passwords
- tokens
- secrets
- personal data

---

# **5. Error Handling Rules**

### **5.1 Always return meaningful errors**

Never return generic “Something went wrong.”

### **5.2 Use typed errors**

Define domain‑specific errors:

- `TwinNotFoundError`
- `InvalidSignalMappingError`
- `UDMValidationError`

### **5.3 Fail fast**

If something is invalid, stop immediately.

---

# **6. Testing Rules**

### **6.1 Minimum coverage**

- 70% for Phase 1
- 80% for Phase 2+

### **6.2 Types of tests**

- Unit tests for all services
- Integration tests for APIs
- Simulation tests for Twin Engine behavior

### **6.3 Test naming**

Use descriptive names:

```
should_update_twin_state_when_signal_changes
should_throw_error_when_asset_missing
```

---

# **7. Git & Commit Rules**

### **7.1 Use Conventional Commits**

Examples:

- `feat: add twin registry`
- `fix: correct signal normalization`
- `chore: update CI pipeline`
- `docs: add coding guidelines`

### **7.2 Small commits**

- One logical change per commit.
- No “big bang” commits.

### **7.3 Branch naming**

Use:

```
feature/twin-engine
bugfix/signal-mapping
chore/ci-setup
```

---

# **8. Documentation Rules**

### **8.1 Every service must have a README**

Include:

- Purpose
- API endpoints
- Data models
- Examples

### **8.2 Architecture changes must be documented**

If you change the architecture, update:

- `/docs/architecture/`
- `/docs/udm/`
- `/docs/twin-engine/`

### **8.3 Code comments**

- Explain *why*, not *what*.
- Avoid obvious comments.

---

# **9. Performance & Scalability Rules**

### **9.1 Avoid synchronous blocking**

Use async patterns everywhere possible.

### **9.2 Use caching where appropriate**

Especially for:

- UDM lookups
- Twin metadata
- Layout data

### **9.3 Avoid N+1 queries**

Batch database operations.

---

# **10. Security Rules**

### **10.1 Validate all inputs**

Never trust client data.

### **10.2 Enforce RBAC**

Every API must check permissions.

### **10.3 Sanitize logs**

No sensitive data.

### **10.4 Use secure defaults**

- HTTPS only
- Strong password policies
- Token expiration

