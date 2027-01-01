import Home from '../pages/Home'
import { pageMeta, localBusinessJsonLd } from '../seo'

export const meta = () => pageMeta({
  title: 'Architectural Trim & Interior Doors GTA Ontario',
  description: 'Premium architectural trim, interior doors and wood products serving contractors, designers and homeowners across the GTA and York Region since 1982.',
  path: '/',
  jsonLd: localBusinessJsonLd(),
})

export default function Route() { return <Home /> }
