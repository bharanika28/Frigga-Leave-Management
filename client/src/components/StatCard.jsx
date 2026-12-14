const TONES = {
  brand: 'bg-brand-50 text-brand-600',
  amber: 'bg-amber-50 text-amber-600',
  emerald: 'bg-emerald-50 text-emerald-600',
  red: 'bg-red-50 text-red-600',
}

export default function StatCard({ label, value, icon: Icon, tone = 'brand', loading, delay = 0 }) {
  return (
    <div
      className="lift animate-rise flex items-center gap-4 rounded-2xl border border-line bg-white p-5 shadow-card"
      style={{ animationDelay: `${delay}ms` }}
    >
      <span className={`flex size-12 shrink-0 items-center justify-center rounded-xl ${TONES[tone]}`}>
        <Icon className="size-6" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-sm font-medium text-muted">{label}</p>
        {loading ? (
          <span className="mt-1 block h-7 w-12 animate-pulse rounded-md bg-canvas" aria-label="Loading" />
        ) : (
          <p className="text-2xl font-bold tracking-tight text-ink">{value}</p>
        )}
      </div>
    </div>
  )
}
