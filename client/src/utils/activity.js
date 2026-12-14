import { CheckCircle2, Send, XCircle } from 'lucide-react'
import { formatRange } from './leave'

export const EVENT_META = {
  submitted: { icon: Send, tint: 'bg-brand-50 text-brand-600', label: 'Submitted' },
  approved: { icon: CheckCircle2, tint: 'bg-emerald-50 text-emerald-600', label: 'Approved' },
  rejected: { icon: XCircle, tint: 'bg-red-50 text-red-600', label: 'Rejected' },
}

export function describeEvent(event, perspective = 'employee') {
  const { leave, kind } = event
  const type = `${leave.leaveType} leave`
  const range = formatRange(leave)
  const days = `${leave.days} ${leave.days === 1 ? 'day' : 'days'}`

  if (perspective === 'admin') {
    if (kind === 'submitted') return { title: `${leave.employeeName} requested ${type.toLowerCase()}`, detail: `${range} · ${days}` }
    return { title: `${leave.employeeName}'s ${type.toLowerCase()} was ${kind}`, detail: `${range} · ${days}` }
  }

  if (kind === 'submitted') return { title: `You applied for ${type.toLowerCase()}`, detail: `${range} · ${days}` }
  return { title: `Your ${type.toLowerCase()} was ${kind}`, detail: `${range} · ${days}` }
}
