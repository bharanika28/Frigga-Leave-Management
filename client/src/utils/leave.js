export const LEAVE_TYPES = ['Casual', 'Sick', 'Earned']
export const STATUSES = ['Pending', 'Approved', 'Rejected']

const DAY_MS = 24 * 60 * 60 * 1000

function capitalize(value) {
  if (!value || typeof value !== 'string') return ''
  const v = value.trim().toLowerCase()
  return v.charAt(0).toUpperCase() + v.slice(1)
}

function toDateOnly(value) {
  if (!value) return null
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return null
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()))
}

export function calculateDays(from, to) {
  const start = toDateOnly(from)
  const end = toDateOnly(to)
  if (!start || !end || end < start) return 0
  return Math.round((end - start) / DAY_MS) + 1
}

// Accepts a few common field-name variants so the UI works with your existing schema.
export function normalizeLeave(raw) {
  const fromDate = raw.fromDate ?? raw.startDate ?? raw.from ?? null
  const toDate = raw.toDate ?? raw.endDate ?? raw.to ?? null
  const leaveType = capitalize(raw.leaveType ?? raw.type ?? '').replace(/\s*leave$/i, '')
  return {
    id: raw._id ?? raw.id,
    employeeName: raw.employeeName ?? raw.name ?? raw.employee ?? 'Unknown',
    leaveType: leaveType || '—',
    fromDate,
    toDate,
    days: Number(raw.days ?? raw.numberOfDays ?? raw.totalDays) || calculateDays(fromDate, toDate),
    reason: raw.reason ?? '',
    status: capitalize(raw.status) || 'Pending',
    appliedDate: raw.appliedDate ?? raw.createdAt ?? raw.appliedOn ?? null,
    updatedAt: raw.updatedAt ?? null,
  }
}

export function summarize(leaves) {
  return leaves.reduce(
    (acc, l) => {
      acc.total += 1
      if (l.status === 'Pending') acc.pending += 1
      else if (l.status === 'Approved') acc.approved += 1
      else if (l.status === 'Rejected') acc.rejected += 1
      return acc
    },
    { total: 0, pending: 0, approved: 0, rejected: 0 },
  )
}

export function formatDate(value) {
  if (!value) return '—'
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
}

export function sortByApplied(leaves) {
  return [...leaves].sort(
    (a, b) => new Date(b.appliedDate || b.fromDate || 0) - new Date(a.appliedDate || a.fromDate || 0),
  )
}

export function todayISO() {
  const d = new Date()
  const off = d.getTimezoneOffset()
  return new Date(d.getTime() - off * 60000).toISOString().slice(0, 10)
}

export const TYPE_COLORS = { Casual: '#2f6bf2', Sick: '#f59e0b', Earned: '#10b981' }
export const STATUS_COLORS = { Pending: '#f59e0b', Approved: '#10b981', Rejected: '#ef4444' }

const MAX_SPAN_DAYS = 366

export function dateKey(value) {
  const d = toDateOnly(value)
  return d ? d.toISOString().slice(0, 10) : null
}

export function eachLeaveDay(leave) {
  const start = toDateOnly(leave.fromDate)
  const end = toDateOnly(leave.toDate) || start
  if (!start || end < start) return start ? [start.toISOString().slice(0, 10)] : []
  const days = []
  for (let t = start.getTime(), i = 0; t <= end.getTime() && i < MAX_SPAN_DAYS; t += DAY_MS, i += 1) {
    days.push(new Date(t).toISOString().slice(0, 10))
  }
  return days
}

export function lastMonths(count, anchor = new Date()) {
  const months = []
  for (let i = count - 1; i >= 0; i -= 1) {
    const d = new Date(Date.UTC(anchor.getFullYear(), anchor.getMonth() - i, 1))
    months.push({
      key: d.toISOString().slice(0, 7),
      label: d.toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' }),
      fullLabel: d.toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }),
    })
  }
  return months
}

// Leave days per month (multi-month leaves are split across months), stacked by status.
export function monthlyTrend(leaves, count = 6) {
  const months = lastMonths(count)
  const rows = Object.fromEntries(
    months.map((m) => [m.key, { month: m.label, fullLabel: m.fullLabel, Pending: 0, Approved: 0, Rejected: 0, requests: 0 }]),
  )
  for (const l of leaves) {
    const touched = new Set()
    for (const day of eachLeaveDay(l)) {
      const row = rows[day.slice(0, 7)]
      if (!row) continue
      if (row[l.status] !== undefined) row[l.status] += 1
      touched.add(day.slice(0, 7))
    }
    touched.forEach((k) => (rows[k].requests += 1))
  }
  return months.map((m) => rows[m.key])
}

export function typeDistribution(leaves) {
  return LEAVE_TYPES.map((type) => {
    const items = leaves.filter((l) => l.leaveType === type)
    return {
      name: type,
      requests: items.length,
      days: items.reduce((s, l) => s + l.days, 0),
      fill: TYPE_COLORS[type],
    }
  })
}

export function statusBreakdown(leaves) {
  const total = leaves.length
  return STATUSES.map((status) => {
    const count = leaves.filter((l) => l.status === status).length
    return { status, count, pct: total ? Math.round((count / total) * 100) : 0, color: STATUS_COLORS[status] }
  })
}

// Derives an activity timeline from leave records: one "submitted" event per record,
// plus a decision event when the record has been approved or rejected.
export function buildActivity(leaves) {
  const events = []
  for (const l of leaves) {
    events.push({ id: `${l.id}-submitted`, kind: 'submitted', leave: l, date: l.appliedDate || l.fromDate })
    if (l.status === 'Approved' || l.status === 'Rejected') {
      events.push({
        id: `${l.id}-${l.status.toLowerCase()}`,
        kind: l.status.toLowerCase(),
        leave: l,
        date: l.updatedAt || l.appliedDate || l.fromDate,
      })
    }
  }
  return events.sort((a, b) => {
    const diff = new Date(b.date || 0) - new Date(a.date || 0)
    if (diff !== 0) return diff
    return a.kind === 'submitted' ? 1 : -1
  })
}

export function relativeDate(value) {
  const key = dateKey(value)
  if (!key) return '—'
  const diff = Math.round((new Date(`${todayISO()}T00:00:00Z`) - new Date(`${key}T00:00:00Z`)) / DAY_MS)
  if (diff === 0) return 'Today'
  if (diff === 1) return 'Yesterday'
  if (diff > 1 && diff < 7) return `${diff} days ago`
  if (diff === -1) return 'Tomorrow'
  return formatDate(value)
}

export function formatRange(leave) {
  const from = formatDate(leave.fromDate)
  const to = formatDate(leave.toDate)
  return from === to ? from : `${from} – ${to}`
}
