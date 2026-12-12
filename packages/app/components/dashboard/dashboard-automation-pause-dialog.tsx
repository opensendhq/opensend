import {
  DASHBOARD_EDITOR_PAUSE,
  DASHBOARD_EDITOR_PAUSE_CHOICES,
  DASHBOARD_EDITOR_PAUSE_CHOICE_CLASS,
  DASHBOARD_EDITOR_PAUSE_DESCRIPTION,
  DASHBOARD_EDITOR_PAUSE_LABEL,
  DASHBOARD_EDITOR_PAUSE_TITLE,
} from '@/constants/dashboard-automation-editor'
import { DASHBOARD_EDITOR_CANCEL } from '@/constants/dashboard-automation-editor-copy'
import type { DashboardAutomationPauseDialogProps } from '@/types/interfaces/dashboard-automation-editor'
import { DASHBOARD_PAUSE_MODES } from '@repo/api/constants/dashboard-automations'
import type { DashboardPauseMode } from '@repo/api/types/types/dashboard-automations'
import { Button } from '@repo/ui/components/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@repo/ui/components/dialog'
import { RadioGroup, RadioGroupItem } from '@repo/ui/components/radio-group'
import { useResetOnOpen } from '@repo/ui/hooks/use-reset-on-open'
import { useState } from 'react'

export function DashboardAutomationPauseDialog({
  open,
  onOpenChange,
  busy,
  onPause,
}: DashboardAutomationPauseDialogProps) {
  const [mode, setMode] = useState<DashboardPauseMode>(DASHBOARD_PAUSE_MODES.HOLD)

  useResetOnOpen(open, () => setMode(DASHBOARD_PAUSE_MODES.HOLD))

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        frameTitle={DASHBOARD_EDITOR_PAUSE_TITLE()}
        onFormSubmit={() => {
          if (!busy) onPause(mode)
        }}
        frameActions={
          <>
            <DialogClose asChild>
              <Button type="button" variant="ghost">
                {DASHBOARD_EDITOR_CANCEL()}
              </Button>
            </DialogClose>
            <Button type="submit" defaultAction disabled={busy}>
              {DASHBOARD_EDITOR_PAUSE()}
            </Button>
          </>
        }
      >
        <DialogHeader>
          <DialogTitle>{DASHBOARD_EDITOR_PAUSE_TITLE()}</DialogTitle>
          <DialogDescription>{DASHBOARD_EDITOR_PAUSE_DESCRIPTION()}</DialogDescription>
        </DialogHeader>
        <RadioGroup
          value={mode}
          aria-label={DASHBOARD_EDITOR_PAUSE_LABEL()}
          onValueChange={(next) => {
            const picked = DASHBOARD_EDITOR_PAUSE_CHOICES.find((choice) => choice.value === next)
            if (picked) setMode(picked.value)
          }}
        >
          {DASHBOARD_EDITOR_PAUSE_CHOICES.map((choice) => (
            <label key={choice.value} className={DASHBOARD_EDITOR_PAUSE_CHOICE_CLASS}>
              <RadioGroupItem value={choice.value} className="mt-0.5" />
              <span className="min-w-0">
                <span className="block text-support font-medium">{choice.label()}</span>
                <span className="text-muted-foreground block text-xs">{choice.description()}</span>
              </span>
            </label>
          ))}
        </RadioGroup>
      </DialogContent>
    </Dialog>
  )
}
