-- Link name per version (S5 quick edit). A draft carries its own link name; the page's
-- title changes only when that version is published. Existing versions get the page's
-- current title. Safe to run twice. Applied with: npm run db:migrate -- 0043_page_link_name.sql
ALTER TABLE page_versions ADD COLUMN IF NOT EXISTS link_name varchar(200);
--> statement-breakpoint
UPDATE page_versions v SET link_name = p.title FROM pages p WHERE p.id = v.page_id AND v.link_name IS NULL;
