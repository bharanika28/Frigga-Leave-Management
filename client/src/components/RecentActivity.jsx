import { useMemo } from 'react'
import { Activity } from 'lucide-react'
import { buildActivity, relativeDate } from '../utils/leave'
import { EVENT_META, describeEvent } from '../utils/activity'

export default function RecentActivity({ leaves, perspective = 'employee', limit = 6, loading, onSelect }) {
  const events = useMemo(() => buildActivity(leaves).slice(0, limit), [leaves, limit])

  if (loading && leaves.length === 0) {
    return (
      <ul className="flex flex-col gap-4 p-5" aria-label="Loading activity">
        {Array.from({ length: 4 }, (_, i) => (
          <li key={i} className="flex items-center gap-3">
            <span className="size-9 animate-pulse rounded-full bg-canvas" />
            <span className="h-4 flex-1 animate-pulse rounded bg-canvas" />
          </li>
        ))}
      </ul>
    )
  }

  if (events.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 px-5 py-10 text-center">
        <Activity className="size-6 text-muted" aria-hidden="true" />
        <p className="text-sm text-muted">No activity yet.</p>
      </div>
    )
  }

  return (
    <ol className="flex flex-col px-3 py-2">
      {events.map((event, i) => {
        const meta = EVENT_META[event.kind]
        const Icon = meta.icon
        const { title, detail } = describeEvent(event, perspective)
        return (
          <li key={event.id} className="relative">
            {i < events.length - 1 && (
              <span className="absolute bottom-0 left-[1.875rem] top-12 w-px bg-line" aria-hidden="true" />
            )}
            <button
              type="button"
              onClick={() => onSelect?.(event.leave)}
              className="flex w-full items-start gap-3 rounded-xl px-2 py-2.5 text-left transition hover:bg-canvas focus-visible:bg-canvas focus-visible:outline-none"
            >
              <span className={`flex size-9 shrink-0 items-center justify-center rounded-full ${meta.tint}`}>
                <Icon className="size-4" aria-hidden="true" />
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-sm font-semibold text-ink text-pretty">{title}</span>
                <span className="truncate text-xs text-muted">{detail}</span>
              </span>
              <span className="shrink-0 pt-0.5 text-xs font-medium text-muted">{relativeDate(event.date)}</span>
            </button>
          </li>
        )
      })}
    </ol>
  )
}
