export default function ChartTooltip({ active, payload, label, unit = '', labelKey }) {
  if (!active || !payload?.length) return null
  const heading = (labelKey && payload[0]?.payload?.[labelKey]) || label || payload[0]?.name
  return (
    <div className="rounded-xl border border-line bg-white px-3 py-2 text-xs shadow-card">
      {heading && <p className="mb-1 font-semibold text-ink">{heading}</p>}
      <ul className="flex flex-col gap-1">
        {payload.map((p) => (
          <li key={p.dataKey ?? p.name} className="flex items-center gap-2 text-muted">
            <span className="size-2 rounded-full" style={{ background: p.color || p.payload?.fill }} aria-hidden="true" />
            <span>{p.name}</span>
            <span className="ml-auto pl-3 font-semibold text-ink">
              {p.value} {unit}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
