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
const PANEL_BUTTON = 'mt-2 w-fit rounded-lg border border-royal-blue bg-royal-blue px-6 py-3 font-sans text-sm text-white transition-colors hover:border-royal-blue-dark hover:bg-royal-blue-dark'

function Button({ button, className }) {
  const external = /^(https?:|tel:)/.test(button.href)
  const cls = className ?? WHITE_BUTTON
  return external
    ? <a href={button.href} className={cls}>{button.label}</a>
    : <Link to={button.href} className={cls}>{button.label}</Link>
}

/* Text with links written [label](href). */
function Rich({ text, linkClass = 'underline hover:opacity-80', spaced = false }) {
  const out = []
  /* Where the original markup had the spaces beside a link as their own text (spaced), keep them apart. */
  const pushText = (str) => {
    if (!spaced) return out.push(str)
    const [, lead, core, trail] = /^(\s*)([\s\S]*?)(\s*)$/.exec(str)
    if (lead) out.push(lead)
    if (core) out.push(core)
    if (trail) out.push(trail)
  }
  const re = /\[([^\]]+)\]\(([^)\s]+)\)/g
  let last = 0
  let k = 0
  let m
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) pushText(text.slice(last, m.index))
    const [, label, href] = m
    out.push(/^(https?:|tel:)/.test(href)
      ? <a key={k++} href={href} className={linkClass}>{label}</a>
      : <Link key={k++} to={href} className={linkClass}>{label}</Link>)
    last = re.lastIndex
  }
  if (last < text.length) pushText(text.slice(last))
  return <>{out}</>
}

function Breadcrumb({ crumbs }) {
  return (
    <nav aria-label="Breadcrumb" className="font-sans text-sm text-gray-500">
      {crumbs.map((b, i) => (
        <span key={`${b.label}-${i}`}>
          {i > 0 && <span className="mx-2 text-gray-300">/</span>}
          {i === crumbs.length - 1
            ? <span className="text-gray-700">{b.label}</span>
            : b.href
              ? <Link to={b.href} className="transition-colors hover:text-royal-blue">{b.label}</Link>
              : <span>{b.label}</span>}
        </span>
      ))}
    </nav>
  )
}

/* Light hero with the text in one column and the enquiry form beside it, the list of services below the intro. */
function formHero(s, slots) {
  return (
    <section className="w-full border-b border-gray-100 bg-[#fbfbfb] pt-12 pb-16 lg:pt-16 lg:pb-24">
      <div className="mx-auto max-w-[1280px] px-6 lg:px-8">
        {s.breadcrumb && <Breadcrumb crumbs={s.breadcrumb} />}
        <div className="mt-5 grid grid-cols-1 gap-10 lg:grid-cols-[1fr_minmax(0,420px)] lg:gap-16">
          <div className="flex flex-col">
            {s.eyebrow && <p className="font-sans text-sm font-bold tracking-wide text-royal-blue uppercase">{s.eyebrow}</p>}
            <h1 className="mt-4 font-serif text-3xl leading-tight font-bold text-royal-blue lg:text-[44px]">{s.heading}</h1>
            {s.text && <p className="mt-4 max-w-[620px] font-sans text-lg leading-relaxed text-gray-600">{s.text}</p>}
            {s.columnHeading && <h2 className="mt-10 mb-7 font-serif text-2xl font-bold text-[#24140d] lg:mt-12 lg:text-[30px]">{s.columnHeading}</h2>}
            {s.items.map((it, i) => (
              <div key={i} className="flex flex-col gap-3 pb-7">
                <p className="font-serif text-xl font-bold text-royal-blue">{it.title}</p>
                <p className="font-sans text-base leading-relaxed text-gray-600 lg:text-lg">{it.body}</p>
              </div>
            ))}
            {s.more && (
              <div className="flex flex-col gap-3 border-t border-gray-200 pt-7">
                <p className="font-serif text-xl font-bold text-royal-blue">{s.more.title}</p>
                <p className="font-sans text-base leading-relaxed text-gray-600 lg:text-lg">
                  <Rich text={s.more.body} linkClass="text-royal-blue underline" spaced />
                </p>
                <Link to={s.more.link.href} className="mt-1 inline-flex w-fit items-center gap-1.5 font-sans text-sm font-medium text-royal-blue hover:underline">
                  {s.more.link.label}
                  <span aria-hidden>&rarr;</span>
                </Link>
              </div>
            )}
          </div>
          <div className="lg:sticky lg:top-8 lg:self-start">{slots?.[s.sideSlot]}</div>
        </div>
      </div>
    </section>
  )
}

