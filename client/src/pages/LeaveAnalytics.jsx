import { useMemo, useState } from 'react'
import { CalendarCheck2, Hourglass, TrendingUp } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import Card from '../components/Card'
import SummaryCards from '../components/SummaryCards'
import StatCard from '../components/StatCard'
import MonthlyTrendChart from '../components/charts/MonthlyTrendChart'
import TypeDistributionChart from '../components/charts/TypeDistributionChart'
import StatusBreakdown from '../components/charts/StatusBreakdown'
import { ErrorState } from '../components/Feedback'
import { summarize } from '../utils/leave'

const RANGES = [3, 6, 12]

export default function LeaveAnalytics({ leaves, loading, error, refresh, admin = false, subject }) {
  const [months, setMonths] = useState(6)
  const [metric, setMetric] = useState('days')
  const stats = useMemo(() => summarize(leaves), [leaves])
  const approvedDays = leaves.filter((l) => l.status === 'Approved').reduce((s, l) => s + l.days, 0)
  const pendingDays = leaves.filter((l) => l.status === 'Pending').reduce((s, l) => s + l.days, 0)
  const avg = leaves.length ? (leaves.reduce((s, l) => s + l.days, 0) / leaves.length).toFixed(1) : '0'
  const isLoading = loading && leaves.length === 0 && !error

  const segBtn = (active) =>
    `rounded-md px-2.5 py-1 text-xs font-semibold transition ${active ? 'bg-white text-ink shadow-sm' : 'text-muted hover:text-ink'}`

  return (
    <>
      <PageHeader
        eyebrow={admin ? 'FRIGGA Admin' : 'Insights'}
        title="Leave Analytics"
        description={
          admin
            ? 'Organisation-wide trends calculated from every leave record.'
            : `Trends calculated from leave records submitted as ${subject}.`
        }
      />

      {error ? (
        <Card>
          <ErrorState message={error} onRetry={refresh} />
        </Card>
      ) : (
        <>
          <SummaryCards stats={stats} loading={isLoading} totalLabel={admin ? 'Total Requests' : 'Total Applications'} />

          <section aria-label="Leave day totals" className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard label="Approved leave days" value={approvedDays} icon={CalendarCheck2} tone="emerald" loading={isLoading} />
            <StatCard label="Days awaiting decision" value={pendingDays} icon={Hourglass} tone="amber" loading={isLoading} delay={60} />
            <StatCard label="Average request length" value={`${avg} days`} icon={TrendingUp} tone="brand" loading={isLoading} delay={120} />
          </section>

          <Card
            title="Monthly Leave Trend"
            description="Leave days per month, split by request status"
            actions={
              <div className="flex rounded-lg bg-canvas p-1" role="group" aria-label="Time range">
                {RANGES.map((r) => (
                  <button key={r} type="button" onClick={() => setMonths(r)} aria-pressed={months === r} className={segBtn(months === r)}>
                    {r}M
                  </button>
                ))}
              </div>
            }
          >
            <div className="p-5">
              <MonthlyTrendChart leaves={leaves} months={months} height={300} />
            </div>
          </Card>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card
              title="Leave Type Distribution"
              description="Casual, Sick and Earned leave"
              actions={
                <div className="flex rounded-lg bg-canvas p-1" role="group" aria-label="Distribution metric">
                  <button type="button" onClick={() => setMetric('days')} aria-pressed={metric === 'days'} className={segBtn(metric === 'days')}>
                    Days
                  </button>
                  <button
                    type="button"
                    onClick={() => setMetric('requests')}
                    aria-pressed={metric === 'requests'}
                    className={segBtn(metric === 'requests')}
                  >
                    Requests
                  </button>
                </div>
              }
            >
              <div className="p-5">
                <TypeDistributionChart leaves={leaves} metric={metric} />
              </div>
            </Card>
            <Card title="Request Status" description="Pending, approved and rejected requests">
              <div className="p-5">
                <StatusBreakdown leaves={leaves} />
              </div>
            </Card>
          </div>
        </>
      )}
    </>
  )
}
