-- Chip AI: per-call usage log and the single settings row (monthly limit and switches).
-- Applied with: npm run db:migrate -- 0038_ai_usage_and_settings.sql

CREATE TABLE IF NOT EXISTS ai_usage (
  id serial PRIMARY KEY,
  provider varchar(20) NOT NULL,
  model varchar(80) NOT NULL,
  surface varchar(10) NOT NULL CHECK (surface IN ('admin', 'customer')),
  input_tokens integer NOT NULL DEFAULT 0,
  output_tokens integer NOT NULL DEFAULT 0,
  images integer NOT NULL DEFAULT 0,
  cost_cents numeric(12, 4) NOT NULL DEFAULT 0,
  user_id integer,
  conversation_id varchar(64),
  created_at timestamptz NOT NULL DEFAULT now()
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS ai_usage_created_idx ON ai_usage (created_at);

--> statement-breakpoint
CREATE TABLE IF NOT EXISTS ai_settings (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  monthly_limit_cents integer NOT NULL DEFAULT 5000,
  admin_enabled boolean NOT NULL DEFAULT true,
  customer_enabled boolean NOT NULL DEFAULT false,
  updated_by varchar(254),
  updated_at timestamptz NOT NULL DEFAULT now()
);
--> statement-breakpoint
INSERT INTO ai_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;
