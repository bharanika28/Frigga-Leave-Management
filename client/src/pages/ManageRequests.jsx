import PageHeader from '../components/PageHeader'
import RequestsManager from '../components/RequestsManager'

export default function ManageRequests({ leaves, loading, error, refresh }) {
  return (
    <>
      <PageHeader
        eyebrow="FRIGGA Admin"
        title="Manage Leave Requests"
        description="Showing pending requests first. Change the status filter to review approved or rejected history."
      />
      <RequestsManager
        leaves={leaves}
        loading={loading}
        error={error}
        refresh={refresh}
        defaultStatus="Pending"
        title="Leave Requests"
      />
    </>
  )
}
