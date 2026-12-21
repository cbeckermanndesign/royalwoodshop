/**
 * Contact Us, as sections. Seeded from src/pages/Contact.jsx (S1.3).
 * Wording copied from the source file. The contact form and the map stay in code
 * (the contact-form and map slots, supplied by the route).
 */
export const slug = 'contact'
export const title = 'Contact Us'
export const seo = {
  seoTitle: 'Contact Us',
  seoDescription: 'Visit our East Gwillimbury showroom, or get in touch about trim, doors and custom millwork for your project. Delivery throughout the GTA and York Region.',
}
export const sections = [
  {
    type: 'hero',
    size: 'contact',
    heading: 'Contact Us',
    text: "Have a project in mind or need a quote? Send us a message and our team will get back to you shortly.",
    details: [
      { label: 'Showroom', lines: ['18237 Woodbine Ave, Sharon, ON L0G 1V0'] },
      { label: 'Phone', lines: ['[905-727-1387](tel:9057271387)'] },
      { label: 'Email', lines: ['info@royalwoodshop.com'] },
      { label: 'Hours', lines: ['Monday – Friday, 7:00am – 5:30pm', 'Saturday, 9:00am – 4:00pm'] },
    ],
  },
]
