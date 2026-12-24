import { useEffect, useRef, useState } from 'react'
import { useFetcher } from 'react-router'
import { publicPath } from '../../lib/pages/public-paths'
import chipIcon from '../../assets/images/chip-icon.png'
import { IMAGE_LIMITS, IMAGE_TYPES } from '../../lib/chip/attachments.js'

const TOOL_LABELS = {
  list_pages: 'Looking at the pages',
  get_page: 'Reading the page',
  update_section: 'Changing a section',
  add_section: 'Adding a section',
  remove_section: 'Removing a section',
  move_section: 'Moving a section',
  search_media: 'Searching the photos',
  set_photo: 'Changing a photo',
  update_seo: 'Changing the search text',
  finish_draft: 'Preparing the preview',
}

/** Admin-only chat with Chip. Drafts only: nothing goes live until Publish is pressed on a draft. */
/**
 * Chip's chat. Floating by default (admin layout). With `inline`, it fills its container
 * and is always open (the page editor). `pageSlug` ties new conversations to a page;
 * `onChanged` runs when Chip has finished a turn or changed a draft.
 */
export default function ChipChat({ inline = false, pageSlug = null, onChanged = null } = {}) {
  const [open, setOpen] = useState(inline)
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [attachments, setAttachments] = useState([])
  const [attachError, setAttachError] = useState(null)
  const fileRef = useRef(null)
  const conversationId = useRef(null)
  const inputRef = useRef(null)
  const listRef = useRef(null)

  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight
  }, [messages])

  useEffect(() => {
    if (open) inputRef.current?.focus()
  }, [open])

  // Replaces the last (assistant) message with the result of fn.
  const updateLast = (fn) => setMessages((m) => {
    const copy = m.slice()
    copy[copy.length - 1] = fn(copy[copy.length - 1])
    return copy
  })

  function send(e) {
    e.preventDefault()
    const text = input.trim()
    if (!text || busy) return
    const images = attachments.map(({ mediaType, data }) => ({ mediaType, data }))
    const previews = attachments.map((a) => a.url)
    setInput('')
    setAttachments([])
    setAttachError(null)
    sendText(text, images, previews)
  }

  /** Reads chosen screenshots into the attachment list. The server checks them again. */
  async function addFiles(files) {
    const room = IMAGE_LIMITS.count - attachments.length
    const picked = Array.from(files).slice(0, Math.max(0, room))
    const next = []
    for (const file of picked) {
      if (!IMAGE_TYPES.includes(file.type)) { setAttachError('Attach a PNG, JPEG, WebP or GIF screenshot.'); continue }
      if (file.size > IMAGE_LIMITS.bytesEach) { setAttachError('Each screenshot must be 4 MB or smaller.'); continue }
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(reader.result)
        reader.onerror = () => reject(reader.error)
        reader.readAsDataURL(file)
      })
      next.push({ id: `${file.name}-${file.size}-${Math.random()}`, mediaType: file.type, data: dataUrl.split(',')[1], url: dataUrl })
    }
    if (files.length > room) setAttachError(`Attach at most ${IMAGE_LIMITS.count} screenshots to one message.`)
    else if (next.length) setAttachError(null)
    setAttachments((a) => [...a, ...next])
  }

  async function sendText(text, images = [], previews = []) {
    setBusy(true)
    setMessages((m) => [...m, { role: 'user', text, previews }, { role: 'assistant', text: '', tools: [], drafts: [], outlines: [] }])
    try {
      const res = await fetch('/admin/chip/message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, conversationId: conversationId.current, pageSlug, images }),
      })
      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        updateLast((a) => ({ ...a, text: body.error || 'Chip could not reply. Try again.' }))
        return
      }
      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''
      for (;;) {
        const { value, done } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })
        let at
        while ((at = buffer.indexOf('\n')) >= 0) {
          const line = buffer.slice(0, at)
          buffer = buffer.slice(at + 1)
          if (line.trim()) handle(JSON.parse(line))
        }
      }
    } catch {
      updateLast((a) => ({ ...a, text: `${a.text ? `${a.text}\n` : ''}The connection dropped. Check the page and try again.` }))
    } finally {
      setBusy(false)
    }
  }

  function handle(ev) {
    if (ev.type === 'text') {
      updateLast((a) => ({ ...a, text: a.text + ev.text }))
    } else if (ev.type === 'tool') {
      updateLast((a) => ({ ...a, text: a.text && !a.text.endsWith('\n') ? `${a.text}\n\n` : a.text, tools: [...a.tools, ev.name] }))
    } else if (ev.type === 'draft') {
      updateLast((a) => ({ ...a, drafts: [...a.drafts, ev] }))
      onChanged?.()
    } else if (ev.type === 'outline') {
      updateLast((a) => ({ ...a, outlines: [...a.outlines, ev] }))
    } else if (ev.type === 'error') {
      updateLast((a) => ({ ...a, text: `${a.text ? `${a.text}\n` : ''}${ev.message}` }))
    } else if (ev.type === 'stopped') {
      updateLast((a) => ({ ...a, text: `${a.text}\n\nChip stopped after too many steps. Ask again to continue.` }))
    } else if (ev.type === 'done') {
      conversationId.current = ev.conversationId
      onChanged?.()
    }
  }

  return (
    <div className="font-sans text-sm">
      {!inline && !open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="fixed right-5 bottom-5 z-[60] rounded-full bg-royal-blue px-5 py-3 font-medium text-white shadow-lg hover:bg-royal-blue-dark"
        >
          <span className="inline-flex items-center gap-2">
            <img src={chipIcon} alt="" aria-hidden="true" className="h-7 w-auto" />
            Chip
          </span>
        </button>
      )}

      {open && (
        <section aria-label="Chip" className={inline
          ? 'flex h-full min-h-[480px] flex-col overflow-hidden'
          : 'fixed right-5 bottom-5 z-[60] flex h-[min(680px,85vh)] w-[min(460px,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-2xl'}>
          <header className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
            <div>
              <p className="font-semibold text-gray-900">Chip</p>
              <p className="text-xs text-gray-500">{pageSlug ? `Editing /${pageSlug}. Changes go to its draft; nothing goes live until you publish.` : 'Makes changes as drafts. Nothing goes live until you publish.'}</p>
            </div>
            {!inline && <button type="button" onClick={() => setOpen(false)} aria-label="Close Chip" className="rounded p-1 text-gray-500 hover:bg-gray-100">×</button>}
          </header>

          <div ref={listRef} className="flex-1 space-y-4 overflow-y-auto px-4 py-3">
            {messages.length === 0 && (
              <p className="text-gray-500">Ask Chip to change a page, for example: "Change the Delivery Service heading to …".</p>
            )}
            {messages.map((m, i) => (
              <div key={i} className={m.role === 'user' ? 'text-right' : ''}>
                {m.role === 'user' ? (
                  <div className="inline-block max-w-[85%] text-left">
                    {m.previews?.length > 0 && (
                      <div className="mb-1 flex justify-end gap-1">
                        {m.previews.map((url, k) => <img key={k} src={url} alt="Screenshot sent" className="h-16 w-16 rounded object-cover" />)}
                      </div>
                    )}
                    <p className="rounded-lg bg-royal-blue px-3 py-2 whitespace-pre-wrap text-white">{m.text}</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {m.tools.map((name, j) => (
                      <p key={j} className="text-xs text-gray-400">{TOOL_LABELS[name] ?? name}…</p>
                    ))}
                    {m.text && <p className="whitespace-pre-wrap text-gray-800"><ChipText text={m.text} /></p>}
                    {m.drafts.map((d) => <DraftCard key={d.previewUrl} draft={d} onRevise={() => inputRef.current?.focus()} />)}
                    {m.outlines.map((o) => <OutlineCard key={o.outlineId} outline={o} onApproved={sendText} onChange={() => inputRef.current?.focus()} />)}
                    {busy && i === messages.length - 1 && !m.text && m.tools.length === 0 && <p className="text-gray-400">Thinking…</p>}
                  </div>
                )}
              </div>
            ))}
          </div>

          {(attachments.length > 0 || attachError) && (
            <div className="border-t border-gray-200 px-3 pt-3">
              {attachments.length > 0 && (
                <ul className="flex flex-wrap gap-2">
                  {attachments.map((a) => (
                    <li key={a.id} className="relative">
                      <img src={a.url} alt="Screenshot to send" className="h-16 w-16 rounded border border-gray-200 object-cover" />
                      <button type="button" aria-label="Remove screenshot" onClick={() => setAttachments((list) => list.filter((x) => x.id !== a.id))}
                        className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-gray-700 text-xs text-white">×</button>
                    </li>
                  ))}
                </ul>
              )}
              {attachError && <p role="alert" className="mt-2 text-xs text-red-700">{attachError}</p>}
            </div>
          )}
          <form onSubmit={send} className="flex items-end gap-2 border-t border-gray-200 p-3">
            <input ref={fileRef} type="file" accept={IMAGE_TYPES.join(',')} multiple className="hidden"
              onChange={(e) => { addFiles(e.target.files); e.target.value = '' }} />
            <button type="button" aria-label="Attach screenshot" title="Attach screenshots as examples"
              disabled={busy || attachments.length >= IMAGE_LIMITS.count} onClick={() => fileRef.current?.click()}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-100 disabled:opacity-40">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21.44 11.05l-9.19 9.19a6 6 0 01-8.49-8.49l9.19-9.19a4 4 0 015.66 5.66l-9.2 9.19a2 2 0 01-2.83-2.83l8.49-8.48" />
              </svg>
            </button>
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                // Enter sends; Shift+Enter starts a new line, for longer instructions.
                if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault()
                  if (!busy && input.trim()) e.currentTarget.form.requestSubmit()
                }
              }}
              disabled={busy}
              maxLength={4000}
              rows={Math.min(8, Math.max(1, input.split('\n').reduce((n, line) => n + Math.ceil(line.length / 42), 0)))}
              placeholder="Ask Chip for a change"
              aria-label="Message Chip"
              className="min-h-[2.5rem] min-w-0 flex-1 resize-none rounded-lg border border-gray-300 px-3 py-2 focus:border-royal-blue focus:outline-none"
            />
            <button type="submit" disabled={busy || !input.trim()} className="rounded-lg bg-royal-blue px-4 py-2 font-medium text-white disabled:opacity-50">Send</button>
          </form>
        </section>
      )}
    </div>
  )
}

