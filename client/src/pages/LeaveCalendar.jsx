import { useMemo, useState } from 'react'
import { CalendarDays, ChevronLeft, ChevronRight, PartyPopper } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import Card from '../components/Card'
import StatusBadge from '../components/StatusBadge'
import LeaveDetailDialog from '../components/LeaveDetailDialog'
import { ErrorState, LoadingState } from '../components/Feedback'
import { STATUSES, eachLeaveDay, formatRange, todayISO } from '../utils/leave'
import { HOLIDAYS_BY_DATE } from '../utils/holidays'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

const CHIP = {
  Pending: 'bg-amber-50 text-amber-800 ring-amber-200 hover:bg-amber-100',
  Approved: 'bg-emerald-50 text-emerald-800 ring-emerald-200 hover:bg-emerald-100',
  Rejected: 'bg-red-50 text-red-800 ring-red-200 hover:bg-red-100',
}
const DOT = { Pending: 'bg-amber-500', Approved: 'bg-emerald-500', Rejected: 'bg-red-500' }

function monthGrid(year, month) {
  const first = new Date(Date.UTC(year, month, 1))
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate()
  const offset = first.getUTCDay()
  const cells = Math.ceil((offset + daysInMonth) / 7) * 7
  return Array.from({ length: cells }, (_, i) => {
    const d = new Date(Date.UTC(year, month, i - offset + 1))
    return { key: d.toISOString().slice(0, 10), day: d.getUTCDate(), inMonth: d.getUTCMonth() === month }
  })
}

