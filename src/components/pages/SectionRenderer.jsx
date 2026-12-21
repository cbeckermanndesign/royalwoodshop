import { Link } from 'react-router'
import staffPhoto from '../../assets/images/staff-photo-delivery-truck.jpg'

/* Photos that live in the code rather than the media library. Keyed by imageKey. */
const REPO_IMAGES = {
  'assets/images/staff-photo-delivery-truck.jpg': staffPhoto,
}
const src = (key) => REPO_IMAGES[key] ?? key

/* Draws the approved section types. Classes match the existing site pages. */

function Button({ button, className }) {
  const external = /^https?:\/\//.test(button.href)
  const cls = className ?? 'mt-2 w-fit rounded-lg border border-white bg-white px-6 py-3 font-sans text-sm text-royal-blue transition-colors hover:bg-white/90'
  return external
    ? <a href={button.href} className={cls}>{button.label}</a>
    : <Link to={button.href} className={cls}>{button.label}</Link>
}

function Paragraphs({ items, lead = false, className = 'max-w-[560px] font-sans text-lg leading-relaxed text-gray-600' }) {
  return items.map((p, i) => (
    <p key={i} className={lead && i === 0 ? 'max-w-[560px] font-sans text-xl font-medium text-royal-blue' : className}>{p}</p>
  ))
}

const SECTIONS = {
  hero: (s) => (
    <section className="w-full bg-[#fbfbfb] py-16 lg:py-24">
      <div className="mx-auto flex max-w-[1280px] flex-col gap-6 px-6 lg:px-8">
        <h1 className="font-serif text-3xl font-bold text-royal-blue lg:text-[36px]">{s.heading}</h1>
        {s.text && <p className="max-w-[560px] font-sans text-lg leading-relaxed text-gray-600">{s.text}</p>}
        {s.button && <Button button={s.button} />}
      </div>
    </section>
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

  cta: (s) => (
    <section className="w-full bg-royal-blue py-16 lg:py-20">
      <div className="mx-auto flex max-w-[1147px] flex-col items-start gap-5 px-6 lg:px-8">
        {s.text && <p className="font-sans text-xs font-bold tracking-wide text-white/70 uppercase">{s.text}</p>}
        <h2 className="font-serif text-2xl font-bold text-white lg:text-3xl">{s.heading}</h2>
        <Button button={s.button} />
      </div>
    </section>
  ),

  faq: (s) => (
    <section className="w-full bg-white py-16 lg:py-20">
      <div className="mx-auto flex max-w-[1280px] flex-col gap-6 px-6 lg:px-8">
        {s.heading && <h2 className="font-serif text-2xl font-bold text-[#24140d]">{s.heading}</h2>}
        {s.items.map((q, i) => (
          <details key={i} className="rounded-xl border border-gray-200 bg-white p-5">
            <summary className="cursor-pointer font-sans text-base font-medium text-gray-900">{q.question}</summary>
            <p className="mt-3 font-sans text-base leading-relaxed text-gray-600">{q.answer}</p>
          </details>
        ))}
      </div>
    </section>
  ),

  spec_table: (s) => (
    <section className="w-full bg-white py-16 lg:py-20">
      <div className="mx-auto max-w-[1280px] px-6 lg:px-8">
        {s.heading && <h2 className="mb-6 font-serif text-2xl font-bold text-[#24140d]">{s.heading}</h2>}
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

export default function SectionRenderer({ sections }) {
  return (
    <>
      {sections.map((s, i) => {
        const draw = SECTIONS[s.type]
        return draw ? <div key={i}>{draw(s)}</div> : null
      })}
    </>
  )
}
