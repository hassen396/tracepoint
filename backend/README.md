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

## Review messages

Open a private database session through Docker:

```sh
docker compose exec db psql -U tracepoint -d tracepoint
```

List recent messages, then read a message by ID:

```sql
SELECT id, created_at, name, email
FROM contact_messages
ORDER BY created_at DESC
LIMIT 20;

SELECT message FROM contact_messages WHERE id = '<message-id>';
```

For a hosted database, use its private console or a PostgreSQL client with a read-only reviewer account. There is no public inbox endpoint. Reply using the sender’s email address.

## API contract and deployment

| Method and path | Purpose |
| --- | --- |
| `GET /healthz` | Liveness check |
| `GET /readyz` | PostgreSQL readiness check |
| `GET /openapi.json` | [OpenAPI definition](internal/httpapi/openapi.json), readable in Swagger UI |
| `POST /api/v1/contact-messages` | Authenticated contact message ingestion |

The frontend server supplies the bearer token to the ingestion endpoint. The browser never receives it. A client-generated submission UUID makes a retry safe. An identical retry returns the existing outcome, and a reused ID with different fields returns a conflict. The API allows three new messages per sender and 30 across the service in a rolling ten-minute window. Email remains available when the form is busy.

Build and deploy the API separately using the [Dockerfile](Dockerfile). Supply the production database connection string and contact token as secrets. Use a private network or HTTPS between Next.js and the API, and use PostgreSQL TLS when connecting to a managed database. Keep access to the database and backups restricted because they contain contact information.

Run backend checks from this directory:

```sh
go test ./...
go vet ./...
```
