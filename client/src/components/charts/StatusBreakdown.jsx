import { useMemo } from 'react'
import { CheckCircle2, Clock3, XCircle } from 'lucide-react'
import { statusBreakdown } from '../../utils/leave'

const ICONS = { Pending: Clock3, Approved: CheckCircle2, Rejected: XCircle }
const TINTS = {
  Pending: 'bg-amber-50 text-amber-600',
  Approved: 'bg-emerald-50 text-emerald-600',
  Rejected: 'bg-red-50 text-red-600',
}

export default function StatusBreakdown({ leaves }) {
  const rows = useMemo(() => statusBreakdown(leaves), [leaves])
  const decided = rows.filter((r) => r.status !== 'Pending').reduce((s, r) => s + r.count, 0)
  const approved = rows.find((r) => r.status === 'Approved')?.count ?? 0
  const approvalRate = decided ? Math.round((approved / decided) * 100) : null

  return (
    <div className="flex flex-col gap-5">
      <div className="flex h-3 overflow-hidden rounded-full bg-canvas" aria-hidden="true">
        {rows.map((r) => (
          <div
            key={r.status}
            className="h-full transition-[width] duration-700 ease-out"
            style={{ width: `${r.pct}%`, background: r.color }}
          />
        ))}
      </div>
      <ul className="flex flex-col gap-3">
        {rows.map((r) => {
          const Icon = ICONS[r.status]
          return (
            <li key={r.status} className="flex items-center gap-3">
              <span className={`flex size-9 items-center justify-center rounded-lg ${TINTS[r.status]}`}>
                <Icon className="size-4" aria-hidden="true" />
              </span>
              <span className="text-sm font-medium text-ink">{r.status}</span>
              <span className="ml-auto text-sm font-bold text-ink">{r.count}</span>
              <span className="w-10 text-right text-xs text-muted">{r.pct}%</span>
            </li>
          )
        })}
      </ul>
      <div className="flex items-center justify-between rounded-xl bg-canvas px-4 py-3">
        <span className="text-sm text-muted">Approval rate</span>
        <span className="text-sm font-bold text-ink">
          {approvalRate === null ? '—' : `${approvalRate}%`}
          <span className="ml-1 font-normal text-muted">of decided requests</span>
        </span>
      </div>
    </div>
  )
}
