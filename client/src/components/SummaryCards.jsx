import { CheckCircle2, Clock3, FileText, XCircle } from 'lucide-react'
import StatCard from './StatCard'

export default function SummaryCards({ stats, loading, totalLabel = 'Total Applications' }) {
  const cards = [
    { label: totalLabel, value: stats.total, icon: FileText, tone: 'brand' },
    { label: 'Pending', value: stats.pending, icon: Clock3, tone: 'amber' },
    { label: 'Approved', value: stats.approved, icon: CheckCircle2, tone: 'emerald' },
    { label: 'Rejected', value: stats.rejected, icon: XCircle, tone: 'red' },
  ]
  return (
    <section aria-label="Leave summary" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((c, i) => (
        <StatCard key={c.label} {...c} loading={loading} delay={i * 60} />
      ))}
    </section>
  )
}
