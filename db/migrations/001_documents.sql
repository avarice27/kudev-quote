CREATE TABLE IF NOT EXISTS documents (
  id uuid PRIMARY KEY,
  owner_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  parent_id uuid,
  snapshot jsonb NOT NULL,
  state text NOT NULL DEFAULT 'draft' CHECK (state IN ('draft','sent','approved','changes_requested','withdrawn')),
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  updated_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  sent_at timestamptz,
  token_hash text UNIQUE,
  expires_at timestamptz,
  decided_at timestamptz,
  decision_name text,
  decision_note text,
  UNIQUE (id, owner_id),
  FOREIGN KEY (parent_id, owner_id) REFERENCES documents(id, owner_id) ON DELETE RESTRICT
);
CREATE INDEX IF NOT EXISTS documents_owner_recent ON documents(owner_id, updated_at DESC);
