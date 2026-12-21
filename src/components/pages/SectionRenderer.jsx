import { useState } from 'react'
import { Link } from 'react-router'
import staffPhoto from '../../assets/images/staff-photo-delivery-truck.jpg'

/* Photos that live in the code rather than the media library. Keyed by imageKey. */
const REPO_IMAGES = {
  'assets/images/staff-photo-delivery-truck.jpg': staffPhoto,
}
const src = (key) => REPO_IMAGES[key] ?? key

/* Button styles, copied from the existing pages. */
const WHITE_BUTTON = 'w-fit rounded-lg border border-white bg-white px-6 py-3 font-sans text-sm text-royal-blue transition-colors hover:bg-white/90'
const SOLID_LG = 'rounded-lg border border-royal-blue bg-royal-blue px-6 py-3 font-sans text-base font-medium text-white transition-colors hover:border-royal-blue-dark hover:bg-royal-blue-dark'
const OUTLINE_LG = 'rounded-lg border border-royal-blue px-6 py-3 font-sans text-base font-medium text-royal-blue transition-colors hover:bg-royal-blue hover:text-white'
const SOLID_SM = 'mt-4 inline-block rounded-lg border border-royal-blue bg-royal-blue px-5 py-2.5 font-sans text-sm font-medium text-white transition-colors hover:border-royal-blue-dark hover:bg-royal-blue-dark'
const OUTLINE_SM = 'mt-4 inline-block rounded-lg border border-gray-300 px-5 py-2.5 font-sans text-sm font-medium text-gray-700 transition-colors hover:border-royal-blue hover:text-royal-blue'

function Button({ button, className }) {
  const external = /^https?:\/\//.test(button.href)
  const cls = className ?? WHITE_BUTTON
  return external
    ? <a href={button.href} className={cls}>{button.label}</a>
    : <Link to={button.href} className={cls}>{button.label}</Link>
}

function Paragraphs({ items, lead = false, className = 'max-w-[560px] font-sans text-lg leading-relaxed text-gray-600' }) {
  return items.map((p, i) => (
    <p key={i} className={lead && i === 0 ? 'max-w-[560px] font-sans text-xl font-medium text-royal-blue' : className}>{p}</p>
  ))
}

/* One question in the FAQ list: same markup and motion as the FAQ page. */
function FaqItem({ question, answer, index }) {
  const [open, setOpen] = useState(false)
  const id = `faq-${index}`
  return (
    <div className={`border-b border-gray-100 ${index === 0 ? 'border-t' : ''}`}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-4 py-5 text-left"
      >
        <span className="font-serif text-base font-bold text-[#24140d] lg:text-[17px]">{question}</span>
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden className={`shrink-0 text-royal-blue transition-transform duration-200 ${open ? 'rotate-180' : ''}`}>
          <path d="M5 7.5l5 5 5-5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <div id={id} className={`overflow-hidden transition-all duration-200 ${open ? 'max-h-[500px] pb-5' : 'max-h-0'}`}>
        <p className="font-sans text-sm leading-relaxed text-gray-600 lg:text-base">{answer}</p>
      </div>
    </div>
  )
}

