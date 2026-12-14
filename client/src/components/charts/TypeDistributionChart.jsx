import { useMemo } from 'react'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { typeDistribution } from '../../utils/leave'
import ChartTooltip from './ChartTooltip'

export default function TypeDistributionChart({ leaves, metric = 'days' }) {
  const data = useMemo(() => typeDistribution(leaves), [leaves])
  const total = data.reduce((s, d) => s + d[metric], 0)
  const unit = metric === 'days' ? 'days' : 'requests'

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row xl:flex-col 2xl:flex-row">
      <div className="relative size-44 shrink-0" role="img" aria-label={`Leave ${unit} by type`}>
        {total > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey={metric}
                nameKey="name"
                innerRadius="68%"
                outerRadius="100%"
                paddingAngle={data.filter((d) => d[metric] > 0).length > 1 ? 3 : 0}
                cornerRadius={6}
                stroke="none"
                animationDuration={600}
              >
                {data.map((d) => (
                  <Cell key={d.name} fill={d.fill} />
                ))}
              </Pie>
              <Tooltip content={<ChartTooltip unit={unit} />} />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <div className="size-full rounded-full border-[14px] border-canvas" aria-hidden="true" />
        )}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold tracking-tight text-ink">{total}</span>
          <span className="text-xs font-medium text-muted">total {unit}</span>
        </div>
      </div>
      <ul className="flex w-full flex-col gap-3">
        {data.map((d) => {
          const pct = total ? Math.round((d[metric] / total) * 100) : 0
          return (
            <li key={d.name} className="flex flex-col gap-1.5">
              <div className="flex items-center gap-2 text-sm">
                <span className="size-2.5 rounded-full" style={{ background: d.fill }} aria-hidden="true" />
                <span className="font-medium text-ink">{d.name} Leave</span>
                <span className="ml-auto font-semibold text-ink">{d[metric]}</span>
                <span className="w-10 text-right text-xs text-muted">{pct}%</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-canvas">
                <div
                  className="h-full rounded-full transition-[width] duration-700 ease-out"
                  style={{ width: `${pct}%`, background: d.fill }}
                />
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
