import { useState } from 'react'
import { Form, isRouteErrorResponse, useActionData, useLoaderData, useNavigation } from 'react-router'
import { requireAdmin } from '../../lib/auth.server'
import { log } from '../../lib/activity.server'
import {
  getSettings, monthBreakdown, monthSpendCents,
  setMonthlyLimitCents, setSurfaceEnabled,
} from '../../lib/ai/usage.server'

const MAX_LIMIT_DOLLARS = 10000

const dollars = (cents) => `$${(Number(cents) / 100).toFixed(2)}`

export async function loader({ request }) {
  await requireAdmin(request)
  const settings = await getSettings()
  const [breakdown, spent] = await Promise.all([monthBreakdown(), monthSpendCents()])
  return {
    limitCents: settings.monthlyLimitCents,
    adminEnabled: settings.adminEnabled,
    customerEnabled: settings.customerEnabled,
    updatedBy: settings.updatedBy,
    updatedAt: settings.updatedAt,
    spentCents: spent,
    breakdown,
  }
}

export async function action({ request }) {
  const user = await requireAdmin(request)
  const f = await request.formData()
  const intent = String(f.get('intent') ?? '')

  if (intent === 'limit') {
    const raw = String(f.get('limit') ?? '').trim()
    const value = Number(raw)
    if (!/^\d{1,6}(\.\d{1,2})?$/.test(raw) || !Number.isFinite(value) || value > MAX_LIMIT_DOLLARS) {
      return { error: `Enter a limit in dollars between 0 and ${MAX_LIMIT_DOLLARS.toLocaleString('en-CA')}, with at most two decimals.` }
    }
    const cents = Math.round(value * 100)
    const before = await setMonthlyLimitCents(cents, user.email)
    await log(user, 'chip.limit_changed', {
      entityType: 'ai_settings', entityId: 1,
      entityLabel: 'Chip monthly limit',
      details: { fromCents: before, toCents: cents },
    })
    return { saved: `Monthly limit set to ${dollars(cents)}.` }
  }

  if (intent === 'switch') {
    const surface = String(f.get('surface') ?? '')
    const on = f.get('on') === 'true'
    if (surface !== 'admin' && surface !== 'customer') return { error: 'Unknown switch.' }
    const before = await setSurfaceEnabled(surface, on, user.email)
    await log(user, 'chip.switch_changed', {
      entityType: 'ai_settings', entityId: 1,
      entityLabel: surface === 'customer' ? 'Customer Chip' : 'Admin Chip',
      details: { surface, from: before, to: on },
    })
    return { saved: `${surface === 'customer' ? 'Customer' : 'Admin'} Chip ${on ? 'switched on' : 'switched off'}.` }
  }

  return { error: 'Unknown request.' }
}

function Switch({ surface, label, text, on }) {
  const [checked, setChecked] = useState(on)
  const navigation = useNavigation()
  const busy = navigation.state !== 'idle'
  return (
    <Form method="post" className="flex items-start justify-between gap-6 rounded-lg border border-gray-200 bg-white p-5">
      <input type="hidden" name="intent" value="switch" />
      <input type="hidden" name="surface" value={surface} />
      <input type="hidden" name="on" value={String(!checked)} />
      <div>
        <p className="font-sans text-sm font-medium text-gray-900">{label}</p>
        <p className="mt-1 font-sans text-sm text-gray-500">{text}</p>
      </div>
      <button
        type="submit"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={busy}
        onClick={() => setChecked(!checked)}
        className={`relative mt-1 inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors disabled:opacity-60 ${checked ? 'bg-royal-blue' : 'bg-gray-300'}`}
      >
        <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-5' : 'translate-x-0.5'}`} />
      </button>
    </Form>
  )
}

