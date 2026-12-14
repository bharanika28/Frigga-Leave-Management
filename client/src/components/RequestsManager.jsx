import { useCallback, useMemo, useState } from 'react'
import { RefreshCw, Search } from 'lucide-react'
import Card from './Card'
import LeaveRecords from './LeaveRecords'
import ConfirmDialog from './ConfirmDialog'
import LeaveDetailDialog from './LeaveDetailDialog'
import { Alert } from './Feedback'
import { updateLeaveStatus } from '../services/api'
import { STATUSES, formatDate } from '../utils/leave'

const ACTION_STATUS = { approve: 'Approved', reject: 'Rejected' }

export default function RequestsManager({ leaves, loading, error, refresh, defaultStatus = 'All', title }) {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState(defaultStatus)
  const [pending, setPending] = useState(null)
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState(null)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return leaves.filter(
      (l) => (status === 'All' || l.status === status) && (!q || l.employeeName.toLowerCase().includes(q)),
    )
  }, [leaves, query, status])

  const [detail, setDetail] = useState(null)
  const cancel = useCallback(() => setPending(null), [])
  const closeDetail = useCallback(() => setDetail(null), [])

  const confirm = async () => {
    if (!pending) return
    const { leave, intent } = pending
    setSaving(true)
    try {
      await updateLeaveStatus(leave.id, ACTION_STATUS[intent])
      setNotice({
        type: 'success',
        message: `${leave.employeeName}'s ${leave.leaveType.toLowerCase()} leave was ${ACTION_STATUS[intent].toLowerCase()}.`,
      })
      setPending(null)
      await refresh()
    } catch (err) {
      setNotice({ type: 'error', title: 'Status update failed', message: err.message })
      setPending(null)
    } finally {
      setSaving(false)
    }
  }

  const filtersActive = query || status !== 'All'

  return (
    <>
      {notice && <Alert {...notice} onClose={() => setNotice(null)} />}
      <Card
        title={title}
        description={loading ? 'Loading…' : `${filtered.length} of ${leaves.length} requests`}
        actions={
          <>
            <div className="relative">
              <label htmlFor="search-employee" className="sr-only">
                Search employee name
              </label>
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
              <input
                id="search-employee"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search employee…"
                className="w-full rounded-lg border border-line bg-white py-2 pl-9 pr-3 text-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100 sm:w-56"
              />
            </div>
            <label htmlFor="status-filter" className="sr-only">
              Filter by status
            </label>
            <select
              id="status-filter"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="rounded-lg border border-line bg-white px-3 py-2 text-sm font-medium outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
            >
              <option value="All">All statuses</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={refresh}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-lg border border-line bg-white px-3 py-2 text-sm font-semibold text-ink transition hover:bg-canvas disabled:opacity-60"
              aria-label="Refresh requests"
            >
              <RefreshCw className={`size-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span className="hidden sm:inline">Refresh</span>
            </button>
          </>
        }
      >
        <LeaveRecords
          leaves={filtered}
          loading={loading}
          error={error}
          onRetry={refresh}
          variant="admin"
          caption="Leave requests"
          onAction={(leave, intent) => setPending({ leave, intent })}
          onView={setDetail}
          emptyTitle={filtersActive && leaves.length ? 'No matching requests' : 'No leave requests yet'}
          emptyDescription={
            filtersActive && leaves.length
              ? 'Try a different name or status filter.'
              : 'Requests submitted by employees will appear here.'
          }
          emptyAction={
            filtersActive && leaves.length ? (
              <button
                type="button"
                onClick={() => {
                  setQuery('')
                  setStatus('All')
                }}
                className="text-sm font-semibold text-brand-600 hover:underline"
              >
                Clear filters
              </button>
            ) : null
          }
        />
      </Card>
      <LeaveDetailDialog
        leave={detail}
        onClose={closeDetail}
        onAction={(leave, intent) => {
          setDetail(null)
          setPending({ leave, intent })
        }}
      />
      <ConfirmDialog
        open={Boolean(pending)}
        intent={pending?.intent}
        loading={saving}
        title={pending?.intent === 'approve' ? 'Approve leave request?' : 'Reject leave request?'}
        message={
          pending
            ? `${pending.leave.employeeName} · ${pending.leave.leaveType} Leave · ${formatDate(pending.leave.fromDate)} – ${formatDate(
                pending.leave.toDate,
              )} (${pending.leave.days} ${pending.leave.days === 1 ? 'day' : 'days'}). The status will change to ${
                ACTION_STATUS[pending.intent]
              }.`
            : ''
        }
        confirmLabel={pending?.intent === 'approve' ? 'Approve' : 'Reject'}
        onConfirm={confirm}
        onCancel={cancel}
      />
    </>
  )
}
