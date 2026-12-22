/**
 * Chip's admin tools. Chip reads pages and changes them only as drafts.
 *
 * - The first change to a page in a conversation creates one draft for it
 *   (createDraft, source 'chip'). Later changes update that same draft.
 * - Every change is validated as a whole page before it is saved. A failed check
 *   is returned to Chip as readable problems, and nothing is saved.
 * - Nothing here publishes. finish_draft only returns the preview link.
 */
import { readdir } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { and, desc, eq } from 'drizzle-orm'
import { getDb } from '../db.server.js'
import { pageVersions, pages } from '../../db/schema.js'
import { createDraft, getPageBySlug, getPublishedPage, saveDraftSections } from '../pages.server.js'
import { SECTION_TYPES, FIELD_NAMES, LIMITS, MAX_SECTIONS_PER_PAGE, validateSection, validateSections } from '../pages/section-schemas.js'
import { UPLOAD_DIRS } from '../uploads.server.js'

const fail = (error, extra = {}) => ({ ok: false, error, ...extra })

/** Problems with one new or changed section, checked before the database is touched. */
function sectionProblem(section) {
  const problems = validateSection(section)
  return problems.length
    ? fail('The change was not saved, because the section would not be valid. Fix these and try again.', { problems })
    : null
}

/** The draft this conversation is working on for a page, or null. */
async function draftFor(conversationId, pageId) {
  const db = await getDb()
  const [row] = await db.select().from(pageVersions)
    .where(and(
      eq(pageVersions.pageId, pageId),
      eq(pageVersions.status, 'draft'),
      eq(pageVersions.chipConversationId, String(conversationId)),
    ))
    .orderBy(desc(pageVersions.versionNo))
    .limit(1)
  return row ?? null
}

const summarize = (sections) => sections.map((s, index) => ({
  index,
  type: s.type,
  heading: s.heading ?? s.title ?? null,
}))

/**
 * Applies one change to a page's draft. `change(sections, seo)` returns
 * { sections, seo? } or { error }. The result is validated as a whole page.
 */
async function editPage(ctx, slug, change) {
  const page = await getPageBySlug(slug)
  if (!page) return fail(`There is no page with the address "${slug}" in the database.`)
  if (page.status === 'archived') return fail('That page is archived and cannot be edited.')

  const draft = await draftFor(ctx.conversationId, page.id)
  const published = draft ? null : await getPublishedPage(slug)
  const base = draft ?? published?.version
  if (!base) return fail(`"${slug}" has no content to start from.`)

  const seo0 = { seoTitle: base.seoTitle, seoDescription: base.seoDescription }
  const result = change(structuredClone(base.sections), seo0)
  if (result.error) return fail(result.error)

  const problems = validateSections(result.sections)
  if (problems.length) {
    return fail('The change was not saved, because the page would not be valid. Fix these and try again.', { problems })
  }

  const seo = { ...seo0, ...(result.seo ?? {}) }
  const saved = draft
    ? await saveDraftSections(draft.id, result.sections, seo, ctx.userId)
    : await createDraft(page.id, result.sections, seo, 'chip', ctx.userId, String(ctx.conversationId))

  return {
    ok: true,
    slug,
    draftVersion: saved.versionNo,
    sectionCount: result.sections.length,
    sections: summarize(result.sections),
  }
}

const indexOk = (sections, index) =>
  Number.isInteger(index) && index >= 0 && index < sections.length
    ? null
    : `Section ${index} does not exist. The page has ${sections.length} sections (0 to ${sections.length - 1}).`