export default function ChipSettings() {
  const data = useLoaderData()
  const actionData = useActionData()
  const pct = data.limitCents > 0 ? Math.min(100, (data.spentCents / data.limitCents) * 100) : 100
  const rows = [
    ['Anthropic (Claude)', 'anthropic'],
    ['OpenAI (images)', 'openai'],
  ]
  const surfaces = [['Admin Chip', 'admin'], ['Customer Chip', 'customer']]
  const cell = (provider, surface) =>
    data.breakdown.find((r) => r.provider === provider && r.surface === surface)?.cents ?? 0

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8 p-6">
      <div>
        <h1 className="font-sans text-2xl font-semibold text-gray-900">Chip settings</h1>
        <p className="mt-1 font-sans text-sm text-gray-500">Spending for the current calendar month (Toronto time).</p>
      </div>

      {actionData?.saved && (
        <div role="status" className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 font-sans text-sm text-green-800">{actionData.saved}</div>
      )}
      {actionData?.error && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 font-sans text-sm text-red-800">{actionData.error}</div>
      )}

      <section className="rounded-lg border border-gray-200 bg-white p-5">
        <div className="flex items-baseline justify-between">
          <p className="font-sans text-sm font-medium text-gray-900">This month</p>
          <p className="font-sans text-sm text-gray-700">{dollars(data.spentCents)} of {dollars(data.limitCents)}</p>
        </div>
        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-gray-200" aria-hidden="true">
          <div className={`h-full ${pct >= 100 ? 'bg-red-600' : 'bg-royal-blue'}`} style={{ width: `${pct}%` }} />
        </div>
        <table className="mt-5 w-full font-sans text-sm">
          <thead>
            <tr className="border-b border-gray-200 text-left text-xs uppercase tracking-wide text-gray-500">
              <th className="py-2 font-medium">Provider</th>
              {surfaces.map(([label]) => <th key={label} className="py-2 text-right font-medium">{label}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, key]) => (
              <tr key={key} className="border-b border-gray-100">
                <td className="py-2 text-gray-900">{label}</td>
                {surfaces.map(([, s]) => <td key={s} className="py-2 text-right text-gray-700">{dollars(cell(key, s))}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="rounded-lg border border-gray-200 bg-white p-5">
        <Form method="post" className="flex flex-col gap-3">
          <input type="hidden" name="intent" value="limit" />
          <label htmlFor="limit" className="font-sans text-sm font-medium text-gray-900">Monthly limit (USD)</label>
          <div className="flex items-center gap-3">
            <span className="font-sans text-sm text-gray-500">$</span>
            <input
              id="limit"
              name="limit"
              type="text"
              inputMode="decimal"
              defaultValue={(data.limitCents / 100).toFixed(2)}
              className="w-40 rounded-lg border border-gray-300 px-4 py-2 font-sans text-sm focus:border-royal-blue focus:outline-none"
            />
            <button type="submit" className="rounded-lg bg-royal-blue px-4 py-2 font-sans text-sm text-white hover:opacity-90">
              Save limit
            </button>
          </div>
          <p className="font-sans text-xs text-gray-500">
            Chip refuses a call when this month's spend plus the call's worst-case cost would go over this limit.
          </p>
          {data.updatedBy && (
            <p className="font-sans text-xs text-gray-400">Last changed by {data.updatedBy}.</p>
          )}
        </Form>
      </section>

      <div className="flex flex-col gap-4">
        <Switch
          surface="admin"
          label="Admin Chip"
          text="Staff assistant in the admin. Off stops every admin call."
          on={data.adminEnabled}
        />
        <Switch
          surface="customer"
          label="Customer Chip"
          text="Shopper assistant on the public site. Off stops every customer call."
          on={data.customerEnabled}
        />
      </div>
    </div>
  )
}

/** Non-admins land here. Any other error shows a plain message. */
export function ErrorBoundary({ error }) {
  const denied = isRouteErrorResponse(error) && error.status === 403
  return (
    <div className="mx-auto max-w-xl p-10 text-center">
      <h1 className="font-sans text-2xl font-semibold text-gray-900">
        {denied ? "You don't have access to this page" : 'Something went wrong'}
      </h1>
      <p className="mt-3 font-sans text-sm text-gray-500">
        {denied
          ? 'Chip settings are for administrators. Ask an administrator if you need a change made.'
          : 'Please try again. If it keeps happening, let the site administrator know.'}
      </p>
      <a href="/admin" className="mt-6 inline-block font-sans text-sm text-royal-blue underline">Back to the admin dashboard</a>
    </div>
  )
}