export default function LeaveCalendar({ leaves, loading, error, refresh, admin = false }) {
  const today = todayISO()
  const [cursor, setCursor] = useState(() => ({ year: Number(today.slice(0, 4)), month: Number(today.slice(5, 7)) - 1 }))
  const [selectedDay, setSelectedDay] = useState(null)
  const [detail, setDetail] = useState(null)

  const byDay = useMemo(() => {
    const map = {}
    for (const l of leaves) for (const day of eachLeaveDay(l)) (map[day] ||= []).push(l)
    return map
  }, [leaves])

  const cells = useMemo(() => monthGrid(cursor.year, cursor.month), [cursor])
  const monthKey = `${cursor.year}-${String(cursor.month + 1).padStart(2, '0')}`
  const monthLabel = new Date(Date.UTC(cursor.year, cursor.month, 1)).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })

  const monthLeaves = useMemo(() => {
    const seen = new Map()
    for (const c of cells) if (c.inMonth) for (const l of byDay[c.key] || []) seen.set(l.id, l)
    return [...seen.values()].sort((a, b) => new Date(a.fromDate) - new Date(b.fromDate))
  }, [cells, byDay])

  const agenda = selectedDay ? byDay[selectedDay] || [] : monthLeaves
  const counts = STATUSES.map((s) => ({ s, n: monthLeaves.filter((l) => l.status === s).length }))

  const shift = (delta) => {
    setSelectedDay(null)
    setCursor(({ year, month }) => {
      const d = new Date(Date.UTC(year, month + delta, 1))
      return { year: d.getUTCFullYear(), month: d.getUTCMonth() }
    })
  }
  const goToday = () => {
    setSelectedDay(null)
    setCursor({ year: Number(today.slice(0, 4)), month: Number(today.slice(5, 7)) - 1 })
  }

  const navBtn =
    'inline-flex items-center justify-center rounded-lg border border-line bg-white text-sm font-semibold text-ink transition hover:border-brand-100 hover:bg-brand-50'

  return (
    <>
      <PageHeader
        eyebrow={admin ? 'FRIGGA Admin' : 'Workspace'}
        title="Leave Calendar"
        description={
          admin
            ? 'Every leave request across the organisation, laid out by month.'
            : 'Your leave applications at a glance. Select an entry to see its details.'
        }
      />

      <Card
        title={<span aria-live="polite">{monthLabel}</span>}
        description={`${monthLeaves.length} ${monthLeaves.length === 1 ? 'leave' : 'leaves'} this month`}
        actions={
          <>
            <button type="button" onClick={() => shift(-1)} className={`${navBtn} size-9`} aria-label="Previous month">
              <ChevronLeft className="size-4" aria-hidden="true" />
            </button>
            <button type="button" onClick={goToday} className={`${navBtn} h-9 px-3`}>
              Today
            </button>
            <button type="button" onClick={() => shift(1)} className={`${navBtn} size-9`} aria-label="Next month">
              <ChevronRight className="size-4" aria-hidden="true" />
            </button>
          </>
        }
      >
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line px-5 py-3">
          {counts.map(({ s, n }) => (
            <span key={s} className="inline-flex items-center gap-2 text-xs font-medium text-muted">
              <span className={`size-2.5 rounded-full ${DOT[s]}`} aria-hidden="true" />
              {s} <span className="font-semibold text-ink">{n}</span>
            </span>
          ))}
          <span className="inline-flex items-center gap-2 text-xs font-medium text-muted">
            <PartyPopper className="size-3.5 text-brand-600" aria-hidden="true" />
            Sample holiday
          </span>
        </div>

        {loading && leaves.length === 0 ? (
          <LoadingState />
        ) : error ? (
          <ErrorState message={error} onRetry={refresh} />
        ) : (
          <div className="p-2 sm:p-4">
            <div className="grid grid-cols-7" role="row">
              {WEEKDAYS.map((d) => (
                <div key={d} role="columnheader" className="py-2 text-center text-[11px] font-semibold uppercase tracking-wide text-muted">
                  <span className="sm:hidden">{d[0]}</span>
                  <span className="hidden sm:inline">{d}</span>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-px overflow-hidden rounded-xl border border-line bg-line">
              {cells.map((c) => {
                const entries = byDay[c.key] || []
                const holiday = HOLIDAYS_BY_DATE[c.key]
                const isToday = c.key === today
                const isSelected = c.key === selectedDay
                return (
                  <div
                    key={c.key}
                    className={`group relative flex min-h-16 flex-col gap-1 p-1 transition sm:min-h-28 sm:p-2 ${
                      c.inMonth ? 'bg-white' : 'bg-canvas/70'
                    } ${isSelected ? 'ring-2 ring-inset ring-brand-500' : ''}`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedDay(isSelected ? null : c.key)}
                      className="absolute inset-0 rounded-none focus-visible:outline-2 focus-visible:outline-brand-500"
                      aria-label={`${c.key}${entries.length ? `, ${entries.length} leave${entries.length > 1 ? 's' : ''}` : ''}${holiday ? `, ${holiday.name}` : ''}`}
                      aria-pressed={isSelected}
                    />
                    <div className="pointer-events-none relative flex items-center justify-between gap-1">
                      <span
                        className={`flex size-6 items-center justify-center rounded-full text-xs font-semibold sm:size-7 ${
                          isToday ? 'bg-brand-500 text-white' : c.inMonth ? 'text-ink' : 'text-muted/60'
                        }`}
                      >
                        {c.day}
                      </span>
                      {holiday && <PartyPopper className="size-3.5 text-brand-600" aria-hidden="true" />}
                    </div>
                    {holiday && (
                      <p className="pointer-events-none relative hidden truncate text-[11px] font-medium text-brand-700 lg:block">
                        {holiday.name}
                      </p>
                    )}
                    <div className="relative flex flex-wrap gap-1 sm:hidden">
                      {entries.slice(0, 3).map((l) => (
                        <span key={l.id} className={`pointer-events-none size-1.5 rounded-full ${DOT[l.status]}`} aria-hidden="true" />
                      ))}
                    </div>
                    <div className="relative hidden flex-col gap-1 sm:flex">
                      {entries.slice(0, 2).map((l) => (
                        <button
                          key={l.id}
                          type="button"
                          onClick={() => setDetail(l)}
                          className={`flex items-center gap-1.5 truncate rounded-md px-1.5 py-1 text-left text-[11px] font-semibold ring-1 ring-inset transition ${CHIP[l.status]}`}
                          title={`${l.employeeName} · ${l.leaveType} Leave · ${l.status}`}
                        >
                          <span className={`size-1.5 shrink-0 rounded-full ${DOT[l.status]}`} aria-hidden="true" />
                          <span className="truncate">{admin ? l.employeeName.split(' ')[0] : `${l.leaveType}`}</span>
                        </button>
                      ))}
                      {entries.length > 2 && (
                        <span className="pointer-events-none px-1.5 text-[11px] font-semibold text-muted">
                          +{entries.length - 2} more
                        </span>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </Card>

      <Card
        title={
          selectedDay
            ? new Date(`${selectedDay}T00:00:00Z`).toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
                timeZone: 'UTC',
              })
            : `Leaves in ${monthLabel}`
        }
        description={
          selectedDay && HOLIDAYS_BY_DATE[selectedDay]
            ? `Sample holiday: ${HOLIDAYS_BY_DATE[selectedDay].name}`
            : 'Select an entry to view its details.'
        }
        actions={
          selectedDay && (
            <button type="button" onClick={() => setSelectedDay(null)} className="text-sm font-semibold text-brand-600 hover:underline">
              Show whole month
            </button>
          )
        }
      >
        {agenda.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-5 py-10 text-center">
            <CalendarDays className="size-6 text-muted" aria-hidden="true" />
            <p className="text-sm text-muted">{selectedDay ? 'No leave on this day.' : 'No leave scheduled this month.'}</p>
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {agenda.map((l) => (
              <li key={l.id}>
                <button
                  type="button"
                  onClick={() => setDetail(l)}
                  className="flex w-full items-center gap-3 px-5 py-3.5 text-left transition hover:bg-brand-50/40"
                >
                  <span className={`size-2.5 shrink-0 rounded-full ${DOT[l.status]}`} aria-hidden="true" />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-sm font-semibold text-ink">
                      {admin ? `${l.employeeName} · ` : ''}
                      {l.leaveType} Leave
                    </span>
                    <span className="text-xs text-muted">
                      {formatRange(l)} · {l.days} {l.days === 1 ? 'day' : 'days'}
                    </span>
                  </span>
                  <StatusBadge status={l.status} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <LeaveDetailDialog leave={detail} onClose={() => setDetail(null)} />
    </>
  )
}