/* The statistics table body, used on its own or inside a parchment band. */
function TableBody({ s }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full font-sans text-sm">
        <thead>
          <tr className="border-b border-gray-200 text-left text-xs tracking-wide text-gray-500 uppercase">
            {s.columns.map((c) => <th key={c} className="py-3 pr-6 font-medium">{c}</th>)}
          </tr>
        </thead>
        <tbody>
          {s.rows.map((row, i) => (
            <tr key={i} className="border-b border-gray-100">
              {row.map((cell, j) => <td key={j} className="py-3 pr-6 text-gray-700">{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/* Sections drawn one at a time, each in its own block. */
const SECTIONS = {
  hero: (s) => (
    s.size === 'large' ? (
      <section className="w-full bg-[#fbfbfb] py-16 lg:py-24">
        <div className="mx-auto flex max-w-[1147px] flex-col gap-6 px-6 lg:px-8">
          <h1 className="font-serif text-3xl font-bold text-royal-blue lg:text-[36px]">{s.heading}</h1>
          {s.text && <p className="max-w-[760px] font-sans text-lg leading-relaxed text-gray-600">{s.text}</p>}
          {s.button && <Button button={s.button} className={SOLID_LG} />}
        </div>
      </section>
    ) : (
      <section className="w-full border-b border-gray-100 bg-[#fbfbfb] py-12 lg:py-16">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-4 px-6 lg:px-8">
          {s.breadcrumb && (
            <nav aria-label="Breadcrumb" className="font-sans text-sm text-gray-500">
              {s.breadcrumb.map((b, i) => (
                <span key={`${b.label}-${i}`}>
                  {i > 0 && <span className="mx-2 text-gray-300">/</span>}
                  {i === s.breadcrumb.length - 1
                    ? <span className="text-gray-700">{b.label}</span>
                    : <Link to={b.href} className="transition-colors hover:text-royal-blue">{b.label}</Link>}
                </span>
              ))}
            </nav>
          )}
          <h1 className="font-serif text-3xl leading-tight font-bold text-royal-blue lg:text-[44px]">{s.heading}</h1>
          {s.text && <p className="max-w-[620px] font-sans text-lg leading-relaxed text-gray-600">{s.text}</p>}
          {s.button && <Button button={s.button} className={SOLID_LG} />}
        </div>
      </section>
    )
  ),

  text: (s) => (
    <section className="w-full bg-white py-12 lg:py-16">
      <div className="mx-auto flex max-w-[1280px] flex-col gap-4 px-6 lg:px-8">
        {s.heading && <h2 className="font-serif text-2xl font-bold text-[#24140d]">{s.heading}</h2>}
        <Paragraphs items={s.paragraphs} />
      </div>
    </section>
  ),

  image_text: (s) => (
    <section className="w-full bg-[#fbfbfb] py-16 lg:py-24">
      <div className={`mx-auto flex max-w-[1280px] flex-col gap-10 px-6 lg:flex-row lg:items-center lg:gap-14 lg:px-8 ${s.imageSide === 'left' ? 'lg:flex-row-reverse' : ''}`}>
        <div className="flex flex-1 flex-col gap-6">
          {s.heading && <h1 className="font-serif text-3xl font-bold text-royal-blue lg:text-[36px]">{s.heading}</h1>}
          <Paragraphs items={s.paragraphs} lead />
        </div>
        <div className="w-full shrink-0 overflow-hidden rounded-2xl lg:w-[480px]">
          <img src={src(s.imageKey)} alt={s.alt} className="h-full w-full object-cover" />
        </div>
      </div>
    </section>
  ),

  product_cards: (s) => (
    <section className="w-full bg-white py-16 lg:py-20">
      <div className="mx-auto max-w-[1280px] px-6 lg:px-8">
        {s.heading && <h2 className="mb-8 font-serif text-2xl font-bold text-[#24140d]">{s.heading}</h2>}
        <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {s.productCodes.map((code) => (
            <li key={code} className="rounded-2xl border border-gray-100 bg-[#fbfbfb] p-6 font-sans text-sm text-gray-700">{code}</li>
          ))}
        </ul>
      </div>
    </section>
  ),

  cta: (s) => (s.tone === 'parchment' ? (
    <section className="w-full bg-parchment py-14 lg:py-16">
      <div className="mx-auto flex max-w-[1280px] flex-col items-center gap-5 px-6 text-center lg:px-8">
        <h2 className="font-serif text-2xl font-bold text-royal-blue lg:text-[30px]">{s.heading}</h2>
        {s.text && <p className="max-w-[560px] font-sans text-base text-gray-600">{s.text}</p>}
        <div className="flex flex-wrap justify-center gap-4">
          {s.buttons.map((b, i) => <Button key={b.label} button={b} className={i === 0 ? SOLID_LG : OUTLINE_LG} />)}
        </div>
      </div>
    </section>
  ) : (
    <section className="w-full bg-royal-blue py-16 lg:py-20">
      <div className="mx-auto flex max-w-[1147px] flex-col items-start gap-5 px-6 lg:px-8">
        <h2 className="font-serif text-2xl font-bold text-white lg:text-3xl">{s.heading}</h2>
        {s.text && <p className="max-w-[640px] font-sans text-base leading-relaxed text-white/80">{s.text}</p>}
        <div className="flex flex-wrap gap-4">
          {s.buttons.map((b) => <Button key={b.label} button={b} />)}
        </div>
      </div>
    </section>
  )),

  faq: (s) => (
    <section className="w-full bg-white py-16 lg:py-20">
      <div className="mx-auto max-w-[1280px] px-6 lg:px-8">
        <div className={`grid grid-cols-1 gap-12 ${s.aside ? 'lg:grid-cols-[1fr_340px] lg:gap-16' : ''}`}>
          <div className="max-w-[760px]">
            {s.heading && <h2 className="mb-4 font-serif text-2xl font-bold text-[#24140d]">{s.heading}</h2>}
            {s.items.map((q, i) => <FaqItem key={i} question={q.question} answer={q.answer} index={i} />)}
          </div>
          {s.aside && (
            <aside className="flex flex-col gap-6 lg:pt-1">
              {s.aside.map((a, i) => (
                <div key={i} className="rounded-2xl border border-gray-100 bg-[#fbfbfb] p-6">
                  <p className="font-serif text-base font-bold text-[#24140d]">{a.heading}</p>
                  <p className="mt-2 font-sans text-sm leading-relaxed text-gray-600">{a.text}</p>
                  <Button button={a.button} className={i === 0 ? SOLID_SM : OUTLINE_SM} />
                </div>
              ))}
            </aside>
          )}
        </div>
      </div>
    </section>
  ),

  spec_table: (s) => (
    <section className="w-full bg-white py-16 lg:py-20">
      <div className="mx-auto max-w-[1280px] px-6 lg:px-8">
        {s.heading && <h2 className="mb-6 font-serif text-2xl font-bold text-[#24140d]">{s.heading}</h2>}
        <TableBody s={s} />
      </div>
    </section>
  ),

  gallery: (s) => (
    <section className="w-full bg-white py-16 lg:py-20">
      <div className="mx-auto max-w-[1280px] px-6 lg:px-8">
        {s.heading && <h2 className="mb-8 font-serif text-2xl font-bold text-[#24140d]">{s.heading}</h2>}
        <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {s.images.map((img, i) => (
            <li key={i} className="overflow-hidden rounded-2xl">
              <img src={src(img.imageKey)} alt={img.alt} className="h-full w-full object-cover" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  ),
}

/* Consecutive sections that share a band are drawn inside one band, as on the original pages. */
function bandOf(s) {
  if (s.type === 'text' && s.layout === 'card') return 'cards'
  if (s.band === 'parchment') return 'parchment'
  return null
}

function CardRow({ s }) {
  return s.paragraphs.map((p, i) => (
    <div key={i} className="flex flex-col gap-3 rounded-2xl border border-gray-100 bg-[#fbfbfb] p-8 lg:flex-row lg:items-start lg:gap-10">
      <p className="font-serif text-xl font-bold text-royal-blue lg:w-[280px] lg:shrink-0">{s.heading}</p>
      <p className="font-sans text-base leading-relaxed text-gray-600">{p}</p>
    </div>
  ))
}

/* Figures shown as white cards: large figure, then its label. Same styling as the original statistics. */
function StatCards({ s }) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
      {s.rows.map((row, i) => (
        <div key={i} className="flex flex-col gap-2 rounded-2xl bg-white p-8 text-center">
          <p className="font-serif text-3xl font-bold text-royal-blue">{row[0]}</p>
          <p className="font-sans text-sm leading-relaxed text-gray-600">{row[1]}</p>
        </div>
      ))}
    </div>
  )
}

function BandItem({ s }) {
  if (s.type === 'spec_table') return s.layout === 'stat-cards' ? <StatCards s={s} /> : <TableBody s={s} />
  return (
    <div className="flex flex-col gap-3">
      {s.heading && <h2 className="font-serif text-2xl font-bold text-royal-blue">{s.heading}</h2>}
      {s.paragraphs.map((p, i) => <p key={i} className="font-sans text-base leading-relaxed text-gray-600">{p}</p>)}
    </div>
  )
}

function Band({ kind, children }) {
  if (kind === 'cards') {
    return (
      <section className="w-full bg-white py-16 lg:py-20">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-6 px-6 lg:px-8">{children}</div>
      </section>
    )
  }
  return (
    <section className="w-full bg-parchment py-16 lg:py-20">
      <div className="mx-auto flex max-w-[1280px] flex-col gap-10 px-6 lg:px-8">{children}</div>
    </section>
  )
}

export default function SectionRenderer({ sections }) {
  const out = []
  let i = 0
  while (i < sections.length) {
    const band = bandOf(sections[i])
    if (!band) {
      const s = sections[i]
      const draw = SECTIONS[s.type]
      if (draw) out.push(<div key={i}>{draw(s)}</div>)
      i++
      continue
    }
    const start = i
    const run = []
    while (i < sections.length && bandOf(sections[i]) === band) { run.push(sections[i]); i++ }
    out.push(
      <Band key={`band-${start}`} kind={band}>
        {run.map((s, j) => (band === 'cards'
          ? <CardRow key={j} s={s} />
          : <BandItem key={j} s={s} />))}
      </Band>
    )
  }
  return <>{out}</>
}
