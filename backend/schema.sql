CREATE TABLE IF NOT EXISTS todos (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL CHECK (char_length(trim(title)) > 0),
  description TEXT NULL,
  is_completed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_todos_is_completed ON todos (is_completed);
CREATE INDEX IF NOT EXISTS idx_todos_created_at ON todos (created_at DESC);
