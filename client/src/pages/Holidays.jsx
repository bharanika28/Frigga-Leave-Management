import { useMemo, useState } from 'react'
import { Info, PartyPopper } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import Card from '../components/Card'
import { SAMPLE_HOLIDAYS } from '../utils/holidays'
import { todayISO } from '../utils/leave'

const KIND_STYLES = {
  Public: 'bg-brand-50 text-brand-700 ring-brand-100',
  Festival: 'bg-amber-50 text-amber-800 ring-amber-200',
  Company: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
}

function parts(iso) {
  const d = new Date(`${iso}T00:00:00Z`)
  return {
    day: d.getUTCDate(),
    month: d.toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' }),
    weekday: d.toLocaleDateString('en-US', { weekday: 'long', timeZone: 'UTC' }),
    full: d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }),
  }
}

export default function Holidays({ admin = false }) {
  const today = todayISO()
  const years = useMemo(() => [...new Set(SAMPLE_HOLIDAYS.map((h) => h.date.slice(0, 4)))], [])
  const [year, setYear] = useState(years.includes(today.slice(0, 4)) ? today.slice(0, 4) : years[0])
  const list = SAMPLE_HOLIDAYS.filter((h) => h.date.startsWith(year))
  const next = SAMPLE_HOLIDAYS.find((h) => h.date >= today)
  const daysUntil = next ? Math.round((new Date(`${next.date}T00:00:00Z`) - new Date(`${today}T00:00:00Z`)) / 86400000) : null

  return (
    <>
      <PageHeader
        eyebrow={admin ? 'FRIGGA Admin' : 'Workspace'}
        title="Holiday Calendar"
        description="Company holidays for the year. Holidays are not deducted from your leave balance."
        actions={
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 ring-1 ring-inset ring-amber-200">
            <Info className="size-3.5" aria-hidden="true" />
            Sample holidays — demo only
          </span>
        }
      />

      {next && (
        <section className="animate-rise flex flex-col gap-4 rounded-2xl bg-navy-900 p-6 text-white shadow-card sm:flex-row sm:items-center">
          <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-brand-500">
            <PartyPopper className="size-7" aria-hidden="true" />
          </span>
          <div className="flex-1">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-navy-300">Next holiday</p>
            <p className="text-xl font-bold">{next.name}</p>
            <p className="text-sm text-navy-300">
              {parts(next.date).weekday}, {parts(next.date).full}
            </p>
          </div>
          <div className="rounded-xl bg-navy-800 px-5 py-3 text-center">
            <p className="text-3xl font-bold tracking-tight">{daysUntil}</p>
            <p className="text-xs font-medium text-navy-300">{daysUntil === 0 ? 'Today' : daysUntil === 1 ? 'day to go' : 'days to go'}</p>
          </div>
        </section>
      )}

      <Card
        title={`${year} Holidays`}
        description={`${list.length} sample holidays`}
        actions={
          <div className="flex rounded-lg bg-canvas p-1" role="group" aria-label="Year">
            {years.map((y) => (
              <button
                key={y}
                type="button"
                onClick={() => setYear(y)}
                aria-pressed={year === y}
                className={`rounded-md px-3 py-1 text-xs font-semibold transition ${
                  year === y ? 'bg-white text-ink shadow-sm' : 'text-muted hover:text-ink'
                }`}
              >
                {y}
              </button>
            ))}
          </div>
        }
      >
        <ul className="grid grid-cols-1 gap-3 p-5 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((h, i) => {
            const p = parts(h.date)
            const past = h.date < today
            const upcoming = next && h.date === next.date
            return (
              <li
                key={h.date}
                className={`lift animate-rise flex items-center gap-4 rounded-xl border bg-white p-4 ${
                  upcoming ? 'border-brand-500 ring-2 ring-brand-100' : 'border-line'
                } ${past ? 'opacity-60' : ''}`}
                style={{ animationDelay: `${Math.min(i, 10) * 30}ms` }}
              >
                <div className="flex w-14 shrink-0 flex-col items-center overflow-hidden rounded-xl border border-line">
                  <span className="w-full bg-navy-900 py-0.5 text-center text-[10px] font-bold uppercase tracking-wider text-white">
                    {p.month}
                  </span>
                  <span className="py-1 text-xl font-bold text-ink">{p.day}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-ink">{h.name}</p>
                  <p className="text-sm text-muted">{p.weekday}</p>
                  <p className="sr-only">{p.full}</p>
                </div>
                <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${KIND_STYLES[h.kind]}`}>
                  {h.kind}
                </span>
              </li>
            )
          })}
        </ul>
      </Card>
    </>
  )
}
