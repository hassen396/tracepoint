CREATE TABLE journal_comments (
    id uuid PRIMARY KEY,
    post_slug text NOT NULL,
    name text NOT NULL,
    body text NOT NULL,
    status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
    reviewed_at timestamptz
);

CREATE INDEX journal_comments_moderation_idx ON journal_comments (status, created_at DESC, id DESC);
CREATE INDEX journal_comments_public_idx ON journal_comments (post_slug, created_at DESC, id DESC)
    WHERE status = 'approved';
CREATE INDEX journal_comments_created_idx ON journal_comments (created_at);
