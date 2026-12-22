---
name: create-tags
description: Create solar-monitoring tags via the backend API (POST /api/tags) with admin JWT cookie auth, or list/verify existing tags. Use when the user asks to create/add tags for solar systems in the local dev environment, or to seed tags via DebugService.
---

# Create tags (solar-monitoring local dev)

Local dev only — never run against production.

## Environment
- Backend (local profile): `http://localhost:8050`.
- Auth: JWT in the **`jwt` cookie** — `JwtRequestFilter` reads the cookie, not an `Authorization` header. Login first: `POST /api/user/login` with `{"name": <admin>, "password": <password>}` → response field `jwt`. Admin credentials are in `backend/src/main/resources/application-local.yml` (`debug.username` / `debug.password`); the `debug` user is admin. Read them from there — do not hardcode them in scripts or memories.
- `POST /api/tags` requires an **admin** user (otherwise 403).

## Create a tag
`POST /api/tags` with headers `Content-Type: application/json` and `Cookie: jwt=<jwt>`, body `CreateTagDTO`:
```json
{
  "name": "Home Roof",
  "color": "#4caf50",
  "locked": false,
  "showOnStartPage": true,
  "showStartPageAggregation": true
}
```
- `id` omitted → create new tag (present → edit existing).
- Validation (TagController): name 3–20 chars, letters/digits/space/`_ -`/umlauts/é; color hex `#RGB` or `#RRGGBB` (lowercased by backend).
- Name is stored lowercase; `viewName` keeps original casing. Backend converter sets the remaining fields.

## Verify
- `GET /api/tags` with the same cookie returns all tags (admin receives the extended DTO incl. `locked`, `showOnStartPage`, `showStartPageAggregation`).

## Related: DebugService seeding
`DebugService` (`@Profile("debug")`, `debug.autoinit`) now seeds on startup with per-item existence checks:
- the 10 standard tags (only if missing),
- test users `testuser` / `testuser2` (only if missing; via `userService.registerUser` + `activateUser`, which also creates the InfluxDB bucket),
- and assigns **every debug-created system** the oldest tag (by `_id`) plus one rotating additional tag (global `systemCounter`, rotation over tags[1..n-1] → always 2 distinct tags), mirroring `SolarSystemController.addTagToSystem`.
