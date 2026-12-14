import { useState } from 'react'
import { Briefcase, Building2, IdCard, Pencil } from 'lucide-react'

export default function ProfileCard({ profile, onRename }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(profile.name)

  const save = (e) => {
    e.preventDefault()
    const name = draft.trim()
    if (!name) return
    onRename(name)
    setEditing(false)
  }

  const initials = profile.name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('')

  return (
    <section className="animate-rise flex flex-col gap-5 rounded-2xl bg-navy-900 p-6 text-white shadow-card">
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-navy-300">Employee profile</p>
        <span className="rounded-full bg-navy-800 px-2.5 py-1 text-[11px] font-semibold text-navy-300">Demo</span>
      </div>
      <div className="flex items-center gap-4">
        <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-brand-500 text-lg font-bold">
          {initials}
        </span>
        {editing ? (
          <form onSubmit={save} className="flex flex-1 flex-col gap-2">
            <label htmlFor="profile-name" className="sr-only">
              Employee name
            </label>
            <input
              id="profile-name"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              autoFocus
              className="w-full rounded-lg border border-navy-700 bg-navy-950 px-3 py-2 text-sm text-white outline-none focus:border-brand-500"
            />
            <div className="flex gap-2">
              <button type="submit" className="rounded-lg bg-brand-500 px-3 py-1.5 text-xs font-semibold hover:bg-brand-600">
                Save
              </button>
              <button
                type="button"
                onClick={() => {
                  setDraft(profile.name)
                  setEditing(false)
                }}
                className="rounded-lg px-3 py-1.5 text-xs font-semibold text-navy-300 hover:text-white"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div className="min-w-0 flex-1">
            <p className="truncate text-lg font-bold">{profile.name}</p>
            <p className="text-sm text-navy-300">{profile.title}</p>
          </div>
        )}
        {!editing && (
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="rounded-lg p-2 text-navy-300 transition hover:bg-navy-800 hover:text-white"
            aria-label="Change demo employee name"
          >
            <Pencil className="size-4" aria-hidden="true" />
          </button>
        )}
      </div>
      <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-3 xl:grid-cols-1">
        {[
          { icon: IdCard, label: 'Employee ID', value: profile.id },
          { icon: Building2, label: 'Department', value: profile.department },
          { icon: Briefcase, label: 'Manager', value: profile.manager },
        ].map(({ icon: Icon, label, value }) => (
          <div key={label} className="flex items-center gap-3 rounded-xl bg-navy-800 px-3 py-2.5">
            <Icon className="size-4 text-navy-300" aria-hidden="true" />
            <dt className="text-navy-300">{label}</dt>
            <dd className="ml-auto font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="text-xs leading-relaxed text-navy-300">
        Your applications are matched by this name. Edit it to view records for a different employee.
      </p>
    </section>
  )
}
