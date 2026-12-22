-- Outlines for new pages (S4.2). Chip proposes an outline; staff approve it; then
-- Chip creates the page from it. Nothing here is a page: a page is created only by create_page.
-- Safe to run twice. Applied with: npm run db:migrate -- 0042_chip_outlines.sql

CREATE TABLE IF NOT EXISTS chip_outlines (
  id serial PRIMARY KEY,
  conversation_id integer NOT NULL REFERENCES chip_conversations(id) ON DELETE CASCADE,
  user_id integer REFERENCES users(id),
  title varchar(160) NOT NULL,
  slug varchar(60) NOT NULL,
  pattern varchar(40) NOT NULL,
  sections jsonb NOT NULL,
  status varchar(12) NOT NULL DEFAULT 'proposed' CHECK (status IN ('proposed', 'approved', 'created')),
  page_id integer REFERENCES pages(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  approved_at timestamptz
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS chip_outlines_conversation_idx ON chip_outlines (conversation_id);
