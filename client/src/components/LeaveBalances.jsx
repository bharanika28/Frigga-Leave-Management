import { Palmtree, Stethoscope, Sun } from 'lucide-react'
import Card from './Card'

const DEMO_ENTITLEMENTS = [
  { type: 'Casual', total: 12, icon: Sun, bar: 'bg-brand-500', tint: 'bg-brand-50 text-brand-600' },
  { type: 'Sick', total: 10, icon: Stethoscope, bar: 'bg-amber-500', tint: 'bg-amber-50 text-amber-600' },
  { type: 'Earned', total: 18, icon: Palmtree, bar: 'bg-emerald-500', tint: 'bg-emerald-50 text-emerald-600' },
]

export default function LeaveBalances({ leaves }) {
  return (
    <Card
      title="Leave Balance"
      description="Annual entitlements are demo values. Used days come from your approved records."
      actions={
        <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800 ring-1 ring-inset ring-amber-200">
          Demo values
        </span>
      }
    >
      <div className="grid grid-cols-1 gap-4 p-5 md:grid-cols-3">
        {DEMO_ENTITLEMENTS.map(({ type, total, icon: Icon, bar, tint }) => {
          const used = leaves
            .filter((l) => l.leaveType === type && l.status === 'Approved')
            .reduce((sum, l) => sum + l.days, 0)
          const remaining = Math.max(total - used, 0)
          const pct = Math.min((used / total) * 100, 100)
          return (
            <div key={type} className="flex flex-col gap-4 rounded-xl border border-line p-4">
              <div className="flex items-center gap-3">
                <span className={`flex size-10 items-center justify-center rounded-lg ${tint}`}>
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <p className="font-semibold text-ink">{type} Leave</p>
              </div>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-bold tracking-tight text-ink">{remaining}</span>
                <span className="text-sm text-muted">/ {total} days left</span>
              </div>
              <div
                className="h-2 overflow-hidden rounded-full bg-canvas"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={total}
                aria-valuenow={used}
                aria-label={`${type} leave used`}
              >
                <div className={`h-full rounded-full ${bar}`} style={{ width: `${pct}%` }} />
              </div>
              <p className="text-xs text-muted">{used} used</p>
            </div>
          )
        })}
      </div>
    </Card>
  )
}
