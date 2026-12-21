/**
 * Panelling Surfaces, as sections. Seeded from src/pages/PannellingSurfaces.jsx (S1.3).
 * Wording copied from the source file. Each card links to its catalogue subcategory.
 */
export const slug = 'panelling-surfaces'
export const title = 'Panelling Surfaces'
export const seo = {
  seoTitle: 'Panelling Surfaces | Toronto & GTA',
  seoDescription: 'Wall and ceiling panelling solutions for every design aesthetic — V-groove, shiplap, beadboard, applied moulding, pre-finished, and acoustic panels. In stock for pickup or delivery across the GTA.',
}
export const sections = [
  {
    type: 'hero',
    size: 'large',
    textWidth: 'narrow',
    eyebrow: 'Wall & Ceiling',
    heading: 'Panelling Surfaces',
    text: "Enhance your interior with wall and ceiling panelling solutions for every design aesthetic. Our panelling options deliver exceptional durability and a refined finished look — in stock and available for pickup or delivery across the GTA.",
  },
  {
    type: 'text',
    layout: 'photo-tile',
    band: 'white',
    imageKey: "/uploads/panelling/v-groove-ceiling.jpg",
    alt: "V-Groove",
    heading: "V-Groove",
    paragraphs: ["V-groove panelling features narrow V-shaped seams that create subtle shadow lines for a clean, tailored look. Ideal for walls and ceilings in modern and traditional interiors alike."],
    link: { label: 'View Profiles →', href: "/products/wall-ceiling-panelling?sub=V-Groove" },
  },
  {
    type: 'text',
    layout: 'photo-tile',
    band: 'white',
    imageKey: "/uploads/panelling/shiplap.jpg",
    alt: "Shiplap",
    heading: "Shiplap",
    paragraphs: ["Installed horizontally or vertically, shiplap creates clean, even lines — bringing a relaxed, timeless look to interiors often associated with coastal, farmhouse, and modern rustic styles."],
    link: { label: 'View Profiles →', href: "/products/wall-ceiling-panelling?sub=Shiplap" },
  },
  {
    type: 'text',
    layout: 'photo-tile',
    band: 'white',
    imageKey: "/uploads/panelling/beadboard.jpg",
    alt: "Beadboard",
    heading: "Beadboard",
    paragraphs: ["Narrow vertical boards divided by small, rounded beads give beadboard its classic cottage character — adding warmth and a sense of handcrafted detail to any wall or wainscoting application."],
    link: { label: 'View Profiles →', href: "/products/wall-ceiling-panelling?sub=Beadboard" },
  },
  {
    type: 'text',
    layout: 'photo-tile',
    band: 'white',
    imageKey: "/uploads/panelling/applied-moulding.jpg",
    alt: "Applied Moulding",
    heading: "Applied Moulding",
    paragraphs: ["Adding moulding directly to drywall creates a refined, custom high-end look while keeping installation simple and flexible — the fastest way to elevate a plain wall."],
    link: { label: 'View Profiles →', href: "/products/wall-ceiling-panelling?sub=Applied%20Moulding" },
  },
  {
    type: 'text',
    layout: 'photo-tile',
    band: 'white',
    imageKey: "/uploads/panelling/pre-finished.jpg",
    alt: "Pre-Finished",
    heading: "Pre-Finished",
    paragraphs: ["Beautiful and durable pre-finished wall & ceiling panelling in Knotty Pine SPF. Available in 10 unique colours on traditional V-groove and Shiplap profiles in 1×6 and 1×8. Kiln dried, tongue and grooved, and end matched for easy installation — suitable for interior walls, ceilings, soffits, and covered porches."],
    link: { label: 'View Profiles →', href: "/products/wall-ceiling-panelling?sub=Pre-Finished" },
  },
  {
    type: 'text',
    layout: 'photo-tile',
    band: 'white',
    imageKey: "/uploads/panelling/acoustic-panel.jpg",
    alt: "Acoustic Panel",
    heading: "Acoustic Panel",
    paragraphs: ["Acoustic panels improve sound quality in home offices, media rooms, and open-concept areas while adding warmth, texture, and modern architectural detail. Available in a variety of wood tones and finishes."],
    link: { label: 'View Profiles →', href: "/products/wall-ceiling-panelling?sub=Acoustic%20Wall%20Panel" },
  },
  {
    type: 'cta',
    tone: 'parchment',
    heading: "Not sure which panelling is right for your project?",
    text: "Bring your plans and ideas to our showroom — our team can help you choose the right profile, finish, and quantity for any wall or ceiling application.",
    buttons: [
      { label: 'Visit the Showroom', href: '/contact' },
      { label: 'Browse All Panelling', href: '/products/wall-ceiling-panelling' },
    ],
  },
]
