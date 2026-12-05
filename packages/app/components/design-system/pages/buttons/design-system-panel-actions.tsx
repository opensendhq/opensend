import { DESIGN_SYSTEM_ACTIONS_NOTICES } from '@/constants/design-system-actions'
import { Button } from '@repo/ui/components/button'
import { EscapeCloseButton } from '@repo/ui/components/escape-close-button'
import { useState } from 'react'

export function DesignSystemPanelActions() {
  const [open, setOpen] = useState(true)

  if (!open) {
    return (
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        Open the panel again
      </Button>
    )
  }

  return (
    <div
      role="region"
      aria-label="Notices"
      className="bg-background w-[28rem] rounded-lg border"
      onKeyDown={(event) => {
        if (event.key === 'Escape') setOpen(false)
      }}
    >
      <div className="flex items-center gap-1 border-b py-1.5 pl-4 pr-1.5">
        <p className="min-w-0 flex-1 truncate text-sm font-medium">Notices</p>
        <EscapeCloseButton label="Close the panel" onClick={() => setOpen(false)} />
      </div>
      <ul className="divide-y">
        {DESIGN_SYSTEM_ACTIONS_NOTICES.map((notice) => (
          <li key={notice.id} className="flex items-center gap-3 px-4 py-2.5">
            <span className="min-w-0 flex-1 truncate text-sm">{notice.title}</span>
            <span className="text-muted-foreground shrink-0 text-support leading-5">
              {notice.when}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
