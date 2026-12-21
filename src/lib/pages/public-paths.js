/**
 * Where each page is shown on the public site. Most pages live at /<slug>; these are the exceptions.
 */
const PATHS = {
  home: '/',
  delivery: '/services/delivery',
  downloads: '/resources/downloads',
}

export const publicPath = (slug) => PATHS[slug] ?? `/${slug}`
