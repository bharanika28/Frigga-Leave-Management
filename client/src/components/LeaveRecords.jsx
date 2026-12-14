import LeaveTable from './LeaveTable'
import { EmptyState, ErrorState, LoadingState } from './Feedback'

export default function LeaveRecords({ leaves, loading, error, onRetry, variant, onAction, onView, emptyTitle, emptyDescription, emptyAction, caption }) {
  if (loading && leaves.length === 0) return <LoadingState />
  if (error) return <ErrorState message={error} onRetry={onRetry} />
  if (leaves.length === 0)
    return <EmptyState title={emptyTitle} description={emptyDescription} action={emptyAction} />
  return <LeaveTable leaves={leaves} variant={variant} onAction={onAction} onView={onView} caption={caption} />
}
