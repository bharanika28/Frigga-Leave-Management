import { useMemo, useState } from 'react'
import { RefreshCw } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import Card from '../components/Card'
import LeaveRecords from '../components/LeaveRecords'
import { STATUSES } from '../utils/leave'

export default function MyLeaves({ myLeaves, loading, error, refresh, profile, onNavigate }) {
  const [status, setStatus] = useState('All')

  const filtered = useMemo(
    () => (status === 'All' ? myLeaves : myLeaves.filter((l) => l.status === status)),
    [myLeaves, status],
  )

  return (
    <>
      <PageHeader
        eyebrow="My Leaves"
        title="Leave History"
        description={`All leave applications submitted as ${profile.name}.`}
      />
      <Card
        title="Applications"
        description={loading ? 'Loading…' : `${filtered.length} ${filtered.length === 1 ? 'record' : 'records'}`}
        actions={
          <>
            <div role="group" aria-label="Filter by status" className="flex flex-wrap gap-1 rounded-lg bg-canvas p-1">
              {['All', ...STATUSES].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStatus(s)}
                  aria-pressed={status === s}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                    status === s ? 'bg-white text-ink shadow-sm' : 'text-muted hover:text-ink'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={refresh}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-lg border border-line bg-white px-3 py-2 text-sm font-semibold text-ink transition hover:bg-canvas disabled:opacity-60"
              aria-label="Refresh"
            >
              <RefreshCw className={`size-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            </button>
          </>
        }
      >
        <LeaveRecords
          leaves={filtered}
          loading={loading}
          error={error}
          onRetry={refresh}
          caption="My leave applications"
          emptyTitle={status === 'All' ? 'No applications yet' : `No ${status.toLowerCase()} applications`}
          emptyDescription={
            status === 'All'
              ? `No leave records found for ${profile.name}.`
              : 'Try another status filter.'
          }
          emptyAction={
            status === 'All' ? (
              <button
                type="button"
                onClick={() => onNavigate('apply')}
                className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-600"
              >
                Apply for Leave
              </button>
            ) : null
          }
        />
      </Card>
    </>
  )
}
