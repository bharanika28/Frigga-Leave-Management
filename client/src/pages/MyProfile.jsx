import { useMemo, useState } from 'react'
import { Briefcase, Building2, IdCard, Info, Mail, Pencil, UserRound, UsersRound } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import Card from '../components/Card'
import LeaveBalances from '../components/LeaveBalances'
import StatusBreakdown from '../components/charts/StatusBreakdown'
import { summarize } from '../utils/leave'

export default function MyProfile({ profile, myLeaves, onRename }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(profile.name)
  const stats = useMemo(() => summarize(myLeaves), [myLeaves])

  const initials = profile.name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('')

  const save = (e) => {
    e.preventDefault()
    const name = draft.trim()
    if (!name) return
    onRename(name)
    setEditing(false)
  }

  const fields = [
    { icon: UserRound, label: 'Full name', value: profile.name },
    { icon: IdCard, label: 'Employee ID', value: profile.id, demo: true },
    { icon: Briefcase, label: 'Designation', value: profile.title, demo: true },
    { icon: Building2, label: 'Department', value: profile.department, demo: true },
    { icon: Mail, label: 'Work email', value: profile.email, demo: true },
    { icon: UsersRound, label: 'Reporting manager', value: profile.manager, demo: true },
  ]

  return (
    <>
      <PageHeader
        eyebrow="Account"
        title="My Profile"
        description="Your employee details and a summary of your leave history."
        actions={
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 ring-1 ring-inset ring-amber-200">
            <Info className="size-3.5" aria-hidden="true" />
            Demo profile data
          </span>
        }
      />

      <section className="animate-rise overflow-hidden rounded-2xl border border-line bg-white shadow-card">
        <div className="h-24 bg-navy-900 sm:h-28" aria-hidden="true" />
        <div className="flex flex-col gap-4 px-6 pb-6 sm:flex-row sm:items-end">
          <span className="-mt-10 flex size-20 shrink-0 items-center justify-center rounded-2xl bg-brand-500 text-2xl font-bold text-white ring-4 ring-white sm:-mt-12 sm:size-24">
            {initials}
          </span>
          <div className="min-w-0 flex-1">
            {editing ? (
              <form onSubmit={save} className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <label htmlFor="my-profile-name" className="sr-only">
                  Employee name
                </label>
                <input
                  id="my-profile-name"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  autoFocus
                  className="w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100 sm:max-w-xs"
                />
                <div className="flex gap-2">
                  <button type="submit" className="rounded-lg bg-brand-500 px-3 py-2 text-sm font-semibold text-white hover:bg-brand-600">
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDraft(profile.name)
                      setEditing(false)
                    }}
                    className="rounded-lg px-3 py-2 text-sm font-semibold text-muted hover:text-ink"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <>
                <h2 className="truncate text-xl font-bold text-ink">{profile.name}</h2>
                <p className="text-sm text-muted">
                  {profile.title} · {profile.department}
                </p>
              </>
            )}
          </div>
          {!editing && (
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="inline-flex items-center gap-2 self-start rounded-lg border border-line px-3 py-2 text-sm font-semibold text-ink transition hover:bg-canvas sm:self-auto"
            >
              <Pencil className="size-4" aria-hidden="true" />
              Change demo name
            </button>
          )}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Card
          className="xl:col-span-2"
          title="Employee Details"
          description="Fields marked Demo are sample values, not from your HR system."
        >
          <dl className="grid grid-cols-1 gap-3 p-5 sm:grid-cols-2">
            {fields.map(({ icon: Icon, label, value, demo }) => (
              <div key={label} className="flex items-center gap-3 rounded-xl border border-line px-4 py-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <dt className="flex items-center gap-2 text-xs font-medium text-muted">
                    {label}
                    {demo && (
                      <span className="rounded-full bg-canvas px-1.5 py-px text-[10px] font-semibold uppercase tracking-wide text-muted">
                        Demo
                      </span>
                    )}
                  </dt>
                  <dd className="truncate text-sm font-semibold text-ink">{value}</dd>
                </div>
              </div>
            ))}
          </dl>
          <p className="border-t border-line px-5 py-3 text-xs leading-relaxed text-muted">
            Your leave records are matched by full name. Changing the demo name shows records for a different employee.
          </p>
        </Card>
        <Card title="Application History" description={`${stats.total} applications on record`}>
          <div className="p-5">
            <StatusBreakdown leaves={myLeaves} />
          </div>
        </Card>
      </div>

      <LeaveBalances leaves={myLeaves} />
    </>
  )
}