/** True if an image key points at a file that exists. */
function mediaExists(key) {
  if (typeof key !== 'string') return false
  if (key.startsWith('/uploads/')) {
    const rel = key.slice('/uploads/'.length)
    return UPLOAD_DIRS.some((d) => existsSync(join(d, rel)))
  }
  if (/^(assets|images)\//.test(key)) return existsSync(join('src', key))
  return false
}

async function searchMedia(query, limit = 20) {
  const q = String(query ?? '').toLowerCase().trim()
  const hits = []
  for (const dir of UPLOAD_DIRS) {
    if (!existsSync(dir)) continue
    for (const folder of ['', 'panelling']) {
      const path = folder ? join(dir, folder) : dir
      if (!existsSync(path)) continue
      for (const name of await readdir(path)) {
        if (!/\.(webp|jpe?g|png)$/i.test(name)) continue
        if (q && !name.toLowerCase().includes(q)) continue
        const key = folder ? `/uploads/${folder}/${name}` : `/uploads/${name}`
        if (!hits.includes(key)) hits.push(key)
        if (hits.length >= limit) return hits
      }
    }
  }
  return hits
}

/** Every section type with its fields and the length limits, for the tool description. */
export function sectionTypeHelp() {
  const limits = Object.entries(LIMITS).map(([k, v]) => `${k} ${v}`).join(', ')
  const types = SECTION_TYPES.map((t) => `- ${t}: fields ${(FIELD_NAMES[t] ?? []).join(', ')}`).join('\n')
  return `Section types (use only these):\n${types}\nText limits in characters: ${limits}.\nEvery section may also have slotAfter (a code block shown after it).`
}

const SECTION_SCHEMA = {
  type: 'object',
  description: `One section, flat: { "type": ..., ...fields }.\n${sectionTypeHelp()}`,
}

export const ADMIN_TOOLS = [
  {
    name: 'list_pages',
    description: 'List every page in the database with its address, title, status and whether it has a draft. Use this first when unsure which page to change.',
    input_schema: { type: 'object', properties: {} },
  },
  {
    name: 'get_page',
    description: 'Read a page: its sections (with index numbers), SEO title and description. Returns the draft if one exists, otherwise the live version.',
    input_schema: {
      type: 'object',
      properties: { slug: { type: 'string', description: 'The page address, e.g. "delivery".' } },
      required: ['slug'],
    },
  },
  {
    name: 'update_section',
    description: 'Replace the section at an index with a new section. Saves to the draft; nothing goes live.',
    input_schema: {
      type: 'object',
      properties: {
        slug: { type: 'string' },
        index: { type: 'integer', minimum: 0 },
        section: SECTION_SCHEMA,
      },
      required: ['slug', 'index', 'section'],
    },
  },
  {
    name: 'add_section',
    description: `Insert a new section. Omit index to add at the end. Only the section types listed here are accepted, and the page can hold at most ${MAX_SECTIONS_PER_PAGE} sections.`,
    input_schema: {
      type: 'object',
      properties: {
        slug: { type: 'string' },
        index: { type: 'integer', minimum: 0, description: 'Where to insert. Omit to add at the end.' },
        section: SECTION_SCHEMA,
      },
      required: ['slug', 'section'],
    },
  },
  {
    name: 'remove_section',
    description: 'Remove the section at an index. The removed section stays in the page history.',
    input_schema: {
      type: 'object',
      properties: { slug: { type: 'string' }, index: { type: 'integer', minimum: 0 } },
      required: ['slug', 'index'],
    },
  },
  {
    name: 'move_section',
    description: 'Move a section from one index to another.',
    input_schema: {
      type: 'object',
      properties: {
        slug: { type: 'string' },
        from: { type: 'integer', minimum: 0 },
        to: { type: 'integer', minimum: 0 },
      },
      required: ['slug', 'from', 'to'],
    },
  },
  {
    name: 'search_media',
    description: 'Search the media library by file name. Returns image keys to use in imageKey fields.',
    input_schema: {
      type: 'object',
      properties: { query: { type: 'string', description: 'Part of a file name. Leave empty to list the first images.' } },
    },
  },
  {
    name: 'set_photo',
    description: 'Set the photo of a section (its imageKey, and optionally alt text). The image must come from search_media.',
    input_schema: {
      type: 'object',
      properties: {
        slug: { type: 'string' },
        index: { type: 'integer', minimum: 0 },
        imageKey: { type: 'string' },
        alt: { type: 'string', description: 'Describes the photo for screen readers.' },
      },
      required: ['slug', 'index', 'imageKey'],
    },
  },
  {
    name: 'update_seo',
    description: 'Change the page title and description used by search engines. Omit a field to keep it.',
    input_schema: {
      type: 'object',
      properties: {
        slug: { type: 'string' },
        seoTitle: { type: 'string', maxLength: 200 },
        seoDescription: { type: 'string', maxLength: 400 },
      },
      required: ['slug'],
    },
  },
  {
    name: 'finish_draft',
    description: 'Finish work on a page: returns the preview link for the draft and a one-line summary. Does not publish.',
    input_schema: {
      type: 'object',
      properties: { slug: { type: 'string' } },
      required: ['slug'],
    },
  },
]

/** Runs one tool call. Always returns a plain object, which becomes the tool result. */
export async function runAdminTool(name, input = {}, ctx) {
  try {
    switch (name) {
      case 'list_pages': {
        const db = await getDb()
        const rows = await db.select().from(pages).orderBy(pages.slug)
        return {
          ok: true,
          pages: rows.map((p) => ({ slug: p.slug, title: p.title, status: p.status })),
        }
      }

      case 'get_page': {
        const page = await getPageBySlug(input.slug)
        if (!page) return fail(`There is no page with the address "${input.slug}" in the database.`)
        const draft = await draftFor(ctx.conversationId, page.id)
        const live = draft ? null : (await getPublishedPage(input.slug))?.version
        const v = draft ?? live
        if (!v) return fail(`"${input.slug}" has no content yet.`)
        return {
          ok: true,
          slug: page.slug,
          title: page.title,
          source: draft ? 'draft' : 'live',
          seoTitle: v.seoTitle,
          seoDescription: v.seoDescription,
          sections: v.sections.map((section, index) => ({ index, section })),
        }
      }

      case 'update_section':
        if (sectionProblem(input.section)) return sectionProblem(input.section)
        return editPage(ctx, input.slug, (secs) => {
          const bad = indexOk(secs, input.index)
          if (bad) return { error: bad }
          secs[input.index] = input.section
          return { sections: secs }
        })

      case 'add_section':
        if (sectionProblem(input.section)) return sectionProblem(input.section)
        return editPage(ctx, input.slug, (secs) => {
          if (!SECTION_TYPES.includes(input.section?.type)) {
            return { error: `Section type "${input.section?.type}" is not available. Use one of: ${SECTION_TYPES.join(', ')}.` }
          }
          const at = input.index ?? secs.length
          if (!Number.isInteger(at) || at < 0 || at > secs.length) {
            return { error: `Index ${at} is out of range. Use 0 to ${secs.length}.` }
          }
          secs.splice(at, 0, input.section)
          return { sections: secs }
        })

      case 'remove_section':
        return editPage(ctx, input.slug, (secs) => {
          const bad = indexOk(secs, input.index)
          if (bad) return { error: bad }
          secs.splice(input.index, 1)
          if (!secs.length) return { error: 'A page needs at least one section. Replace the section instead of removing it.' }
          return { sections: secs }
        })

      case 'move_section':
        return editPage(ctx, input.slug, (secs) => {
          const bad = indexOk(secs, input.from) ?? indexOk(secs, input.to)
          if (bad) return { error: bad }
          const [moved] = secs.splice(input.from, 1)
          secs.splice(input.to, 0, moved)
          return { sections: secs }
        })

      case 'set_photo':
        return editPage(ctx, input.slug, (secs) => {
          const bad = indexOk(secs, input.index)
          if (bad) return { error: bad }
          if (!mediaExists(input.imageKey)) {
            return { error: `No media file "${input.imageKey}". Use search_media to find one.` }
          }
          secs[input.index] = {
            ...secs[input.index],
            imageKey: input.imageKey,
            ...(input.alt !== undefined ? { alt: input.alt } : {}),
          }
          return { sections: secs }
        })

      case 'update_seo':
        return editPage(ctx, input.slug, (secs) => {
          const seo = {}
          if (input.seoTitle !== undefined) seo.seoTitle = input.seoTitle
          if (input.seoDescription !== undefined) seo.seoDescription = input.seoDescription
          if (seo.seoTitle && seo.seoTitle.length > 200) return { error: 'The SEO title is longer than 200 characters.' }
          if (seo.seoDescription && seo.seoDescription.length > 400) return { error: 'The SEO description is longer than 400 characters.' }
          return { sections: secs, seo }
        })

      case 'search_media':
        return { ok: true, images: await searchMedia(input.query) }

      case 'finish_draft': {
        const page = await getPageBySlug(input.slug)
        if (!page) return fail(`There is no page with the address "${input.slug}" in the database.`)
        const draft = await draftFor(ctx.conversationId, page.id)
        if (!draft) return fail('There is no draft to finish yet. Make a change first.')
        return {
          ok: true,
          previewUrl: `/admin/pages/${page.slug}/preview/${draft.id}`,
          summary: `Draft version ${draft.versionNo} of "${page.title}" has ${draft.sections.length} sections and is ready for review; nothing is live until staff publish it.`,
        }
      }

      default:
        return fail(`Chip cannot do that: there is no page tool for "${name}". Chip changes only page text and layout, as drafts. Staff handle the rest.`)
    }
  } catch (err) {
    console.error(`[chip] tool ${name} failed:`, err)
    return fail('The tool failed on the server. Nothing was saved.')
  }
}
