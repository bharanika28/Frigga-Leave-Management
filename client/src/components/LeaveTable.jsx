import { Check, Eye, X } from 'lucide-react'
import StatusBadge from './StatusBadge'
import { formatDate } from '../utils/leave'

const th = 'px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted whitespace-nowrap'
const td = 'px-5 py-4 text-sm text-ink align-middle'

export default function LeaveTable({ leaves, variant = 'employee', onAction, onView, caption }) {
  const isAdmin = variant === 'admin'

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[820px] border-collapse">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead className="bg-canvas/70">
          <tr>
            {isAdmin && <th scope="col" className={th}>Employee</th>}
            <th scope="col" className={th}>Leave Type</th>
            {isAdmin ? (
              <>
                <th scope="col" className={th}>From</th>
                <th scope="col" className={th}>To</th>
              </>
            ) : (
              <>
                <th scope="col" className={th}>Dates</th>
                <th scope="col" className={th}>Days</th>
              </>
            )}
            <th scope="col" className={th}>Reason</th>
            <th scope="col" className={th}>Applied</th>
            <th scope="col" className={th}>Status</th>
            {isAdmin && <th scope="col" className={`${th} text-right`}>Actions</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {leaves.map((l) => (
            <tr key={l.id} className="transition hover:bg-brand-50/40">
              {isAdmin && (
                <td className={td}>
                  <div className="flex items-center gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-navy-900 text-xs font-bold text-white">
                      {initials(l.employeeName)}
                    </span>
                    <span className="font-semibold whitespace-nowrap">{l.employeeName}</span>
                  </div>
                </td>
              )}
              <td className={td}>
                <span className="font-medium whitespace-nowrap">{l.leaveType} Leave</span>
              </td>
              {isAdmin ? (
                <>
                  <td className={`${td} whitespace-nowrap`}>{formatDate(l.fromDate)}</td>
                  <td className={`${td} whitespace-nowrap`}>{formatDate(l.toDate)}</td>
                </>
              ) : (
                <>
                  <td className={`${td} whitespace-nowrap`}>
                    {formatDate(l.fromDate)} – {formatDate(l.toDate)}
                  </td>
                  <td className={td}>
                    {l.days} {l.days === 1 ? 'day' : 'days'}
                  </td>
                </>
              )}
              <td className={`${td} max-w-56`}>
                <p className="truncate text-muted" title={l.reason}>
                  {l.reason || '—'}
                </p>
              </td>
              <td className={`${td} whitespace-nowrap text-muted`}>{formatDate(l.appliedDate)}</td>
              <td className={td}>
                <StatusBadge status={l.status} />
              </td>
              {isAdmin && (
                <td className={`${td} text-right`}>
                  <div className="flex justify-end gap-2">
                    {onView && (
                      <button
                        type="button"
                        onClick={() => onView(l)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-brand-100 hover:bg-brand-50"
                        aria-label={`View leave details for ${l.employeeName}`}
                      >
                        <Eye className="size-3.5" aria-hidden="true" />
                        View
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onAction(l, 'approve')}
                      disabled={l.status === 'Approved'}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-emerald-100 disabled:text-emerald-700"
                      aria-label={`Approve leave for ${l.employeeName}`}
                    >
                      <Check className="size-3.5" aria-hidden="true" />
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => onAction(l, 'reject')}
                      disabled={l.status === 'Rejected'}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                      aria-label={`Reject leave for ${l.employeeName}`}
                    >
                      <X className="size-3.5" aria-hidden="true" />
                      Reject
                    </button>
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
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
