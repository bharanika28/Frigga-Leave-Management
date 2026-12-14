import { useEffect, useId, useRef, useState } from 'react'
import { Bell, CheckCheck } from 'lucide-react'
import LeaveDetailDialog from './LeaveDetailDialog'
import { relativeDate } from '../utils/leave'
import { EVENT_META, describeEvent } from '../utils/activity'

export default function NotificationBell({ notifications, readIds, perspective, onRead, onReadAll, tone = 'light' }) {
  const [open, setOpen] = useState(false)
  const [selected, setSelected] = useState(null)
  const rootRef = useRef(null)
  const panelId = useId()
  const unread = notifications.filter((n) => !readIds.has(n.id)).length

  useEffect(() => {
    if (!open) return
    const onPointer = (e) => {
      if (!rootRef.current?.contains(e.target)) setOpen(false)
    }
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const select = (n) => {
    onRead(n.id)
    setOpen(false)
    setSelected(n.leave)
  }

  const buttonTone =
    tone === 'dark'
      ? 'text-white hover:bg-navy-800'
      : 'border border-line bg-white text-ink shadow-sm hover:border-brand-100 hover:bg-brand-50'

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={unread ? `Notifications, ${unread} unread` : 'Notifications'}
        className={`relative flex size-10 items-center justify-center rounded-xl transition ${buttonTone}`}
      >
        <Bell className={`size-5 ${unread ? 'origin-top animate-[ring_1.2s_ease-in-out_1]' : ''}`} aria-hidden="true" />
        {unread > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white ring-2 ring-white">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div
          id={panelId}
          role="dialog"
          aria-label="Notifications"
          className="animate-pop absolute right-0 top-12 z-50 flex w-[min(22rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-2xl"
        >
          <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
            <div>
              <p className="text-sm font-bold text-ink">Notifications</p>
              <p className="text-xs text-muted">In-app demo updates from leave records</p>
            </div>
            <button
              type="button"
              onClick={onReadAll}
              disabled={unread === 0}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-brand-600 transition hover:bg-brand-50 disabled:text-muted disabled:hover:bg-transparent"
            >
              <CheckCheck className="size-3.5" aria-hidden="true" />
              Mark all read
            </button>
          </div>
          {notifications.length === 0 ? (
            <p className="px-4 py-10 text-center text-sm text-muted">You&apos;re all caught up.</p>
          ) : (
            <ul className="max-h-96 overflow-y-auto py-1">
              {notifications.map((n) => {
                const meta = EVENT_META[n.kind]
                const Icon = meta.icon
                const { title, detail } = describeEvent(n, perspective)
                const isUnread = !readIds.has(n.id)
                return (
                  <li key={n.id}>
                    <button
                      type="button"
                      onClick={() => select(n)}
                      className={`flex w-full items-start gap-3 px-4 py-3 text-left transition hover:bg-canvas ${
                        isUnread ? 'bg-brand-50/50' : ''
                      }`}
                    >
                      <span className={`flex size-8 shrink-0 items-center justify-center rounded-full ${meta.tint}`}>
                        <Icon className="size-4" aria-hidden="true" />
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <span className={`text-sm text-ink text-pretty ${isUnread ? 'font-semibold' : 'font-medium'}`}>
                          {title}
                        </span>
                        <span className="truncate text-xs text-muted">{detail}</span>
                        <span className="text-[11px] font-medium text-muted">{relativeDate(n.date)}</span>
                      </span>
                      {isUnread && (
                        <span className="mt-1.5 size-2 shrink-0 rounded-full bg-brand-500">
                          <span className="sr-only">Unread</span>
                        </span>
                      )}
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      )}

      <LeaveDetailDialog leave={selected} onClose={() => setSelected(null)} />
    </div>
  )
}
