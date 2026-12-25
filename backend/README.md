# Tracepoint API

The first feature stores contact messages in PostgreSQL for private review. It uses Gin for HTTP and GORM for persistence. The API runs independently of the portfolio and applies embedded SQL migrations at startup.

## Run with Docker Compose

From this directory:

```sh
cp .env.example .env
```

Set `POSTGRES_PASSWORD` and `CONTACT_API_TOKEN` in `.env` to separate random values. Generate each with `openssl rand -hex 32`. Use the same contact token in the frontend environment.

```sh
docker compose up --build
curl -fsS http://127.0.0.1:8080/healthz
curl -fsS http://127.0.0.1:8080/readyz
```

The compose file binds the API to loopback, keeps PostgreSQL on the Compose network, and stores database data in a named volume. `docker compose down` stops the services and keeps the volume.

To run directly with Go 1.26+, set `DATABASE_URL` to a PostgreSQL connection string, set `CONTACT_API_TOKEN`, and run `go run ./cmd/api`. `PORT` defaults to 8080. The database role must be able to create tables and indexes for the startup migration.

## Enable the form

Set these server-side variables in `frontend/.env.local` for development or in your Next.js host's build and runtime environment:

```dotenv
CONTACT_API_URL=http://127.0.0.1:8080
CONTACT_API_TOKEN=replace-with-the-backend-contact-token
```

Restart the Next.js dev server or rebuild the deployed frontend. Visit `/contact` and submit a test message. The form confirms success after the database write. The email link works with or without the form.

## Set up your owner account

From `backend/`, run the password setup command in an interactive terminal:

```sh
go run ./cmd/admin-password
```

Enter and confirm a password between 12 and 72 bytes. The command hides your input and prints a ready-to-paste `ADMIN_PASSWORD_HASH='…'` line. Add that line to `backend/.env`, preserving the single quotes so Compose treats the hash literally. Add `ADMIN_USERNAME=smilex` or choose another username using letters, numbers, dots, underscores, or hyphens. Keep the password in your password manager. The frontend uses the same server-only connection settings as the contact form.

Rebuild the local API after configuring the owner:

```sh
docker compose up --build -d api
```

If your Docker context is Colima, use `docker --context colima compose up --build -d api`. The API applies the new migrations to your existing database and keeps saved messages. Leave the Compose database volume in place.

Open [the owner dashboard](http://localhost:3000/admin), sign in, and open **Inbox** to review contact messages. Use **Mark read**, **Archive**, and **Restore to inbox** to manage them. Archived messages remain available in **Archived**.

## Moderate Journal comments

Visit an existing published Journal post from the public site and submit a comment. It appears under **Pending comments** in the owner dashboard. Use **Approve** to publish it, or **Reject** to keep it private. **Hide comment** takes an approved comment off the post. Refresh the post to see the latest approved comments. Comments are plain text and require a display name. The public list shows the latest 100 approved comments per post.

Sign-in allows eight attempts per ten-minute window. Sessions expire after 12 hours. Signing out revokes the session when the API is reachable, and changing the configured password hash invalidates previous sessions.

## API contract and deployment

| Method and path | Purpose |
| --- | --- |
| `GET /healthz` | Liveness check |
| `GET /readyz` | PostgreSQL readiness check |
| `GET /openapi.json` | [OpenAPI definition](internal/httpapi/openapi.json), readable in Swagger UI |
| `POST /api/v1/contact-messages` | Authenticated contact message ingestion |
| `POST /api/v1/admin/login`, `DELETE /api/v1/admin/session` | Owner sign-in and sign-out |
| `/api/v1/admin/messages`, `/api/v1/admin/comments` | Private inbox and moderation |
| `/api/v1/journal/{slug}/comments` | Read approved comments or submit for review |

The frontend server supplies the bearer token to the ingestion endpoint. The browser never receives it. A client-generated submission UUID makes a retry safe. An identical retry returns the existing outcome, and a reused ID with different fields returns a conflict. The API allows three new messages per sender and 30 across the service in a rolling ten-minute window. Email remains available when the form is busy.

Build and deploy the API separately using the [Dockerfile](Dockerfile). Supply the production database connection string and contact token as secrets. Use a private network or HTTPS between Next.js and the API, and use PostgreSQL TLS when connecting to a managed database. Keep access to the database and backups restricted because they contain contact information.

Run backend checks from this directory:

```sh
go test ./...
go vet ./...
```
