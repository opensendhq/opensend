import { DashboardAutomationFieldFrame } from '@/components/dashboard/dashboard-automation-field-frame'
import {
  DASHBOARD_EDITOR_CHOICE_ADD,
  DASHBOARD_EDITOR_CHOICE_FULL,
  DASHBOARD_EDITOR_CHOICE_LABEL,
  DASHBOARD_EDITOR_CHOICE_PLACEHOLDER,
  DASHBOARD_EDITOR_CHOICE_REMOVE,
  editorChoiceName,
} from '@/constants/dashboard-automation-editor-copy'
import type { DashboardAutomationChoicesProps } from '@/types/interfaces/dashboard-automation-editor'
import { Plus, Trash } from '@phosphor-icons/react'
import {
  DASHBOARD_AI_CHOICE_MAX,
  DASHBOARD_AUTOMATION_CHOICES_MAX,
} from '@repo/api/constants/dashboard-automations'
import { Button } from '@repo/ui/components/button'
import { Hint } from '@repo/ui/components/hint'
import { Input } from '@repo/ui/components/input'
import { SubmitButton } from '@repo/ui/components/submit-button'
import { useState } from 'react'

export function DashboardAutomationChoices({
  label,
  hint,
  choices,
  onChange,
}: DashboardAutomationChoicesProps) {
  const [keys, setKeys] = useState<number[]>(() => choices.map((_, position) => position))
  if (keys.length !== choices.length) setKeys(choices.map((_, position) => position))
  const full = choices.length >= DASHBOARD_AUTOMATION_CHOICES_MAX
  const changed = (next: string[]) => onChange(next)
  const added = () => {
    setKeys([...keys, Math.max(-1, ...keys) + 1])
    changed([...choices, ''])
  }
  const removed = (index: number) => {
    setKeys(keys.filter((_, position) => position !== index))
    changed(choices.filter((_, position) => position !== index))
  }

  return (
    <DashboardAutomationFieldFrame label={label} hint={hint}>
      <div className="grid gap-2">
        {choices.map((choice, index) => (
          <div key={keys[index]} className="flex items-center gap-2">
            <Input
              size="sm"
              value={choice}
              maxLength={DASHBOARD_AI_CHOICE_MAX}
              placeholder={index === 0 ? DASHBOARD_EDITOR_CHOICE_PLACEHOLDER() : editorChoiceName(index + 1)}
              aria-label={DASHBOARD_EDITOR_CHOICE_LABEL()}
              autoComplete="off"
              className="min-w-0 flex-1"
              onChange={(event) =>
                changed(
                  choices.map((held, position) => (position === index ? event.target.value : held)),
                )
              }
            />
            <Hint label={DASHBOARD_EDITOR_CHOICE_REMOVE()}>
              <Button
                type="button"
                variant="ghost"
                size="iconCompact"
                aria-label={DASHBOARD_EDITOR_CHOICE_REMOVE()}
                onClick={() => removed(index)}
              >
                <Trash />
              </Button>
            </Hint>
          </div>
        ))}
        <SubmitButton
          type="button"
          variant="outline"
          size="sm"
          className="justify-self-start"
          blockedReason={full ? DASHBOARD_EDITOR_CHOICE_FULL() : null}
          onClick={added}
        >
          <Plus />
          {DASHBOARD_EDITOR_CHOICE_ADD()}
        </SubmitButton>
      </div>
    </DashboardAutomationFieldFrame>
  )
}
