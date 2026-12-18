-- Editable pages: a page is a slug and a title; its content lives in versions.
-- Each change is a new version. The live version is the one visitors see.
-- Pages are archived, never deleted. Applied with: npm run db:migrate -- 0039_pages_and_versions.sql

CREATE TABLE IF NOT EXISTS pages (
  id serial PRIMARY KEY,
  slug varchar(200) NOT NULL UNIQUE,
  title varchar(200) NOT NULL,
  status varchar(12) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  live_version_id integer,
  seo_title varchar(200),
  seo_description varchar(400),
  updated_by varchar(254),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS page_versions (
  id serial PRIMARY KEY,
  page_id integer NOT NULL REFERENCES pages (id),
  version_no integer NOT NULL,
  sections jsonb NOT NULL,
  note varchar(300),
  created_by varchar(254),
  created_at timestamptz NOT NULL DEFAULT now(),
  published_at timestamptz,
  UNIQUE (page_id, version_no)
);
--> statement-breakpoint
DO $$
BEGIN
  ALTER TABLE pages ADD CONSTRAINT pages_live_version_fk
    FOREIGN KEY (live_version_id) REFERENCES page_versions (id);
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
