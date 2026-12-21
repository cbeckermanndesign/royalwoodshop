/**
 * Installation Tips, as sections. Seeded from src/pages/InstallationTips.jsx (S1.3).
 * Wording copied from the source file. Each tip keeps its original anchor, so the
 * sidebar links and jump links work as before.
 */
export const slug = 'installation-tips'
export const title = 'Installation Tips'
export const seo = {
  seoTitle: 'Installation Tips',
  seoDescription: 'Practical guidance for installing crown moulding and interior trim — nailing, cutting, material selection, and tool requirements.',
}
export const sections = [
  {
    type: 'hero',
    size: 'standard',
    breadcrumb: [
      { label: 'Resources', href: '/resources' },
      { label: 'Installation Tips', href: '/installation-tips' },
    ],
    heading: 'Installation Tips',
    text: "Practical guidance for installing crown moulding and interior trim — from choosing materials to making the right cuts.",
  },
  {
    type: 'text',
    layout: 'tip',
    anchor: "what-am-i-nailing-to",
    heading: "What Am I Nailing To?",
    paragraphs: ["Crown moulding typically attaches to framed stud walls. Studs are generally 16\" on centre for 2×4 walls and 24\" on centre for 2×6 walls.", "Use a stud finder — switch to the \"deep scan\" setting if you're working on older lathe-and-plaster surfaces. Drywall screw indentations along the wall are another reliable indicator of stud positions. Once you locate one stud centre, measure outward at 16\" or 24\" intervals to find the rest.", "When nailing along the top plate (the horizontal framing member at ceiling height), use 2\" or longer finishing nails positioned more than 2.5\" below the ceiling. For smaller profiles with a rise of 3\" or less, nailing directly into the top plate eliminates the need to mark studs at all."],
  },
  {
    type: 'text',
    layout: 'tip',
    anchor: "what-am-i-nailing-with",
    heading: "What Am I Nailing With?",
    paragraphs: ["Crown moulding typically requires a 2\" finishing nail, a compressor, and a finishing gun. For outside corners, use a brad nailer with 1\" brad nails and a quality carpenter's adhesive.", "When nailing into the face of the moulding, aim for the prominent (raised) profile areas rather than the recessed sections — this makes filling nail holes easier and produces a cleaner finished result."],
  },
  {
    type: 'text',
    layout: 'tip',
    anchor: "how-much-do-i-need",
    heading: "How Much Crown Moulding Do I Need?",
    paragraphs: ["Measure each run individually and round up to the nearest foot to accommodate cuts and adjustments. Mouldings are available in lengths from 3' to 16'.", "When calculating mitre cuts, remember that the cut consumes material — account for the width of the moulding piece itself when determining the length needed for the mitre. For rooms with inside and outside corners, always buy 10–15% extra to allow for test cuts and waste."],
  },
  {
    type: 'text',
    layout: 'tip',
    anchor: "how-do-i-apply-filler",
    heading: "How Do I Apply Filler?",
    paragraphs: ["Sand any affected areas lightly before applying filler. Use a non-shrinking filler and follow the manufacturer's guidelines. For stainable products, select a filler that matches the wood colour as closely as possible.", "After the filler dries, lightly sand the area smooth before priming or painting. For stained wood, use a wax-based filler crayon — apply it after the stain has fully dried, since stain cannot penetrate over wax."],
  },
  {
    type: 'text',
    layout: 'tip',
    anchor: "size-selection",
    heading: "Choosing the Right Size",
    paragraphs: ["Crown moulding is available in sizes ranging from 2-1/4\" to 7-1/4\". As a general rule, pair ceiling height with crown width — taller ceilings accommodate and benefit from wider profiles.", "For standard 8-foot ceilings, a 3-1/2\" to 4-1/2\" crown is typical. Ceilings of 9 to 10 feet suit a 4-1/2\" to 6\" profile. For cathedral or vaulted ceilings above 10 feet, consider profiles in the 5-1/2\" to 7-1/4\" range. Bringing a sample home to hold up in the actual space is the best way to confirm the scale feels right before you commit."],
  },
  {
    type: 'text',
    layout: 'tip',
    anchor: "wood-vs-mdf",
    heading: "Wood vs. MDF",
    paragraphs: ["MDF (medium-density fiberboard) is recycled wood fibre compressed under high pressure and heat. It's available primed in 14- or 16-foot lengths only, and is an excellent choice for painted applications — it produces a very smooth, consistent finish with no grain telegraphing.", "Wood mouldings are available in varied lengths up to 16 feet and offer a kiln-dried moisture content of 6–12%. They come in natural or pre-primed finishes and are the right choice when you want a stained result or need to nail into tight or delicate locations (wood holds a nail more firmly than MDF near an edge)."],
  },
  {
    type: 'text',
    layout: 'tip',
    anchor: "tools-required",
    heading: "Tools Required",
    paragraphs: ["A standard crown moulding installation calls for:", "• Power miter saw (the most critical tool)\n• Coping saw (for coped inside corners)\n• Chalk line (useful when ceilings are not perfectly level)\n• Drill/driver for pre-drilling into hardwood or near edges\n• Hammer and nailset, or a pneumatic finishing gun\n• Carpenter's glue for corner joints\n• Wood putty or filler for nail holes\n• Paint or stain to match the finished surface"],
  },
  {
    type: 'text',
    layout: 'tip',
    anchor: "cutting-methods",
    heading: "Cutting Methods: In-Position vs. Flat",
    paragraphs: ["There are two standard approaches to cutting crown moulding:", "**In-Position Method**\nPlace the moulding at the correct spring angle (against the fence at the top, against the table at the bottom) and cut using only the mitre setting. For a 90-degree inside corner, set the mitre to 45 degrees. This approach is more intuitive for beginners and makes measuring the cut length easier — but the moulding must be held perfectly steady, and the saw must have the throat capacity to accommodate the profile.", "**Flat Method**\nLay the moulding flat on the saw table and use a compound cut (both mitre and bevel settings applied simultaneously). This is more precise since the piece sits firmly on the table with no risk of shifting, but it requires careful tracking of which edge contacts the fence and which way the profile should face. Most compound mitre saw manufacturers publish the correct angle settings for standard spring angles."],
  },
  {
    type: 'text',
    layout: 'tip',
    anchor: "curved-walls",
    heading: "Curved Walls",
    paragraphs: ["Standard rigid moulding cannot flex around curved walls. For gentle curves, Ultra-Flex moulding is an excellent option — it machines like wood, accepts paint and stain like wood, and can be bent to radius on site.", "For tighter or architectural curves, curved crown moulding must be factory pre-formed. You'll need to provide the manufacturer with the radius of the curve, whether it is concave or convex (inside or outside curve), and which face mounts to the wall. Lead times for factory-formed curved crown are typically 4–6 weeks, so plan ahead."],
  },
  {
    type: 'text',
    layout: 'tip',
    anchor: "bevel-vs-mitre",
    heading: "Understanding Bevel vs. Mitre",
    paragraphs: ["These two terms describe different adjustments on a mitre saw, and knowing the difference prevents costly cut errors:", "**Mitre** refers to rotating the saw arm horizontally on the table — moving the blade side to side relative to the fence. This is the cut used for corners in plan view (turning a corner on the floor).", "**Bevel** refers to tilting the saw blade away from vertical — moving the blade side to side through its height. This is the cut used for spring angles when laying moulding flat on the saw.", "Crown moulding cut in-position uses only mitre. Crown cut flat on the saw uses a compound of both mitre and bevel simultaneously."],
  },
  {
    type: 'cta',
    tone: 'parchment',
    heading: "Need help planning your installation?",
    text: "Bring your measurements and photos to our showroom — our team can recommend the right profiles, quantities, and tools for your project.",
    buttons: [
      { label: 'Visit the Showroom', href: '/contact' },
      { label: 'Browse FAQ', href: '/faq' },
    ],
  },
]
