import { useEffect, useRef } from 'react'
import { CalendarRange, Check, Clock3, FileText, Send, Tag, X } from 'lucide-react'
import StatusBadge from './StatusBadge'
import { TYPE_COLORS, formatDate, formatRange } from '../utils/leave'

export default function LeaveDetailDialog({ leave, onClose, onAction }) {
  const closeRef = useRef(null)

  useEffect(() => {
    if (!leave) return
    closeRef.current?.focus()
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [leave, onClose])

  if (!leave) return null

  const decided = leave.status === 'Approved' || leave.status === 'Rejected'
  const rows = [
    { icon: Tag, label: 'Leave type', value: `${leave.leaveType} Leave` },
    { icon: CalendarRange, label: 'Dates', value: formatRange(leave) },
    { icon: Clock3, label: 'Duration', value: `${leave.days} ${leave.days === 1 ? 'day' : 'days'}` },
    { icon: Send, label: 'Applied on', value: formatDate(leave.appliedDate) },
  ]

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center">
      <div className="absolute inset-0 bg-navy-950/50 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="leave-detail-title"
        className="animate-rise relative flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        <header
          className="flex items-start gap-4 border-b border-line px-6 py-5"
          style={{ boxShadow: `inset 0 3px 0 ${TYPE_COLORS[leave.leaveType] || '#2f6bf2'}` }}
        >
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-navy-900 text-sm font-bold text-white">
            {initials(leave.employeeName)}
          </span>
          <div className="min-w-0 flex-1">
            <h2 id="leave-detail-title" className="truncate text-lg font-bold text-ink">
              {leave.employeeName}
            </h2>
            <p className="text-sm text-muted">{leave.leaveType} Leave request</p>
          </div>
          <StatusBadge status={leave.status} />
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="-mr-2 -mt-1 rounded-lg p-2 text-muted transition hover:bg-canvas hover:text-ink"
            aria-label="Close details"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </header>

        <div className="flex flex-col gap-5 overflow-y-auto px-6 py-5">
          <dl className="grid grid-cols-2 gap-3">
            {rows.map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex flex-col gap-1 rounded-xl bg-canvas px-3 py-2.5">
                <dt className="inline-flex items-center gap-1.5 text-xs font-medium text-muted">
                  <Icon className="size-3.5" aria-hidden="true" />
                  {label}
                </dt>
                <dd className="text-sm font-semibold text-ink">{value}</dd>
              </div>
            ))}
          </dl>

          <div className="flex flex-col gap-1.5">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted">
              <FileText className="size-3.5" aria-hidden="true" />
              Reason
            </p>
            <p className="rounded-xl border border-line px-4 py-3 text-sm leading-relaxed text-ink text-pretty">
              {leave.reason || 'No reason provided.'}
            </p>
          </div>

          <ol className="flex flex-col gap-3" aria-label="Request timeline">
            <TimelineStep done label="Request submitted" date={formatDate(leave.appliedDate)} />
            <TimelineStep
              done={decided}
              tone={leave.status}
              label={decided ? `Request ${leave.status.toLowerCase()}` : 'Awaiting HR decision'}
              date={decided && leave.updatedAt ? formatDate(leave.updatedAt) : decided ? 'Recorded' : 'Pending'}
              last
            />
          </ol>
        </div>

        {onAction && (
          <footer className="flex flex-col-reverse gap-2 border-t border-line bg-canvas/60 px-6 py-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => onAction(leave, 'reject')}
              disabled={leave.status === 'Rejected'}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <X className="size-4" aria-hidden="true" />
              Reject
            </button>
            <button
              type="button"
              onClick={() => onAction(leave, 'approve')}
              disabled={leave.status === 'Approved'}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-emerald-100 disabled:text-emerald-700"
            >
              <Check className="size-4" aria-hidden="true" />
              Approve
            </button>
          </footer>
        )}
      </div>
    </div>
  )
}

const STEP_TONES = {
  Approved: 'bg-emerald-500',
  Rejected: 'bg-red-500',
}

function TimelineStep({ done, label, date, tone, last }) {
  return (
    <li className="relative flex items-center gap-3">
      {!last && <span className="absolute left-[5px] top-4 h-[calc(100%+0.25rem)] w-px bg-line" aria-hidden="true" />}
      <span
        className={`relative size-2.5 shrink-0 rounded-full ring-4 ring-white ${
          done ? STEP_TONES[tone] || 'bg-brand-500' : 'border-2 border-amber-400 bg-white'
        }`}
        aria-hidden="true"
      />
      <span className="text-sm font-medium text-ink">{label}</span>
      <span className="ml-auto text-xs text-muted">{date}</span>
    </li>
  )
}

function initials(name = '') {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0].toUpperCase())
      .join('') || '?'
  )
}
