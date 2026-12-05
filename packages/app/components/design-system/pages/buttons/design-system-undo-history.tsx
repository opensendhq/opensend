import {
  DESIGN_SYSTEM_ACTIONS_DRAFT,
  DESIGN_SYSTEM_ACTIONS_RECIPIENTS,
} from '@/constants/design-system-actions'
import type { DesignSystemActionsDraft } from '@/types/interfaces/design-system-actions'
import { At, Plus } from '@phosphor-icons/react'
import { Button } from '@repo/ui/components/button'
import { FilterChip } from '@repo/ui/components/filter-chip'
import { UndoRedoButtons } from '@repo/ui/components/undo-redo-buttons'
import { useUndoHistory } from '@repo/ui/hooks/use-undo-history'
import { useUndoShortcuts } from '@repo/ui/hooks/use-undo-shortcuts'
import { useRef } from 'react'

export function DesignSystemUndoHistory() {
  const scope = useRef<HTMLDivElement>(null)
  const history = useUndoHistory<DesignSystemActionsDraft>(() => DESIGN_SYSTEM_ACTIONS_DRAFT)
  const { recipients } = history.present
  const next = DESIGN_SYSTEM_ACTIONS_RECIPIENTS.find((address) => !recipients.includes(address))

  useUndoShortcuts({
    scope,
    canUndo: history.canUndo,
    canRedo: history.canRedo,
    onUndo: history.undo,
    onRedo: history.redo,
  })

  return (
    <div ref={scope} className="bg-background rounded-lg border">
      <div className="flex items-center justify-between gap-3 border-b py-1 pl-4 pr-1">
        <p className="text-sm font-medium">Recipients</p>
        <UndoRedoButtons
          canUndo={history.canUndo}
          canRedo={history.canRedo}
          undoStep={history.canUndo ? history.present.change : null}
          redoStep={history.next ? history.next.change : null}
          onUndo={history.undo}
          onRedo={history.redo}
        />
      </div>
      <div className="flex flex-wrap items-center gap-2 p-4">
        {recipients.map((address) => (
          <FilterChip
            key={address}
            icon={At}
            label="To"
            value={address}
            removeLabel={`Remove ${address}`}
            onRemove={() =>
              history.set({
                recipients: recipients.filter((entry) => entry !== address),
                change: `Remove ${address}`,
              })
            }
          />
        ))}
        {recipients.length === 0 ? (
          <span className="text-muted-foreground text-sm">Nobody yet.</span>
        ) : null}
        <Button
          variant="outline"
          disabled={!next}
          onClick={() => {
            if (next) history.set({ recipients: [...recipients, next], change: `Add ${next}` })
          }}
        >
          <Plus />
          Add a recipient
        </Button>
      </div>
    </div>
  )
}
