import { useState } from 'react'
import { CalendarRange, Loader2, Send } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import Card from '../components/Card'
import { Alert } from '../components/Feedback'
import { createLeave } from '../services/api'
import { LEAVE_TYPES, calculateDays, todayISO } from '../utils/leave'

const REASON_MAX = 500

function emptyForm(name) {
  return { employeeName: name, leaveType: '', fromDate: '', toDate: '', reason: '' }
}

function validate(form) {
  const errors = {}
  if (!form.employeeName.trim()) errors.employeeName = 'Employee name is required.'
  if (!LEAVE_TYPES.includes(form.leaveType)) errors.leaveType = 'Select a leave type.'
  if (!form.fromDate) errors.fromDate = 'Start date is required.'
  else if (Number.isNaN(new Date(form.fromDate).getTime())) errors.fromDate = 'Enter a valid date.'
  if (!form.toDate) errors.toDate = 'End date is required.'
  else if (Number.isNaN(new Date(form.toDate).getTime())) errors.toDate = 'Enter a valid date.'
  else if (form.fromDate && form.toDate < form.fromDate) errors.toDate = 'End date cannot be earlier than start date.'
  if (!form.reason.trim()) errors.reason = 'Please provide a reason.'
  else if (form.reason.trim().length < 5) errors.reason = 'Reason should be at least 5 characters.'
  return errors
}

const inputBase =
  'w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-ink outline-none transition focus:ring-2 focus:ring-brand-100'

function Field({ id, label, error, children, hint }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold text-ink">
        {label} <span className="text-red-600" aria-hidden="true">*</span>
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-xs font-medium text-red-600">
          {error}
        </p>
      ) : (
        hint && <p className="text-xs text-muted">{hint}</p>
      )}
    </div>
  )
}

export default function ApplyLeave({ profile, onSubmitted, onNavigate }) {
  const [form, setForm] = useState(() => emptyForm(profile.name))
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState(null)

  const days = calculateDays(form.fromDate, form.toDate)

  const update = (key) => (e) => {
    const next = { ...form, [key]: e.target.value }
    setForm(next)
    if (touched) setErrors(validate(next))
  }

  const cls = (key) =>
    `${inputBase} ${errors[key] ? 'border-red-300 focus:border-red-500' : 'border-line focus:border-brand-500'}`

  const aria = (key) => ({
    'aria-invalid': Boolean(errors[key]),
    'aria-describedby': errors[key] ? `${key}-error` : undefined,
    required: true,
  })

  const submit = async (e) => {
    e.preventDefault()
    setTouched(true)
    const v = validate(form)
    setErrors(v)
    if (Object.keys(v).length) {
      setResult({ type: 'error', title: 'Please fix the highlighted fields.' })
      return
    }
    setSubmitting(true)
    setResult(null)
    try {
      await createLeave({
        employeeName: form.employeeName.trim(),
        leaveType: form.leaveType,
        fromDate: form.fromDate,
        toDate: form.toDate,
        reason: form.reason.trim(),
        days,
      })
      setResult({
        type: 'success',
        title: 'Leave request submitted',
        message: `Your ${form.leaveType.toLowerCase()} leave for ${days} ${days === 1 ? 'day' : 'days'} is now pending approval.`,
      })
      setForm(emptyForm(profile.name))
      setErrors({})
      setTouched(false)
      onSubmitted()
    } catch (err) {
      setResult({ type: 'error', title: 'Submission failed', message: err.message })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Apply for Leave"
        title="New Leave Request"
        description="Submit your request for approval. Your manager will be able to review it from the admin console."
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Card title="Leave Details" description="All fields are required." className="xl:col-span-2">
          <form onSubmit={submit} noValidate className="flex flex-col gap-5 p-5">
            {result && <Alert {...result} onClose={() => setResult(null)} />}

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <Field id="employeeName" label="Employee Name" error={errors.employeeName}>
                <input id="employeeName" type="text" autoComplete="name" value={form.employeeName} onChange={update('employeeName')} className={cls('employeeName')} {...aria('employeeName')} />
              </Field>
              <Field id="leaveType" label="Leave Type" error={errors.leaveType}>
                <select id="leaveType" value={form.leaveType} onChange={update('leaveType')} className={cls('leaveType')} {...aria('leaveType')}>
                  <option value="" disabled>
                    Select leave type
                  </option>
                  {LEAVE_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t} Leave
                    </option>
                  ))}
                </select>
              </Field>
              <Field id="fromDate" label="From Date" error={errors.fromDate}>
                <input id="fromDate" type="date" min={todayISO()} value={form.fromDate} onChange={update('fromDate')} className={cls('fromDate')} {...aria('fromDate')} />
              </Field>
              <Field id="toDate" label="To Date" error={errors.toDate}>
                <input id="toDate" type="date" min={form.fromDate || todayISO()} value={form.toDate} onChange={update('toDate')} className={cls('toDate')} {...aria('toDate')} />
              </Field>
            </div>

            <Field id="reason" label="Reason" error={errors.reason} hint={`${form.reason.length}/${REASON_MAX} characters`}>
              <textarea id="reason" rows={4} maxLength={REASON_MAX} value={form.reason} onChange={update('reason')} placeholder="Briefly describe the reason for your leave" className={`${cls('reason')} resize-y leading-relaxed`} {...aria('reason')} />
            </Field>

            <div className="flex flex-col-reverse gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-end">
              <button
                type="button"
                onClick={() => onNavigate('dashboard')}
                className="rounded-lg border border-line bg-white px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-canvas"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-600 disabled:opacity-70"
              >
                {submitting ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Send className="size-4" aria-hidden="true" />}
                {submitting ? 'Submitting…' : 'Submit Request'}
              </button>
            </div>
          </form>
        </Card>

        <aside className="flex flex-col gap-4 self-start rounded-2xl bg-navy-900 p-6 text-white shadow-card" aria-live="polite">
          <span className="flex size-12 items-center justify-center rounded-xl bg-brand-500">
            <CalendarRange className="size-6" aria-hidden="true" />
          </span>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-navy-300">Leave duration</p>
            <p className="mt-1 text-4xl font-bold tracking-tight">
              {days} <span className="text-lg font-semibold text-navy-300">{days === 1 ? 'day' : 'days'}</span>
            </p>
          </div>
          <p className="text-sm leading-relaxed text-navy-300">
            {days
              ? `Calculated inclusively from start to end date for ${form.leaveType ? `${form.leaveType.toLowerCase()} leave` : 'your request'}.`
              : 'Select a start and end date to calculate the number of leave days.'}
          </p>
        </aside>
      </div>
    </>
  )
}
