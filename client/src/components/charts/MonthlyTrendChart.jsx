import { useMemo } from 'react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { STATUSES, STATUS_COLORS, monthlyTrend } from '../../utils/leave'
import ChartTooltip from './ChartTooltip'

export default function MonthlyTrendChart({ leaves, months = 6, height = 260 }) {
  const data = useMemo(() => monthlyTrend(leaves, months), [leaves, months])
  const totalDays = data.reduce((s, r) => s + r.Pending + r.Approved + r.Rejected, 0)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        {STATUSES.map((s) => (
          <span key={s} className="inline-flex items-center gap-2 text-xs font-medium text-muted">
            <span className="size-2.5 rounded-sm" style={{ background: STATUS_COLORS[s] }} aria-hidden="true" />
            {s}
          </span>
        ))}
        <span className="ml-auto text-xs font-medium text-muted">
          {totalDays} leave {totalDays === 1 ? 'day' : 'days'} in {months} months
        </span>
      </div>
      <div style={{ height }} role="img" aria-label={`Leave days per month for the last ${months} months, by status`}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 4, right: 4, left: -24, bottom: 0 }} barCategoryGap="28%">
            <CartesianGrid vertical={false} stroke="#e4e8f0" strokeDasharray="3 3" />
            <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fill: '#5f6b80', fontSize: 12 }} />
            <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: '#5f6b80', fontSize: 12 }} />
            <Tooltip cursor={{ fill: '#eef4ff', radius: 8 }} content={<ChartTooltip unit="days" labelKey="fullLabel" />} />
            {STATUSES.map((s, i) => (
              <Bar
                key={s}
                dataKey={s}
                stackId="status"
                fill={STATUS_COLORS[s]}
                radius={i === STATUSES.length - 1 ? [6, 6, 0, 0] : 0}
                maxBarSize={44}
                animationDuration={600}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
