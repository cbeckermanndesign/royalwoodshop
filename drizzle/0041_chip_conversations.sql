-- Chip conversations and messages (admin Chip, S2.1 + S2.2).
-- A conversation belongs to one user and one surface; messages are stored as the
-- content blocks the model returned or was sent (text, tool_use, tool_result).
-- Safe to run twice. Applied with: npm run db:migrate -- 0041_chip_conversations.sql

CREATE TABLE IF NOT EXISTS chip_conversations (
  id serial PRIMARY KEY,
  surface varchar(12) NOT NULL CHECK (surface IN ('admin', 'customer')),
  user_id integer REFERENCES users(id),
  page_id integer REFERENCES pages(id),
  created_at timestamptz NOT NULL DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS chip_messages (
  id serial PRIMARY KEY,
  conversation_id integer NOT NULL REFERENCES chip_conversations(id) ON DELETE CASCADE,
  role varchar(12) NOT NULL CHECK (role IN ('user', 'assistant')),
  content jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS chip_messages_conversation_idx ON chip_messages (conversation_id, id);