/* Parchment hero: title and text on the left, a small schedule card on the right. */
function asideHero(s) {
  return (
    <section className="w-full bg-parchment py-16 lg:py-20">
      <div className="mx-auto max-w-[1280px] px-6 lg:px-8">
        {s.breadcrumb && <Breadcrumb crumbs={s.breadcrumb} />}
        <div className="mt-6 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-col gap-5">
            <h1 className="max-w-[620px] font-serif text-3xl leading-tight font-bold text-royal-blue lg:text-[44px]">{s.heading}</h1>
            {s.text && <p className="max-w-[560px] font-sans text-lg leading-relaxed text-gray-600">{s.text}</p>}
          </div>
          {s.card && (
            <div className="shrink-0 rounded-2xl border border-royal-blue/15 bg-white px-6 py-5">
              <p className="font-sans text-xs font-bold tracking-wide text-royal-blue uppercase">{s.card.eyebrow}</p>
              <p className="mt-1.5 font-serif text-2xl font-bold text-[#24140d]">{s.card.value}</p>
              {s.card.text && <p className="mt-1 max-w-[260px] font-sans text-sm text-gray-600">{s.card.text}</p>}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

/* The contact intro: heading, text and the details; the contact form and the map are code blocks. */
function contactHero(s, slots) {
  return (
    <section className="w-full bg-[#fbfbfb]">
      <div className="mx-auto flex max-w-[1147px] flex-col gap-14 px-6 py-16 lg:flex-row lg:px-8 lg:py-24">
        <div className="flex flex-1 flex-col gap-8">
          <div className="flex flex-col gap-4">
            <h1 className="font-serif text-3xl font-bold text-royal-blue lg:text-[36px]">{s.heading}</h1>
            <p className="font-sans text-lg leading-relaxed text-gray-600">{s.text}</p>
          </div>
          <div className="flex flex-col gap-6 font-sans text-lg text-gray-600">
            {s.details.map((d) => (
              <div key={d.label}>
                <p className="font-medium text-royal-blue">{d.label}</p>
                {d.lines.map((l, i) => <p key={i}><Rich text={l} linkClass="hover:underline" /></p>)}
              </div>
            ))}
          </div>
        </div>
        {slots?.['contact-form']}
      </div>
      {slots?.map}
    </section>
  )
}

/* Numbered steps, each in its own card, with an optional diagram beside the text; optional pairs of cards after. */
function stepsSection(s) {
  return (
    <section className="w-full bg-white py-16 lg:py-20">
      <div className="mx-auto flex max-w-[1100px] flex-col gap-8 px-6 lg:px-8">
        {s.items.map((st, i) => (
          <section key={i} className="flex flex-col gap-5 rounded-2xl border border-gray-100 bg-white p-6 lg:p-8">
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-royal-blue font-sans text-sm font-bold text-white">{i + 1}</span>
              <h2 className="font-serif text-xl font-bold text-royal-blue lg:text-2xl">{st.title}</h2>
            </div>
            {st.image ? (
              <div className="grid gap-8 md:grid-cols-[1fr_280px] md:items-center">
                {st.rows ? (
                  <dl className="divide-y divide-gray-100">
                    {st.rows.map((r) => (
                      <div key={r.term} className="grid gap-1 py-3 sm:grid-cols-[180px_1fr] sm:gap-6">
                        <dt className="font-sans text-sm font-semibold text-tundora">{r.term}</dt>
                        <dd className="font-sans text-sm leading-relaxed text-gray-600">{r.value}</dd>
                      </div>
                    ))}
                  </dl>
                ) : (
                  <p className="font-sans text-base leading-relaxed text-gray-600">{st.body}</p>
                )}
                <img src={st.image.src} alt={st.image.alt} className="w-full rounded-xl bg-[#fbfbfb] p-4" loading="lazy" />
              </div>
            ) : (
              <p className="font-sans text-base leading-relaxed text-gray-600">{st.body}</p>
            )}
            {st.after && <p className="mt-6 font-sans text-base leading-relaxed text-gray-600">{st.after}</p>}
          </section>
        ))}
        {s.pairs && (
          <div className="grid gap-6 md:grid-cols-2">
            {s.pairs.map((pr) => (
              <div key={pr.title} className="flex flex-col gap-4 rounded-2xl border border-gray-100 bg-[#fbfbfb] p-6">
                <h2 className="font-serif text-xl font-bold text-tundora">{pr.title}</h2>
                <ul className="flex flex-col gap-2 font-sans text-sm leading-relaxed text-gray-600">
                  {pr.items.map((x) => <li key={x}>• {x}</li>)}
                </ul>
                {pr.note && <p className="font-sans text-sm text-gray-500">{pr.note}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

/* A heading with a code block below it (the downloads list). */
function resourcesBand(s, slots) {
  return (
    <section className="w-full bg-[#fbfbfb] py-16 lg:py-20">
      <div className="mx-auto max-w-[1280px] px-6 lg:px-8">
        <h2 className="font-serif text-2xl font-bold text-royal-blue lg:text-3xl">{s.heading}</h2>
        <div className="mt-8">{slots?.downloads}</div>
      </div>
    </section>
  )
}

/* A short list with ticks, and an optional side panel with its own list. */
function listAside(s) {
  return (
    <section className="w-full bg-white py-16 lg:py-20">
      <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-12 px-6 lg:grid-cols-[1fr_minmax(0,440px)] lg:gap-20 lg:px-8">
        <div>
          <h2 className="mb-8 font-serif text-2xl font-bold text-[#24140d] lg:text-[30px]">{s.heading}</h2>
          <ul className="grid grid-cols-1 gap-x-10 sm:grid-cols-2">
            {s.items.map((item) => (
              <li key={item} className="flex items-center gap-3 border-b border-gray-100 py-3.5 font-sans text-base text-gray-700">
                <svg viewBox="0 0 20 20" aria-hidden className="h-4 w-4 shrink-0 text-royal-blue" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 10.5 8 14.5 16 6" />
                </svg>
                {item}
              </li>
            ))}
          </ul>
          {s.note && <p className="mt-6 font-sans text-base text-gray-600">{s.note}</p>}
        </div>
        {s.aside && (
          <aside className="flex h-fit flex-col gap-5 rounded-2xl bg-[#fbfbfb] p-8">
            <p className="font-serif text-xl font-bold text-[#24140d]">{s.aside.heading}</p>
            <ul className="flex flex-col gap-4">
              {s.aside.items.map((item) => (
                <li key={item} className="flex items-start gap-3 font-sans text-sm leading-relaxed text-gray-600">
                  <span aria-hidden className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-royal-blue/50" />
                  {item}
                </li>
              ))}
            </ul>
          </aside>
        )}
      </div>
    </section>
  )
}

/* Hero for the delivery page: the answer (where we deliver) beside the headline. */
function areasHero(s) {
  return (
    <section className="w-full bg-white py-16 lg:py-24">
      <div className="mx-auto max-w-[1280px] px-6 lg:px-8">
        {s.breadcrumb && <Breadcrumb crumbs={s.breadcrumb} />}
        <div className="mt-6 grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,460px)_1fr] lg:gap-20">
          <div className="flex flex-col gap-6">
            <h1 className="font-serif text-3xl leading-tight font-bold text-royal-blue lg:text-[44px]">{s.heading}</h1>
            <p className="font-sans text-lg leading-relaxed text-gray-600">{s.text}</p>
            <Button button={s.button} className="w-fit rounded-lg bg-royal-blue px-6 py-3.5 font-sans text-base font-medium text-white transition-colors hover:bg-royal-blue-dark" />
          </div>
          <div className="flex flex-col gap-4">
            <p className="font-sans text-sm font-bold tracking-wide text-royal-blue uppercase">{s.areasLabel}</p>
            <ul className="flex flex-wrap gap-x-3 gap-y-3">
              {s.areas.map((a) => (
                <li key={a} className="rounded-lg border border-royal-blue/15 bg-[#fbfbfb] px-5 py-2.5 font-serif text-lg text-[#24140d]">{a}</li>
              ))}
              {s.extra && <li className="rounded-lg border border-dashed border-royal-blue/30 px-5 py-2.5 font-sans text-base text-royal-blue">{s.extra}</li>}
            </ul>
            {s.note && <p className="pt-2 font-sans text-sm text-gray-500">{s.note}</p>}
          </div>
        </div>
      </div>
    </section>
  )
}

/* Line icons for the promises band (24px grid, currentColor, round joins). */
function DeliveryIcon({ name }) {
  const shapes = {
    tag: (
      <>
        <path d="M11.6 2.9H4.5a1.6 1.6 0 0 0-1.6 1.6v7.1c0 .43.17.83.47 1.13l7.2 7.2a1.6 1.6 0 0 0 2.26 0l7.2-7.2a1.6 1.6 0 0 0 0-2.26l-7.2-7.2a1.6 1.6 0 0 0-1.13-.47Z" />
        <circle cx="7.5" cy="7.5" r="1.3" />
      </>
    ),
    shield: <path d="M12 21.2c4.4-1.9 6.6-5 6.6-9.3V5.8L12 3.2 5.4 5.8v6.1c0 4.3 2.2 7.4 6.6 9.3Z" />,
    clipboard: (
      <>
        <path d="M9.4 4.6H7.6a1.9 1.9 0 0 0-1.9 1.9v12.6a1.9 1.9 0 0 0 1.9 1.9h8.8a1.9 1.9 0 0 0 1.9-1.9V6.5a1.9 1.9 0 0 0-1.9-1.9h-1.8" />
        <rect x="9.4" y="2.8" width="5.2" height="3.6" rx="1.1" />
        <path d="M9.5 13.6l1.9 1.9 3.5-3.9" />
      </>
    ),
    truck: (
      <>
        <rect x="2.8" y="6.4" width="10" height="9.4" rx="1.4" />
        <path d="M12.8 9.9h3.4l3.2 3.1v2.8h-6.6" />
        <circle cx="7.1" cy="18.3" r="1.9" />
        <circle cx="16.3" cy="18.3" r="1.9" />
        <path d="M9 18.3h5.4" />
      </>
    ),
  }
  return (
    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" aria-hidden className="text-royal-blue" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
      {shapes[name]}
    </svg>
  )
}

/* Four promises across one band, with dividers between them on wide screens. */
function promisesSection(s) {
  return (
    <section className="w-full bg-[#fbfbfb] py-16 lg:py-20">
      <div className="mx-auto max-w-[1280px] px-6 lg:px-8">
        <div className="grid grid-cols-1 divide-y divide-gray-100 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          {s.items.map((it) => (
            <div key={it.title} className="flex flex-col gap-2 py-6 lg:px-7 lg:py-0 lg:first:pl-0 lg:last:pr-0">
              <DeliveryIcon name={it.icon} />
              <p className="mt-2 font-serif text-lg leading-snug font-bold text-[#24140d]">{it.title}</p>
              <p className="font-sans text-sm leading-relaxed text-gray-600">{it.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* A plain white band holding the shared downloads list (code block). */
function downloadsList(slots) {
  return (
    <section className="w-full bg-white py-16 lg:py-20">
      <div className="mx-auto max-w-[1280px] px-6 lg:px-8">{slots?.downloads}</div>
    </section>
  )
}

/* A single line worth pulling out, on parchment, with a phone link under it. */
function quoteSection(s) {
  return (
    <section className="w-full bg-parchment py-16 lg:py-20">
      <div className="mx-auto max-w-[900px] px-6 text-center lg:px-8">
        <p className="font-serif text-2xl leading-snug font-bold text-royal-blue lg:text-[32px]">{s.heading}</p>
        <p className="mt-5 font-sans text-base text-gray-600">
          <Rich text={s.text} linkClass="font-medium text-royal-blue underline" spaced />
        </p>
      </div>
    </section>
  )
}

/* A blue band with a headline and a large phone button on the right. */
function priceSection(s) {
  return (
    <section className="w-full bg-royal-blue py-16 lg:py-20">
      <div className="mx-auto grid max-w-[1280px] grid-cols-1 items-center gap-10 px-6 lg:grid-cols-[1fr_auto] lg:gap-16 lg:px-8">
        <div className="flex flex-col gap-4">
          {s.eyebrow && <p className="font-sans text-sm font-bold tracking-wide text-white/60 uppercase">{s.eyebrow}</p>}
          <h2 className="max-w-[680px] font-serif text-2xl leading-snug font-bold text-white lg:text-[32px]">{s.heading}</h2>
          <p className="font-sans text-base text-white/80">{s.text}</p>
        </div>
        <Button button={s.button} className="shrink-0 rounded-lg bg-white px-7 py-4 text-center font-sans text-lg font-medium text-royal-blue transition-colors hover:bg-parchment" />
      </div>
    </section>
  )
}

/* Blue hero with the photo on the right (the service pages). */
function splitHero(s) {
  const crumbs = s.breadcrumb ?? []
  return (
    <section className="w-full bg-royal-blue">
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 lg:grid-cols-[1fr_42%]">
        <div className="flex flex-col justify-center gap-5 px-6 py-16 lg:py-24 lg:pl-[max(2rem,calc((100vw-1280px)/2))] lg:pr-14">
          {crumbs.length > 0 && (
            <nav aria-label="Breadcrumb" className="font-sans text-sm text-white/70">
              {crumbs.map((b, i) => (
                <span key={`${b.label}-${i}`}>
                  {i > 0 && <span className="mx-2 text-white/40">/</span>}
                  <span className={i === crumbs.length - 1 ? 'text-white' : undefined}>{b.label}</span>
                </span>
              ))}
            </nav>
          )}
          {s.eyebrow && <p className="font-sans text-sm font-bold tracking-wide text-white/70 uppercase">{s.eyebrow}</p>}
          <h1 className="font-serif text-3xl leading-tight font-bold text-white lg:text-[44px]">{s.heading}</h1>
          {s.text && <p className="max-w-[540px] font-sans text-lg leading-relaxed text-white/80">{s.text}</p>}
        </div>
        {s.imageKey && (
          <div className="relative min-h-[260px] lg:min-h-[480px]">
            <img src={src(s.imageKey)} alt={s.alt ?? ''} className="absolute inset-0 h-full w-full object-cover" />
          </div>
        )}
      </div>
    </section>
  )
}

/* Reasons (title and text pairs), with an optional callout and an optional code block beside them. */
function reasonsSection(s, slots) {
  const split = Boolean(s.sideSlot)
  return (
    <section className="w-full bg-white py-16 lg:py-24">
      <div className={`mx-auto max-w-[1280px] px-6 lg:px-8 ${split ? 'grid grid-cols-1 gap-12 lg:grid-cols-[1fr_minmax(0,420px)] lg:gap-16' : ''}`}>
        <div>
          {s.heading && <h2 className="mb-10 font-serif text-2xl font-bold text-[#24140d] lg:text-[30px]">{s.heading}</h2>}
          <div className="flex flex-col">
            {s.items.map((it, i) => (
              <div key={i} className={`flex flex-col gap-3 py-7 ${i > 0 ? 'border-t border-gray-100' : 'pt-0'}`}>
                <p className="font-serif text-xl font-bold text-royal-blue">{it.title}</p>
                <p className="font-sans text-base leading-relaxed text-gray-600 lg:text-lg">{it.body}</p>
              </div>
            ))}
          </div>
          {s.callout && (
            <p className="mt-8 rounded-2xl bg-[#fbfbfb] px-6 py-5 font-sans text-base leading-relaxed font-medium text-royal-blue lg:text-lg">
              <Rich text={s.callout} linkClass="underline" spaced />
            </p>
          )}
        </div>
        {split && <div className="lg:-mt-8 lg:sticky lg:top-8 lg:self-start">{slots?.[s.sideSlot]}</div>}
      </div>
    </section>
  )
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

/* Sections drawn one at a time, each in its own block. */
const SECTIONS = {
  hero: (s, slots) => (
    s.size === 'areas' ? areasHero(s) : s.size === 'contact' ? contactHero(s, slots) : s.size === 'form' ? formHero(s, slots) : s.size === 'aside' ? asideHero(s) : s.size === 'split' ? splitHero(s) : s.size === 'index' ? (
      <section className="w-full bg-[#fbfbfb] py-16 lg:py-20">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-6 px-6 lg:px-8">
          <h1 className="font-serif text-3xl font-bold text-royal-blue lg:text-[36px]">{s.heading}</h1>
          {s.text && <p className="max-w-[640px] font-sans text-lg leading-relaxed text-gray-600">{s.text}</p>}
        </div>
      </section>
    ) : s.size === 'large' ? (
      <section className="w-full bg-[#fbfbfb] py-16 lg:py-24">
        <div className="mx-auto flex max-w-[1147px] flex-col gap-6 px-6 lg:px-8">
          {s.eyebrow && <p className="font-sans text-xs font-bold tracking-wide text-royal-blue uppercase">{s.eyebrow}</p>}
          <h1 className="font-serif text-3xl font-bold text-royal-blue lg:text-[36px]">{s.heading}</h1>
          {s.text && <p className={`${s.textWidth === 'narrow' ? 'max-w-[700px]' : 'max-w-[760px]'} font-sans text-lg leading-relaxed text-gray-600`}>{s.text}</p>}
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

  text: (s, slots) => s.layout === 'reasons' ? reasonsSection(s, slots) : s.layout === 'price' ? priceSection(s) : s.layout === 'list-and-aside' ? listAside(s) : s.layout === 'steps' ? stepsSection(s) : s.layout === 'promises' ? promisesSection(s) : s.layout === 'quote' ? quoteSection(s) : s.layout === 'downloads-list' ? downloadsList(slots) : s.layout === 'resources-band' ? resourcesBand(s, slots) : (
    <section className="w-full bg-white py-12 lg:py-16">
      <div className="mx-auto flex max-w-[1280px] flex-col gap-4 px-6 lg:px-8">
        {s.heading && <h2 className="font-serif text-2xl font-bold text-[#24140d]">{s.heading}</h2>}
        {s.paragraphs && <Paragraphs items={s.paragraphs} />}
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
        {s.text && <p className="max-w-[560px] font-sans text-base text-gray-600"><Rich text={s.text} linkClass="font-medium text-royal-blue underline" spaced={s.spacedLinks} /></p>}
        <div className={`${s.buttons.length === 1 ? 'mt-1 ' : ''}flex flex-wrap justify-center gap-4`}>
          {/* A single button in the parchment band is outlined, as on the Glossary page. */}
          {s.buttons.map((b, i) => <Button key={b.label} button={b} className={s.buttons.length === 1 || i > 0 ? OUTLINE_LG : SOLID_LG} />)}
        </div>
      </div>
    </section>
  ) : s.layout === 'centred' ? (
    <section className="w-full bg-royal-blue py-14 lg:py-16">
      <div className="mx-auto flex max-w-[1280px] flex-col items-center gap-6 px-6 text-center lg:px-8">
        <h2 className="font-serif text-2xl font-bold text-white lg:text-[30px]">{s.heading}</h2>
        {s.text && <p className="max-w-[560px] font-sans text-base text-white/80"><Rich text={s.text} /></p>}
        <div className="flex flex-wrap justify-center gap-4">
          {s.buttons.map((b) => <Button key={b.label} button={b} className="rounded-lg bg-white px-6 py-3.5 font-sans text-base font-medium text-royal-blue transition-colors hover:bg-parchment" />)}
        </div>
      </div>
    </section>
  ) : (
    <section className="w-full bg-royal-blue py-16 lg:py-20">
      <div className="mx-auto flex max-w-[1147px] flex-col items-start gap-5 px-6 lg:px-8">
        {s.eyebrow && <p className="font-sans text-xs font-bold tracking-wide text-white/70 uppercase">{s.eyebrow}</p>}
        <h2 className="font-serif text-2xl font-bold text-white lg:text-3xl">{s.heading}</h2>
        {s.text && <p className="max-w-[640px] font-sans text-base leading-relaxed text-white/80">{s.text}</p>}
        <div className={`${s.buttons.length === 1 && !s.text ? 'mt-2 ' : ''}flex flex-wrap gap-4`}>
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
  if (s.type === 'text' && (s.layout === 'letter-index' || s.layout === 'definitions')) return 'glossary'
  if (s.type === 'text' && s.layout === 'tip') return 'tips'
  if (s.type === 'text' && s.layout === 'photo-tile') return 'photos'
  if (s.type === 'text' && s.layout === 'link-card') return 'links'
  if (s.type === 'text' && s.layout === 'value-card') return 'values'
  if (s.band === 'parchment' || s.band === 'white') return s.band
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

function Tile({ s }) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-gray-100 bg-[#fbfbfb] p-6 transition-shadow duration-300 hover:shadow-lg">
      <p className="font-serif text-lg font-bold text-[#24140d]">{s.heading}</p>
      <p className="font-sans text-sm leading-relaxed text-gray-600">{s.paragraphs[0]}</p>
    </div>
  )
}

function Checklist({ s }) {
  return (
    <div className="flex flex-col gap-5">
      <h2 className="font-serif text-2xl font-bold text-royal-blue">{s.heading}</h2>
      <ul className="flex flex-col gap-4">
        {s.paragraphs.map((item) => (
          <li key={item} className="flex items-start gap-3">
            <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-royal-blue/10 text-royal-blue">
              <svg width="14" height="14" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M4 10.5l4 4 8-9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <span className="font-sans text-base leading-relaxed text-gray-600">{item}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Panel({ s }) {
  return (
    <div className="flex flex-col gap-5 rounded-2xl border border-royal-blue/20 bg-white p-8">
      <p className="font-serif text-lg leading-snug font-bold text-[#24140d]">{s.heading}</p>
      {s.text && <p className="font-sans text-base leading-relaxed text-gray-600">{s.text}</p>}
      {s.note && <p className="mt-2 font-serif text-base font-bold text-royal-blue">{s.note}</p>}
      {s.buttons.map((b) => <Button key={b.label} button={b} className={PANEL_BUTTON} />)}
    </div>
  )
}

function StatBand({ s }) {
  if (s.layout === 'stat-cards') return <StatCards s={s} />
  return <TableBody s={s} />
}

function BandItem({ s }) {
  if (s.type === 'spec_table') return <StatBand s={s} />
  if (s.type === 'cta') return <Panel s={s} />
  return (
    <div className="flex flex-col gap-3">
      {s.heading && <h2 className="font-serif text-2xl font-bold text-royal-blue">{s.heading}</h2>}
      {(s.paragraphs ?? []).map((p, i) => <p key={i} className="font-sans text-base leading-relaxed text-gray-600">{p}</p>)}
    </div>
  )
}

/* Lays out one band's sections. Runs of tiles share a grid; a checklist followed by a panel sit side by side. */
function bandChildren(run, band) {
  const out = []
  let i = 0
  while (i < run.length) {
    const s = run[i]
    if (band === 'white' && s.type === 'text' && s.layout === 'tile') {
      const tiles = []
      while (i < run.length && run[i].type === 'text' && run[i].layout === 'tile') tiles.push(run[i++])
      out.push(
        <div key={`tiles-${i}`} className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {tiles.map((t, j) => <Tile key={j} s={t} />)}
        </div>
      )
      continue
    }
    if (band === 'parchment' && s.type === 'text' && s.layout === 'checklist' && run[i + 1]?.type === 'cta' && run[i + 1].layout === 'panel') {
      out.push(
        <div key={`split-${i}`} className="grid grid-cols-1 gap-12 lg:grid-cols-2">
          <Checklist s={s} />
          <Panel s={run[i + 1]} />
        </div>
      )
      i += 2
      continue
    }
    out.push(<BandItem key={`item-${i}`} s={s} />)
    i++
  }
  return out
}

/* Letter index and term groups, as on the Glossary page. */
function glossaryChildren(run) {
  const index = run.filter((s) => s.layout === 'letter-index')
  const groups = run.filter((s) => s.layout === 'definitions')
  return (
    <>
      {index.map((s, i) => (
        <div key={`ix-${i}`} className="mb-10 flex flex-wrap gap-2">
          {s.paragraphs.map((l) => (
            <a key={l} href={`#letter-${l}`} className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 font-body text-sm font-bold text-gray-600 transition-colors hover:border-royal-blue hover:bg-royal-blue hover:text-white">{l}</a>
          ))}
        </div>
      ))}
      <div className="flex flex-col gap-12">
        {groups.map((s) => (
          <div key={s.letter} id={`letter-${s.letter}`}>
            <div className="mb-6 flex items-center gap-4">
              <span className="font-serif text-3xl font-bold text-royal-blue">{s.letter}</span>
              <div className="h-px flex-1 bg-gray-100" />
            </div>
            <dl className="grid grid-cols-1 gap-px bg-gray-100 overflow-hidden rounded-2xl border border-gray-100 lg:grid-cols-2">
              {s.items.map((e) => (
                <div key={e.term} className="flex flex-col gap-2 bg-white p-6">
                  <dt className="font-serif text-base font-bold text-[#24140d]">{e.term}</dt>
                  <dd className="font-sans text-sm leading-relaxed text-gray-600">{e.definition}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
    </>
  )
}

function Band({ kind, children }) {
  if (kind === 'glossary') {
    return (
      <section className="w-full bg-white py-12 lg:py-16">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-8">{children}</div>
      </section>
    )
  }
  if (kind === 'cards') {
    return (
      <section className="w-full bg-white py-16 lg:py-20">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-6 px-6 lg:px-8">{children}</div>
      </section>
    )
  }
  const bg = kind === 'white' ? 'bg-white' : 'bg-parchment'
  return (
    <section className={`w-full ${bg} py-16 lg:py-20`}>
      <div className="mx-auto flex max-w-[1280px] flex-col gap-10 px-6 lg:px-8">{children}</div>
    </section>
  )
}

/* A numbered value card, as on the Core Values page. */
function ValueCard({ n, s }) {
  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-gray-100 bg-[#fbfbfb] p-8 transition-shadow duration-300 hover:shadow-lg">
      <span className="font-serif text-sm font-bold text-royal-blue/40">{String(n).padStart(2, '0')}</span>
      <p className="font-serif text-xl font-bold text-[#24140d]">{s.heading}</p>
      <p className="font-sans text-base leading-relaxed text-gray-600">{s.paragraphs[0]}</p>
    </div>
  )
}

/* A whole card that links to a page, as on the resources index. */
function LinkCard({ s }) {
  return (
    <Link to={s.link.href} className="group flex flex-col gap-4 rounded-2xl border border-gray-100 bg-[#fbfbfb] p-8 transition-shadow duration-300 hover:shadow-lg">
      <p className="font-serif text-xl font-bold text-[#24140d] group-hover:text-royal-blue">{s.heading}</p>
      {s.paragraphs && <p className="font-sans text-base leading-relaxed text-gray-600">{s.paragraphs[0]}</p>}
      <span className="mt-auto inline-flex items-center gap-1.5 pt-2 font-sans text-sm font-medium text-royal-blue">
        {s.link.label}
        <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">&rarr;</span>
      </span>
    </Link>
  )
}

/* A photo card: image, title, text and an optional link, as on the panelling page. */
function PhotoTile({ s }) {
  const link = s.link
  const external = link && /^https?:\/\//.test(link.href)
  const linkCls = 'font-sans text-sm font-medium text-royal-blue transition-colors hover:text-royal-blue-dark'
  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-gray-100 bg-[#fbfbfb] transition-shadow duration-300 hover:shadow-lg">
      <div className="h-52 overflow-hidden">
        <img src={src(s.imageKey)} alt={s.alt} className="h-full w-full object-cover transition-transform duration-500 hover:scale-105" loading="lazy" />
      </div>
      <div className="flex flex-1 flex-col gap-3 p-6">
        <p className="font-serif text-lg font-bold text-[#24140d]">{s.heading}</p>
        <p className="font-sans text-sm leading-relaxed text-gray-600">{s.paragraphs[0]}</p>
        {link && (
          <div className="mt-auto pt-4">
            {external
              ? <a href={link.href} className={linkCls}>{link.label}</a>
              : <Link to={link.href} className={linkCls}>{link.label}</Link>}
          </div>
        )}
      </div>
    </div>
  )
}

/* Installation tips: a jump-link sidebar beside the tips, as on the original page. */
function TipIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden className="shrink-0 text-royal-blue" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4" />
      <path d="M12 8h.01" />
    </svg>
  )
}

/* One block of tip text: bullet lines, a bold lead-in (paragraphs that start with **), or plain text. */
function TipBlock({ text }) {
  const lines = text.split('\n')
  if (lines.every((l) => l.startsWith('•'))) {
    return (
      <ul className="flex flex-col gap-1.5 pl-1">
        {lines.map((l, j) => (
          <li key={j} className="flex items-start gap-2 font-sans text-sm leading-relaxed text-gray-600">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-royal-blue" />
            <span>{l.replace(/^•\s*/, '')}</span>
          </li>
        ))}
      </ul>
    )
  }
  if (text.startsWith('**')) {
    const parts = text.split(/\*\*(.+?)\*\*/)
    return (
      <p className="font-sans text-sm leading-relaxed text-gray-600">
        {parts.map((part, i) => (i % 2 === 1 ? <span key={i} className="font-bold text-[#24140d]">{part}</span> : part))}
      </p>
    )
  }
  return <p className="font-sans text-sm leading-relaxed text-gray-600">{text}</p>
}

function slugOf(heading) {
  return heading.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

function tipsSection(run) {
  return (
    <section className="w-full bg-white py-16 lg:py-20">
      <div className="mx-auto max-w-[1280px] px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[220px_1fr] lg:gap-16">
          <nav aria-label="Jump to section" className="hidden lg:block">
            <ul className="sticky top-28 flex flex-col gap-1">
              {run.map((s) => (
                <li key={s.heading}>
                  <a href={`#${s.anchor ?? slugOf(s.heading)}`} className="block rounded-lg px-3 py-2 font-body text-sm text-gray-500 transition-colors hover:bg-parchment hover:text-royal-blue">
                    {s.heading}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex flex-col gap-12">
            {run.map((s, i) => (
              <article key={s.heading} id={s.anchor ?? slugOf(s.heading)} className={`flex flex-col gap-4 ${i > 0 ? 'border-t border-gray-100 pt-12' : ''}`}>
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-royal-blue/8">
                    <TipIcon />
                  </span>
                  <h2 className="font-serif text-xl font-bold text-[#24140d] lg:text-2xl">{s.heading}</h2>
                </div>
                <div className="pl-11">
                  <div className="flex flex-col gap-4">
                    {s.paragraphs.map((p, j) => <TipBlock key={j} text={p} />)}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export default function SectionRenderer({ sections, slots = {} }) {
  const out = []
  let i = 0
  while (i < sections.length) {
    const band = bandOf(sections[i])
    if (!band) {
      const s = sections[i]
      const draw = SECTIONS[s.type]
      if (draw) out.push(<div key={i}>{draw(s, slots)}</div>)
      if (s.slotAfter) out.push(<div key={`slot-${i}`}>{slots[s.slotAfter]}</div>)
      i++
      continue
    }
    const start = i
    const run = []
    while (i < sections.length && bandOf(sections[i]) === band) { run.push(sections[i]); i++ }
    if (band === 'tips') {
      out.push(<div key={`tips-${start}`}>{tipsSection(run)}</div>)
      continue
    }
    if (band === 'links') {
      out.push(
        <section key={`links-${start}`} className="w-full bg-white py-16 lg:py-20">
          <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-6 px-6 sm:grid-cols-2 lg:px-8">
            {run.map((s, j) => <LinkCard key={j} s={s} />)}
          </div>
        </section>
      )
      continue
    }
    if (band === 'values') {
      out.push(
        <section key={`values-${start}`} className="w-full bg-white py-16 lg:py-20">
          <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-6 px-6 sm:grid-cols-2 lg:px-8">
            {run.map((s, j) => <ValueCard key={j} n={j + 1} s={s} />)}
          </div>
        </section>
      )
      continue
    }
    if (band === 'photos') {
      out.push(
        <section key={`photos-${start}`} className="w-full bg-white py-16 lg:py-20">
          <div className="mx-auto max-w-[1280px] px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
              {run.map((s, j) => <PhotoTile key={j} s={s} />)}
            </div>
          </div>
        </section>
      )
      continue
    }
    out.push(
      <Band key={`band-${start}`} kind={band}>
        {band === 'cards'
          ? run.map((s, j) => <CardRow key={j} s={s} />)
          : band === 'glossary' ? glossaryChildren(run) : bandChildren(run, band)}
      </Band>
    )
  }
  return <>{out}</>
}
