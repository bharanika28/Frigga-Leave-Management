import { ArrowLeftRight, X } from 'lucide-react'

export function Logo({ admin }) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex size-10 items-center justify-center rounded-xl bg-brand-500 text-lg font-extrabold text-white shadow-lg shadow-brand-500/30">
        F
      </span>
      <div className="leading-tight">
        <p className="text-lg font-extrabold tracking-[0.18em] text-white">FRIGGA</p>
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-navy-300">
          {admin ? 'Admin Console' : 'Leave Manager'}
        </p>
      </div>
    </div>
  )
}

export default function Sidebar({ role, items, active, onNavigate, onSwitchRole, open, onClose }) {
  const isAdmin = role === 'admin'

  return (
    <>
      <div
        className={`fixed inset-0 z-30 bg-navy-950/50 transition-opacity lg:hidden ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col bg-navy-900 px-5 py-6 transition-transform duration-300 lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-label="Main navigation"
      >
        <div className="flex items-center justify-between">
          <Logo admin={isAdmin} />
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-navy-300 hover:bg-navy-800 hover:text-white lg:hidden"
            aria-label="Close navigation"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        <nav className="mt-10 flex flex-1 flex-col gap-1">
          <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-navy-300/70">
            {isAdmin ? 'Administration' : 'Workspace'}
          </p>
          {items.map(({ id, label, icon: Icon }) => {
            const current = active === id
            return (
              <button
                key={id}
                type="button"
                onClick={() => onNavigate(id)}
                aria-current={current ? 'page' : undefined}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition ${
                  current
                    ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/20'
                    : 'text-navy-300 hover:bg-navy-800 hover:text-white'
                }`}
              >
                <Icon className="size-5" aria-hidden="true" />
                {label}
              </button>
            )
          })}
        </nav>

        <div className="flex flex-col gap-3 rounded-2xl bg-navy-800 p-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-navy-300/70">Demo role</p>
            <p className="text-sm font-semibold text-white">{isAdmin ? 'HR Administrator' : 'Employee'}</p>
          </div>
          <button
            type="button"
            onClick={onSwitchRole}
            className="flex items-center justify-center gap-2 rounded-xl border border-navy-700 bg-navy-900 px-3 py-2.5 text-sm font-semibold text-white transition hover:border-brand-500 hover:bg-navy-950"
          >
            <ArrowLeftRight className="size-4" aria-hidden="true" />
            Switch to {isAdmin ? 'Employee' : 'Admin'}
          </button>
          <p className="text-[11px] leading-relaxed text-navy-300/80">
            Demo switch only — not secure authentication.
          </p>
        </div>
      </aside>
    </>
  )
}
