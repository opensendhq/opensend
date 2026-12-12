import { DashboardAutomationFieldFrame } from '@/components/dashboard/dashboard-automation-field-frame'
import { DASHBOARD_EDITOR_HALF } from '@/constants/dashboard-automation-editor'
import {
  DASHBOARD_EDITOR_SHARE_ADD,
  DASHBOARD_EDITOR_SHARE_EVEN,
  DASHBOARD_EDITOR_SHARE_FEW,
  DASHBOARD_EDITOR_SHARE_FULL,
  DASHBOARD_EDITOR_SHARE_NAME,
  DASHBOARD_EDITOR_SHARE_PERCENT,
  DASHBOARD_EDITOR_SHARE_REMOVE,
  editorShareName,
  editorSharesTotal,
} from '@/constants/dashboard-automation-editor-copy'
import { editorNumber } from '@/lib/dashboard-automation-editor'
import {
  editorNumberText,
  editorSharesAdded,
  editorSharesEvened,
  editorSharesOf,
  editorSharesOfSplit,
} from '@/lib/dashboard-automation-editor-values'
import type { DashboardAutomationSharesProps } from '@/types/interfaces/dashboard-automation-editor'
import type { DashboardApiAutomationShare } from '@/types/types/dashboard-api'
import { Equals, Plus, Trash } from '@phosphor-icons/react'
import { DASHBOARD_NAME_MAX } from '@repo/api/constants/dashboard'
import {
  DASHBOARD_AUTOMATION_PERCENT_MAX,
  DASHBOARD_AUTOMATION_SHARES_MAX,
  DASHBOARD_AUTOMATION_SHARES_MIN,
  DASHBOARD_PERCENT,
} from '@repo/api/constants/dashboard-automations'
import { Button } from '@repo/ui/components/button'
import { Hint } from '@repo/ui/components/hint'
import { Input } from '@repo/ui/components/input'
import { SubmitButton } from '@repo/ui/components/submit-button'
import { cn } from '@repo/ui/lib/utils'
import { useId, useState } from 'react'

export function DashboardAutomationShares({
  label,
  hint,
  values,
  onPatch,
}: DashboardAutomationSharesProps) {
  const id = useId()
  const held = editorSharesOf(values.shares)
  const shares = held ?? editorSharesOfSplit(values)
  const total = shares.reduce((sum, share) => sum + share.percent, 0)
  const full = shares.length >= DASHBOARD_AUTOMATION_SHARES_MAX
  const few = shares.length <= DASHBOARD_AUTOMATION_SHARES_MIN
  const [keys, setKeys] = useState<number[]>(() => shares.map((_, position) => position))
  if (keys.length !== shares.length) setKeys(shares.map((_, position) => position))
  const saved = (next: DashboardApiAutomationShare[]) =>
    onPatch({ shares: next, percent: undefined, yes: undefined, no: undefined })
  const changed = (index: number, change: Partial<DashboardApiAutomationShare>) => {
    if (!held && change.percent !== undefined && index === 0) {
      onPatch({ percent: change.percent })
      return
    }
    saved(shares.map((share, position) => (position === index ? { ...share, ...change } : share)))
  }
  const removed = (index: number) => {
    if (few) return
    setKeys(keys.filter((_, position) => position !== index))
    saved(shares.filter((_, position) => position !== index))
  }
  const added = () => {
    setKeys([...keys, Math.max(-1, ...keys) + 1])
    saved(editorSharesAdded(shares))
  }

  return (
    <DashboardAutomationFieldFrame label={label} hint={hint} htmlFor={`${id}-0`}>
      <div className="grid gap-2">
        {shares.map((share, index) => (
          <div key={keys[index]} className="flex items-center gap-2">
            <Input
              size="sm"
              value={share.name}
              maxLength={DASHBOARD_NAME_MAX}
              placeholder={editorShareName(index + 1)}
              aria-label={DASHBOARD_EDITOR_SHARE_NAME()}
              autoComplete="off"
              readOnly={!held}
              className="min-w-0 flex-1"
              onChange={(event) => changed(index, { name: event.target.value })}
            />
            <Input
              id={`${id}-${index}`}
              size="sm"
              type="number"
              inputMode="numeric"
              min={1}
              max={DASHBOARD_AUTOMATION_PERCENT_MAX}
              value={editorNumberText(share.percent)}
              aria-label={DASHBOARD_EDITOR_SHARE_PERCENT()}
              readOnly={!held && index > 0}
              className="w-20"
              onChange={(event) =>
                changed(index, {
                  percent:
                    editorNumber(event.target.value, 1, DASHBOARD_AUTOMATION_PERCENT_MAX) ??
                    DASHBOARD_EDITOR_HALF,
                })
              }
            />
            <Hint label={few ? DASHBOARD_EDITOR_SHARE_FEW() : DASHBOARD_EDITOR_SHARE_REMOVE()}>
              <Button
                type="button"
                variant="ghost"
                size="iconCompact"
                aria-label={DASHBOARD_EDITOR_SHARE_REMOVE()}
                aria-disabled={few || undefined}
                className="aria-disabled:opacity-50"
                onClick={() => removed(index)}
              >
                <Trash />
              </Button>
            </Hint>
          </div>
        ))}
        <p
          className={cn(
            'text-xs',
            total === DASHBOARD_PERCENT ? 'text-muted-foreground' : 'text-destructive',
          )}
        >
          {editorSharesTotal(total, DASHBOARD_PERCENT)}
        </p>
        <div className="flex flex-wrap gap-2">
          <SubmitButton
            type="button"
            variant="outline"
            size="sm"
            blockedReason={full ? DASHBOARD_EDITOR_SHARE_FULL() : null}
            onClick={added}
          >
            <Plus />
            {DASHBOARD_EDITOR_SHARE_ADD()}
          </SubmitButton>
          {held ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => saved(editorSharesEvened(shares))}
            >
              <Equals />
              {DASHBOARD_EDITOR_SHARE_EVEN()}
            </Button>
          ) : null}
        </div>
      </div>
    </DashboardAutomationFieldFrame>
  )
}
