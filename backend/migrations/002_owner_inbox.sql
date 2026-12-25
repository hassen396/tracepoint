ALTER TABLE contact_messages
    ADD COLUMN read_at timestamptz,
    ADD COLUMN archived_at timestamptz;

CREATE TABLE owner_sessions (
    token_hash bytea PRIMARY KEY,
    credential_key bytea NOT NULL,
    expires_at timestamptz NOT NULL
);

CREATE TABLE owner_login_window (
    singleton boolean PRIMARY KEY CHECK (singleton),
    started_at timestamptz NOT NULL,
    attempts integer NOT NULL CHECK (attempts > 0)
);
