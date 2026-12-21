-- Pages and versions, shaped for Chip editing and undo.
-- Builds on 0039: renames the live pointer to published_version_id, moves SEO
-- onto each version, and adds status, source and publishing fields to versions.
-- Versions are never edited in place; undo publishes a copy as a new version.
-- Safe to run twice. Applied with: npm run db:migrate -- 0040_pages_versions_shape.sql

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.columns
             WHERE table_name = 'pages' AND column_name = 'live_version_id') THEN
    ALTER TABLE pages RENAME COLUMN live_version_id TO published_version_id;
  END IF;
END $$;
--> statement-breakpoint
ALTER TABLE pages DROP CONSTRAINT IF EXISTS pages_live_version_fk;
--> statement-breakpoint
DO $$
BEGIN
  ALTER TABLE pages ADD CONSTRAINT pages_published_version_fk
    FOREIGN KEY (published_version_id) REFERENCES page_versions (id);
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
--> statement-breakpoint
ALTER TABLE pages DROP COLUMN IF EXISTS seo_title;
--> statement-breakpoint
ALTER TABLE pages DROP COLUMN IF EXISTS seo_description;
--> statement-breakpoint
ALTER TABLE pages DROP COLUMN IF EXISTS updated_by;
--> statement-breakpoint
ALTER TABLE page_versions ADD COLUMN IF NOT EXISTS seo_title varchar(200);
--> statement-breakpoint
ALTER TABLE page_versions ADD COLUMN IF NOT EXISTS seo_description varchar(400);
--> statement-breakpoint
ALTER TABLE page_versions ADD COLUMN IF NOT EXISTS status varchar(12) NOT NULL DEFAULT 'draft';
--> statement-breakpoint
ALTER TABLE page_versions ADD COLUMN IF NOT EXISTS source varchar(12) NOT NULL DEFAULT 'manual';
--> statement-breakpoint
ALTER TABLE page_versions ADD COLUMN IF NOT EXISTS chip_conversation_id varchar(64);
--> statement-breakpoint
ALTER TABLE page_versions ADD COLUMN IF NOT EXISTS published_by varchar(254);
--> statement-breakpoint
DO $$
BEGIN
  ALTER TABLE page_versions ADD CONSTRAINT page_versions_status_check
    CHECK (status IN ('draft', 'published', 'superseded', 'discarded'));
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
--> statement-breakpoint
DO $$
BEGIN
  ALTER TABLE page_versions ADD CONSTRAINT page_versions_source_check
    CHECK (source IN ('migration', 'chip', 'manual'));
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
