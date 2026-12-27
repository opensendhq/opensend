import {
  DASHBOARD_EDITOR_DESIGN_HINT,
  DASHBOARD_EDITOR_DESIGN_OPEN,
  DASHBOARD_EDITOR_DESIGN_PREVIEW,
  DASHBOARD_EDITOR_DESIGN_SAVING,
  DASHBOARD_EDITOR_PREVIEW_LABEL,
} from '@/constants/dashboard-automation-editor-copy'
import {
  DASHBOARD_AUTOMATION_DESIGN_DIALOG,
  DASHBOARD_AUTOMATION_DESIGN_LOAD,
} from '@/constants/dashboard-automation-late'
import { DashboardAutomationFieldFrame } from '@/components/dashboard/dashboard-automation-field-frame'
import type { DashboardAutomationDesignProps } from '@/types/interfaces/dashboard-automation-editor'
import { DASHBOARD_EDITOR_PREVIEW_CLASS } from '@/constants/dashboard-automation-editor'
import { editorTextOf } from '@/lib/dashboard-automation-editor-values'
import { EmailBodyFrame } from '@repo/ui/components/email-body-frame'
import { useRetained } from '@repo/ui/hooks/use-retained'
import { Suspense, useEffect, useState } from 'react'
import { Button } from '@repo/ui/components/button'
import { PaintBrush } from '@phosphor-icons/react'
import { quietly } from '@repo/ui/lib/lazy-chunk'

export function DashboardAutomationDesign({
  design,
  values,
  onPatch,
}: DashboardAutomationDesignProps) {
  const [designing, setDesigning] = useState(false)
  const opened = useRetained(designing || null) !== null
  const html = editorTextOf(values.html)

  useEffect(() => quietly(DASHBOARD_AUTOMATION_DESIGN_LOAD), [])

  return (
    <>
      <DashboardAutomationFieldFrame
        label={DASHBOARD_EDITOR_PREVIEW_LABEL()}
        hint={DASHBOARD_EDITOR_DESIGN_HINT()}
      >
        <div className="grid gap-2">
          {html.trim() ? (
            <EmailBodyFrame
              html={html}
              title={DASHBOARD_EDITOR_DESIGN_PREVIEW()}
              className={DASHBOARD_EDITOR_PREVIEW_CLASS}
            />
          ) : (
            <p className="text-muted-foreground text-xs">{DASHBOARD_EDITOR_DESIGN_SAVING()}</p>
          )}
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="justify-self-start"
            onClick={() => setDesigning(true)}
          >
            <PaintBrush />
            {DASHBOARD_EDITOR_DESIGN_OPEN()}
          </Button>
        </div>
      </DashboardAutomationFieldFrame>
      {opened ? (
        <Suspense fallback={null}>
          <DASHBOARD_AUTOMATION_DESIGN_DIALOG
            open={designing}
            onOpenChange={setDesigning}
            design={design}
            values={values}
            onPatch={onPatch}
          />
        </Suspense>
      ) : null}
    </>
  )
}
