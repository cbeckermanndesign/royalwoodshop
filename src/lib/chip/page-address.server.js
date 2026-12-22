/**
 * Database checks for a new page's address: no existing page, blog article, product,
 * category, or redirect may use it. The format and route rules are in page-address.js.
 */
import { eq, like, or } from 'drizzle-orm'
import { getDb } from '../db.server.js'
import { pages, posts, products, categories, redirects } from '../../db/schema.js'
import { addressFormatProblem } from './page-address.js'

/** Null if the address can be used for a new page, otherwise the reason it cannot. */
export async function addressProblem(slug) {
  const format = addressFormatProblem(slug)
  if (format) return format
  const db = await getDb()
  const path = `/${slug}`
  const taken = (what) => `"${path}" is already used by ${what}.`

  const [page] = await db.select({ id: pages.id }).from(pages).where(eq(pages.slug, slug)).limit(1)
  if (page) return taken('a page')
  const [post] = await db.select({ id: posts.id }).from(posts).where(eq(posts.slug, slug)).limit(1)
  if (post) return taken('a blog article')
  const [product] = await db.select({ id: products.id }).from(products).where(eq(products.slug, slug)).limit(1)
  if (product) return taken('a product')
  const [category] = await db.select({ id: categories.id }).from(categories).where(eq(categories.slug, slug)).limit(1)
  if (category) return taken('a product category')
  const [redirect] = await db.select({ id: redirects.id }).from(redirects)
    .where(or(eq(redirects.fromPath, path), like(redirects.fromPath, `${path}/%`))).limit(1)
  if (redirect) return `A redirect starts at "${path}", so the address is taken.`
  return null
}
