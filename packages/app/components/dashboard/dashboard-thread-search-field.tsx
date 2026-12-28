import { DASHBOARD_THREAD_TERMS } from '@/constants/dashboard-thread-copy'
import { searchWithTerm, termSpotIn, threadTermOf } from '@/lib/dashboard-thread-search'
import type { DashboardThreadSearchFieldProps } from '@/types/interfaces/dashboard-threads'
import { SlidersHorizontal } from '@phosphor-icons/react'
import { DASHBOARD_THREAD_QUERY_MAX } from '@repo/api/constants/dashboard-inboxes'
import type { DashboardThreadQueryKey } from '@repo/api/types/types/dashboard-inboxes'
import { m } from '@repo/messages/paraglide/messages'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@repo/ui/components/dropdown-menu'
import { Hint } from '@repo/ui/components/hint'
import { SearchField } from '@repo/ui/components/search-field'
import { SEARCH_BUTTON_CLASS, SEARCH_TOOLBAR_CLASS } from '@repo/ui/constants/ui'
import { useRef, useState } from 'react'

export function DashboardThreadSearchField({ value, onChange }: DashboardThreadSearchFieldProps) {
  const field = useRef<HTMLInputElement>(null)
  const picked = useRef<DashboardThreadQueryKey | null>(null)
  const [now, setNow] = useState(() => Date.now())
  const terms = DASHBOARD_THREAD_TERMS.map(({ key, icon, label }) => ({
    key,
    icon,
    label: label(),
    term: threadTermOf(key, now),
  }))

  return (
    <SearchField
      ref={field}
      value={value}
      onChange={onChange}
      maxLength={DASHBOARD_THREAD_QUERY_MAX}
      aria-label={m['dashboard.threads.search']()}
      placeholder={m['dashboard.threads.searchPlaceholder']()}
      className={SEARCH_TOOLBAR_CLASS}
      trailing={
        <DropdownMenu onOpenChange={(open) => open && setNow(Date.now())}>
          <Hint label={m['dashboard.threads.searchBy']()}>
            <DropdownMenuTrigger
              aria-label={m['dashboard.threads.searchBy']()}
              data-demo="search-terms"
              className={SEARCH_BUTTON_CLASS}
            >
              <SlidersHorizontal className="size-3.5" />
            </DropdownMenuTrigger>
          </Hint>
          <DropdownMenuContent
            align="end"
            className="w-72"
            onCloseAutoFocus={(event) => {
              const input = field.current
              if (!picked.current || !input) return
              event.preventDefault()
              input.focus()
              input.setSelectionRange(...termSpotIn(input.value, picked.current))
              picked.current = null
            }}
          >
            {terms.map(({ key, icon: Icon, label, term }) => (
              <DropdownMenuItem
                key={key}
                onSelect={() => {
                  picked.current = key
                  onChange(searchWithTerm(value, term))
                }}
              >
                <Icon />
                {label}
                <span className="text-muted-foreground ml-auto pl-4 font-mono text-xs">{term}</span>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      }
    />
  )
}
