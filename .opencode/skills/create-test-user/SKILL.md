---
name: create-test-user
description: Create a test user in the solar-monitoring local dev environment (direct MongoDB insert + matching InfluxDB bucket) and verify login. Use when the user asks to create/add another test user, or when registration via UI/API is blocked by captcha.
---

# Create a local test user (solar-monitoring)

Local dev only — never run against production systems.

## Environment (verify first)
- Backend (Spring Boot, local profile): `http://localhost:8050` — check it responds, e.g. `GET /api/user/register`.
- MongoDB: `localhost:27017`, database `solar`, auth database `admin`. Connection credentials are in `backend/src/main/resources/application-local.yml` (`spring.data.mongodb.username` / `password`) — read them from there, do not hardcode.
- InfluxDB: `http://localhost:8086`, admin token in the same file (`influx.token`). Existing buckets show the orgID to reuse.
- `mongosh` is installed locally (`/usr/bin/mongosh`) — no docker exec needed.

## Why direct insert
`POST /api/user/register` requires solving a captcha image, so it is not scriptable. Instead mirror what `UserService.activateUser` does (`backend/src/main/java/de/tostsoft/solarmonitoring/app/service/UserService.java`, ~lines 312-336): insert the user document directly and create the matching InfluxDB bucket.

## Steps
1. Ask the user for username, password, and admin vs. normal user (or use their stated choice).
2. Generate a user id (24 hex chars, e.g. `python3 -c "import os; print(os.urandom(12).hex())"`) and a BCrypt hash of the password (`python3 -c "import bcrypt; ..."` with `gensalt(rounds=10)`, matching Spring's `BCryptPasswordEncoder`).
3. Insert into `solar.user` via mongosh (connection string `mongodb://<user>:<password>@localhost:27017/solar?authSource=admin`):
   - `_id`: `ObjectId(<id>)`
   - `name`: lowercase username (unique index)
   - `viewName`: display name
   - `password`: BCrypt hash
   - `creationDate`: `new Date()`
   - `isAdmin`: `false` for normal users; `true` for admins
   - `numAllowedSystems`: `3` for normal users (`user.defaultNumSystems` in `application.yml`); `100` for admins (like the existing `debug` user)
   - `influxBucketName`: `<id>` (same hex as `_id`)
   - `_class`: `de.tostsoft.solarmonitoring.lib.model.User`
   - `mail`: optional (sparse unique index) — omit it
4. Create the InfluxDB bucket named `<id>` in the same org as existing buckets: `POST /api/v2/buckets` with header `Authorization: Token <influx.token>` and JSON body `{"name": "<id>", "orgID": "<orgID>"}`.
5. Verify:
   - `db.user.findOne({name: <username>}, {password: 0})` shows the document.
   - Real login: `POST http://localhost:8050/api/user/login` with `{"name": <username>, "password": <password>}` must return a JWT.

## Gotchas
- Watch shell quoting: BCrypt hashes contain `$` — keep them inside single quotes in mongosh eval strings.
- Never print password hashes or credentials into logs, skills, or memories; read connection details from `application-local.yml`.
- Do not modify existing users (e.g. `debug`).
