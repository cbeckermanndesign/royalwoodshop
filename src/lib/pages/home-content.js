/**
 * Home page text. Home is built from code (the hero banner, the products grid,
 * the journal and the showroom photo are code); the words come only from the
 * database page 'home'. The seed file scripts/seed-pages/home.js holds the
 * starting wording.
 *
 * Section order in the 'home' page: hero, text (About Us), cta (Showroom).
 * Link targets are not stored: they are fixed in the components.
 */

/** The text for Home's three text-driven parts, from the saved sections of the 'home' page. */
export function homeContent(sections) {
  const [hero, about, showroom] = Array.isArray(sections) ? sections : []
  const complete = hero?.type === 'hero' && hero.button && about?.type === 'text' && about.button
    && about.paragraphs?.[1] && showroom?.type === 'cta' && showroom.buttons?.[0]
  if (!complete) {
    throw new Response('The home page is not set up in the database. Seed the "home" page first.', { status: 503 })
  }
  return {
    hero: {
      heading: hero.heading,
      button: hero.button.label,
    },
    about: {
      heading: about.heading,
      lead: about.paragraphs[0],
      body: about.paragraphs[1],
      button: about.button.label,
    },
    showroom: {
      heading: showroom.heading,
      body: showroom.text,
      button: showroom.buttons[0].label,
    },
  }
}
