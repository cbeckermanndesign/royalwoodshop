/**
 * Door Pre-Hanging Service, as sections. Seeded from src/pages/PreHangingService.jsx (S1.3).
 * Wording copied from the source file. The downloads list is a shared code block
 * (the downloads slot), supplied by the route.
 */
export const slug = 'pre-hanging-service'
export const title = 'Door Pre-Hanging Service'
export const seo = {
  seoTitle: 'Door Pre-Hanging Service',
  seoDescription: 'Door pre-hanging service: hinges, door swing, jamb and stop chosen for your wall, machined in our shop and ready to hang.',
}
export const sections = [
  {
    type: 'hero',
    breadcrumb: [{ label: 'Resources', href: '/resources' }, { label: 'Pre-Hanging Service' }],
    heading: 'Door Pre-Hanging Service',
    text: 'We machine and prepare your door before it leaves the shop, so it is ready to hang on site.',
  },
  {
    type: 'text',
    layout: 'steps',
    items: [
      {
        title: 'Choose your hinges',
        rows: [
        { term: "Hinge size", value: "3″ × 3″ for a 1-3/8″ door, or 3.5″ × 3.5″ for a 1-3/4″ door" },
        { term: "Number of hinges", value: "3 hinges on 80″ and 84″ doors, 4 hinges on 90″ and 96″ doors" },
        { term: "Hinge colour", value: "Satin nickel or black" },
        { term: "Hinge radius", value: "5/8″ radius or 1/4″ radius" },
        { term: "Square hinges", value: "Square-corner hinge option" },
        { term: "Ball bearing upgrade", value: "3 × 3 × 5/8″ or 3.5 × 3.5 × 1/4″ (+$31.00)" },
        ],
        image: { src: '/images/pre-hanging/hinge.jpg', alt: 'Black hinge with rounded corners' },
      },
      {
        title: 'Specify your door swing',
        body: "Choose the hand of the door: left hand (LH) or right hand (RH).",
        image: { src: '/images/pre-hanging/door-swing.png', alt: 'Door swing diagrams showing left-hand and right-hand doors' },
      },
      {
        title: 'Door jamb & Stop',
        body: "Choose the jamb to suit your wall. FJ Primed Pine is available in 4-5/8″ for a 2×4 wall with ½″ drywall, or 6-5/8″ for a 2×6 wall with ½″ drywall.",
        image: { src: '/images/pre-hanging/door-jamb.jpg', alt: 'Primed pine door jamb' },
        after: 'Plain 3/8 × 1 primed stop.',
      },
      {
        title: 'Lead time',
        body: "Please allow approximately 1 week. We confirm the lead time when you place your order.",
      },
    ],
    pairs: [
      {
        title: 'Singles: 1-3/8″ or 1-3/4″',
        items: ["Door machined for hinges, handle bore, drive-in latch and faceplate mortise", "Hinge prep on the hinge jamb, and strike prep on the strike jamb", "Loose square door stops"],
      },
      {
        title: 'Doubles: 1-3/8″ or 1-3/4″',
        items: ["Door machined for hinges only", "Hinge prep on the hinge jambs", "Loose square door stops"],
        note: 'Ask us about our magnetic door catches.',
      },
    ],
  },
  {
    type: 'text',
    layout: 'resources-band',
    heading: 'Resources',
  },
  {
    type: 'cta',
    tone: 'blue',
    layout: 'centred',
    heading: 'Ready to order a pre-hung door?',
    text: 'Contact us to get started.',
    buttons: [{ label: 'Get a Quote', href: '/get-a-quote' }],
  },
]
