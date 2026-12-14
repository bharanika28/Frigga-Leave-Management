import { useState } from 'react'
import { Menu } from 'lucide-react'
import Sidebar, { Logo } from './Sidebar'
import NotificationBell from './NotificationBell'

export default function AppShell({ role, items, active, onNavigate, onSwitchRole, notifications, children }) {
  const [open, setOpen] = useState(false)
  const current = items.find((i) => i.id === active)

  const navigate = (id) => {
    onNavigate(id)
    setOpen(false)
  }

  return (
    <div className="min-h-screen bg-canvas">
      <Sidebar
        role={role}
        items={items}
        active={active}
        onNavigate={navigate}
        onSwitchRole={() => {
          onSwitchRole()
          setOpen(false)
        }}
        open={open}
        onClose={() => setOpen(false)}
      />
      <header className="sticky top-0 z-20 flex items-center justify-between bg-navy-900 px-4 py-3 lg:hidden">
        <Logo admin={role === 'admin'} />
        <div className="flex items-center gap-1">
          {notifications && <NotificationBell {...notifications} tone="dark" />}
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="rounded-lg p-2 text-white hover:bg-navy-800"
            aria-label="Open navigation"
          >
            <Menu className="size-6" aria-hidden="true" />
          </button>
        </div>
      </header>
      <main className="lg:pl-72">
        <div className="sticky top-0 z-20 hidden border-b border-line bg-canvas/85 backdrop-blur lg:block">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-10">
            <p className="text-sm font-medium text-muted">
              {role === 'admin' ? 'Admin Console' : 'Workspace'}
              {current && (
                <>
                  <span className="mx-2 text-line" aria-hidden="true">
                    /
                  </span>
                  <span className="font-semibold text-ink">{current.label}</span>
                </>
              )}
            </p>
            {notifications && <NotificationBell {...notifications} />}
          </div>
        </div>
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">{children}</div>
      </main>
    </div>
  )
}
