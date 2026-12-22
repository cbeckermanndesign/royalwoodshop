/**
 * The page patterns Chip may use when it creates a new page. Each one lists its
 * sections in order (required or optional), a description for Chip, and sample
 * content that passes validateSections().
 */
import servicePage from './servicePage.js'
import infoPage from './infoPage.js'
import resourcePage from './resourcePage.js'
import landingPage from './landingPage.js'
import referencePage from './referencePage.js'

export const PATTERNS = [servicePage, infoPage, resourcePage, landingPage, referencePage]

export const getPattern = (name) => PATTERNS.find((p) => p.name === name) ?? null