/**
 * Shows Chip's reply. Only **bold** and `code` are formatted; everything else is
 * plain text. React escapes the text, so the reply can never inject HTML.
 */
function ChipText({ text }) {
  const parts = text.split(/(\*\*[^*\n]+\*\*|`[^`\n]+`)/g)
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) return <strong key={i} className="font-semibold">{part.slice(2, -2)}</strong>
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) return <code key={i} className="rounded bg-gray-100 px-1 py-0.5 font-mono text-[0.85em]">{part.slice(1, -1)}</code>
    return part
  })
}

/** The finish card: a finished draft with Publish, Discard and Ask Chip to revise. */
function DraftCard({ draft, onRevise }) {
  const fetcher = useFetcher()
  const [state, setState] = useState({ status: 'draft' }) // draft | live | discarded | undone
  const data = fetcher.data

  useEffect(() => {
    if (!data) return
    if (data.needsConfirm) {
      if (window.confirm('A newer version is already live. Publishing this draft will replace it. Publish anyway?')) {
        const fd = new FormData()
        fd.set('intent', 'publish')
        fd.set('confirmed', 'yes')
        fetcher.submit(fd, { method: 'post', action: draft.previewUrl })
      }
    } else if (data.published) {
      setState({ status: 'live', previousVersionId: data.published.previousVersionId, versionNo: data.published.versionNo })
    } else if (data.redirectTo) {
      setState({ status: 'discarded' })
    } else if (data.undone) {
      setState({ status: 'undone' })
    } else if (data.error) {
      setState((s) => ({ ...s, error: data.error }))
    }
    // fetcher.data changes once per submit
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data])

  function submit(fields) {
    const fd = new FormData()
    for (const [k, v] of Object.entries(fields)) fd.set(k, v)
    setState((s) => ({ ...s, error: null }))
    fetcher.submit(fd, { method: 'post', action: draft.previewUrl })
  }

  const busy = fetcher.state !== 'idle'
  const title = draft.slug

  return (
    <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
      <p className="text-gray-800">{draft.summary}</p>
      {state.status === 'draft' && (
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" disabled={busy} onClick={() => submit({ intent: 'publish', confirmed: 'no' })} className="rounded bg-royal-blue px-3 py-1.5 font-medium text-white disabled:opacity-60">Publish</button>
          <button type="button" disabled={busy} onClick={() => submit({ intent: 'discard' })} className="rounded border border-gray-300 bg-white px-3 py-1.5 hover:bg-gray-100 disabled:opacity-60">Discard</button>
          <button type="button" onClick={onRevise} className="rounded border border-gray-300 bg-white px-3 py-1.5 hover:bg-gray-100">Ask Chip to revise</button>
          <a href={draft.previewUrl} target="_blank" rel="noreferrer" className="self-center text-royal-blue underline">Open preview</a>
        </div>
      )}
      {state.status === 'live' && (
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <span className="font-medium text-green-700">Live now</span>
          <a href={publicPath(title)} target="_blank" rel="noreferrer" className="text-royal-blue underline">View page</a>
          {state.previousVersionId && (
            <button type="button" disabled={busy} onClick={() => submit({ intent: 'undo', previousVersionId: String(state.previousVersionId) })} className="rounded border border-gray-300 bg-white px-3 py-1.5 hover:bg-gray-100 disabled:opacity-60">Undo</button>
          )}
        </div>
      )}
      {state.status === 'discarded' && <p className="mt-3 text-gray-500">Draft discarded.</p>}
      {state.status === 'undone' && <p className="mt-3 font-medium text-green-700">Undone: the earlier version is live again.</p>}
      {state.error && <p className="mt-2 text-red-700">{state.error}</p>}
    </div>
  )
}

/** A proposed new page: its outline, with Approve and Change. Approving makes Chip create the page. */
function OutlineCard({ outline, onApproved, onChange }) {
  const [state, setState] = useState('proposed') // proposed | approving | approved
  const [error, setError] = useState(null)

  async function approve() {
    setState('approving')
    setError(null)
    try {
      const res = await fetch('/admin/chip/outline', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ outlineId: outline.outlineId }),
      })
      const body = await res.json().catch(() => ({}))
      if (!res.ok) {
        setState('proposed')
        setError(body.error || 'Could not approve this outline.')
        return
      }
      setState('approved')
      onApproved(`Approved outline ${outline.outlineId}. Create the page now.`)
    } catch {
      setState('proposed')
      setError('The connection dropped. Try Approve again.')
    }
  }

  return (
    <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
      <p className="font-semibold text-gray-900">New page: {outline.title}</p>
      <p className="text-xs text-gray-500">/{outline.slug} · {outline.pattern}</p>
      <ol className="mt-2 list-decimal space-y-1 pl-5 text-gray-700">
        {outline.sections.map((s, i) => (
          <li key={i}><span className="font-medium">{s.type}</span>: {s.purpose}</li>
        ))}
      </ol>
      <p className="mt-2 text-xs text-gray-500">Nothing is created until you press Approve.</p>
      {state === 'approved' ? (
        <p className="mt-3 font-medium text-green-700">Approved. Chip is creating the draft.</p>
      ) : (
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" disabled={state === 'approving'} onClick={approve} className="rounded bg-royal-blue px-3 py-1.5 font-medium text-white disabled:opacity-60">Approve</button>
          <button type="button" disabled={state === 'approving'} onClick={onChange} className="rounded border border-gray-300 bg-white px-3 py-1.5 hover:bg-gray-100 disabled:opacity-60">Change</button>
        </div>
      )}
      {error && <p className="mt-2 text-red-700">{error}</p>}
    </div>
  )
}
