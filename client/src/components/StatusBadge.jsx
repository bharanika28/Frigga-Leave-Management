const STYLES = {
  Pending: 'bg-amber-50 text-amber-800 ring-amber-200',
  Approved: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  Rejected: 'bg-red-50 text-red-800 ring-red-200',
}

const DOTS = {
  Pending: 'bg-amber-500',
  Approved: 'bg-emerald-500',
  Rejected: 'bg-red-500',
}

export default function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${
        STYLES[status] || 'bg-slate-50 text-slate-700 ring-slate-200'
      }`}
    >
      <span className={`size-1.5 rounded-full ${DOTS[status] || 'bg-slate-400'}`} aria-hidden="true" />
      {status}
    </span>
  )
}
