import { useMemo, useState } from 'react'
import { CalendarDays, FilePlus2 } from 'lucide-react'
import MonthlyTrendChart from '../components/charts/MonthlyTrendChart'
import RecentActivity from '../components/RecentActivity'
import LeaveDetailDialog from '../components/LeaveDetailDialog'
import PageHeader from '../components/PageHeader'
import SummaryCards from '../components/SummaryCards'
import ProfileCard from '../components/ProfileCard'
import LeaveBalances from '../components/LeaveBalances'
import Card from '../components/Card'
import LeaveRecords from '../components/LeaveRecords'
import { summarize } from '../utils/leave'

function greeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

export default function EmployeeDashboard({ myLeaves, loading, error, refresh, profile, onNavigate, onRename }) {
  const stats = useMemo(() => summarize(myLeaves), [myLeaves])
  const [detail, setDetail] = useState(null)
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })

  return (
    <>
      <PageHeader
        eyebrow={
          <span className="inline-flex items-center gap-2">
            <CalendarDays className="size-4" aria-hidden="true" />
            {today}
          </span>
        }
        title={`${greeting()}, ${profile.name.split(' ')[0]}`}
        description="Here's a snapshot of your leave activity and remaining balance."
        actions={
          <button
            type="button"
            onClick={() => onNavigate('apply')}
            className="inline-flex items-center gap-2 rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-600"
          >
            <FilePlus2 className="size-4" aria-hidden="true" />
            Apply for Leave
          </button>
        }
      />

      <SummaryCards stats={stats} loading={loading && myLeaves.length === 0 && !error} />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <LeaveBalances leaves={myLeaves} />
        </div>
        <ProfileCard key={profile.name} profile={profile} onRename={onRename} />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Card
          className="xl:col-span-2"
          title="Monthly Leave Overview"
          description="Your leave days over the last 6 months"
          actions={
            <button
              type="button"
              onClick={() => onNavigate('analytics')}
              className="text-sm font-semibold text-brand-600 hover:underline"
            >
              View analytics
            </button>
          }
        >
          <div className="p-5">
            <MonthlyTrendChart leaves={myLeaves} />
          </div>
        </Card>
        <Card title="Recent Activity" description="Submissions and decisions">
          <RecentActivity leaves={myLeaves} loading={loading} limit={5} onSelect={setDetail} />
        </Card>
      </div>
      <LeaveDetailDialog leave={detail} onClose={() => setDetail(null)} />

      <Card
        title="Recent Leave Applications"
        description={`Latest requests submitted as ${profile.name}`}
        actions={
          myLeaves.length > 5 && (
            <button
              type="button"
              onClick={() => onNavigate('my-leaves')}
              className="text-sm font-semibold text-brand-600 hover:underline"
            >
              View all
            </button>
          )
        }
      >
        <LeaveRecords
          leaves={myLeaves.slice(0, 5)}
          loading={loading}
          error={error}
          onRetry={refresh}
          caption="Recent leave applications"
          emptyTitle="No applications yet"
          emptyDescription={`No leave records found for ${profile.name}. Submit your first request to see it here.`}
          emptyAction={
            <button
              type="button"
              onClick={() => onNavigate('apply')}
              className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-600"
            >
              Apply for Leave
            </button>
          }
        />
      </Card>
    </>
  )
}
