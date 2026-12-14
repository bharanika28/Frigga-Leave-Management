import { useState } from 'react'
import { ListChecks } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import SummaryCards from '../components/SummaryCards'
import RequestsManager from '../components/RequestsManager'
import Card from '../components/Card'
import RecentActivity from '../components/RecentActivity'
import LeaveDetailDialog from '../components/LeaveDetailDialog'
import MonthlyTrendChart from '../components/charts/MonthlyTrendChart'
import TypeDistributionChart from '../components/charts/TypeDistributionChart'
import StatusBreakdown from '../components/charts/StatusBreakdown'

export default function AdminDashboard({ leaves, stats, loading, error, refresh, onNavigate }) {
  const [detail, setDetail] = useState(null)

  return (
    <>
      <PageHeader
        eyebrow="FRIGGA Admin"
        title="Leave Overview"
        description="Monitor every leave request across the organisation and act on pending approvals."
        actions={
          <button
            type="button"
            onClick={() => onNavigate('manage')}
            className="inline-flex items-center gap-2 rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-600"
          >
            <ListChecks className="size-4" aria-hidden="true" />
            Review pending ({loading ? '…' : stats.pending})
          </button>
        }
      />
      <SummaryCards stats={stats} loading={loading && leaves.length === 0} totalLabel="Total Requests" />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2" title="Monthly Leave Analytics" description="Organisation leave days over the last 6 months">
          <div className="p-5">
            <MonthlyTrendChart leaves={leaves} />
          </div>
        </Card>
        <Card title="Leave Type Distribution" description="Share of leave days by type">
          <div className="p-5">
            <TypeDistributionChart leaves={leaves} />
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2" title="Recent Activity" description="Latest submissions and decisions across the team">
          <RecentActivity leaves={leaves} perspective="admin" loading={loading} limit={6} onSelect={setDetail} />
        </Card>
        <Card title="Request Status" description="Current decision breakdown">
          <div className="p-5">
            <StatusBreakdown leaves={leaves} />
          </div>
        </Card>
      </div>

      <RequestsManager leaves={leaves} loading={loading} error={error} refresh={refresh} title="All Leave Requests" />
      <LeaveDetailDialog leave={detail} onClose={() => setDetail(null)} />
    </>
  )
}
