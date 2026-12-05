import {
  DESIGN_SYSTEM_PICKERS_SENDER,
  DESIGN_SYSTEM_PICKERS_SENDER_SECTIONS,
  designSystemPickersSenderBlocked,
  designSystemPickersSenderHaystacks,
  designSystemPickersSenderKey,
} from '@/constants/design-system-pickers'
import { Check } from '@phosphor-icons/react'
import { SearchList } from '@repo/ui/components/search-list'
import { useState } from 'react'

export function DesignSystemSenderList() {
  const [sender, setSender] = useState(DESIGN_SYSTEM_PICKERS_SENDER)

  return (
    <>
      <div className="bg-popover text-popover-foreground w-80 rounded-lg border">
        <SearchList
          sections={DESIGN_SYSTEM_PICKERS_SENDER_SECTIONS}
          itemKey={designSystemPickersSenderKey}
          haystacks={designSystemPickersSenderHaystacks}
          isDisabled={designSystemPickersSenderBlocked}
          initialKey={sender}
          placeholder="Search addresses"
          emptyLabel="No address matches"
          autoFocus={false}
          onSelect={(next) => setSender(next.email)}
          renderItem={(entry) => (
            <>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm">
                  {`${entry.name} <${entry.email}>`}
                </span>
                {entry.blocked ? (
                  <span className="text-muted-foreground block text-xs leading-snug">
                    {entry.blocked}
                  </span>
                ) : null}
              </span>
              {entry.email === sender ? <Check aria-hidden className="size-3.5 shrink-0" /> : null}
            </>
          )}
        />
      </div>
      <p className="text-muted-foreground text-sm">
        Sending from <span className="text-foreground font-mono text-xs">{sender}</span>
      </p>
    </>
  )
}
