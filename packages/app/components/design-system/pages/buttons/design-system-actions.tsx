import { DesignSystemExample } from '@/components/design-system/design-system-example'
import { DesignSystemPanelActions } from '@/components/design-system/pages/buttons/design-system-panel-actions'
import { DesignSystemSubmitForm } from '@/components/design-system/pages/buttons/design-system-submit-form'
import { DESIGN_SYSTEM_APP_PATHS } from '@/constants/design-system-app-paths'
import { MoreLink } from '@repo/ui/components/more-link'
import { SubmitButton } from '@repo/ui/components/submit-button'
import { UndoRedoButtons } from '@repo/ui/components/undo-redo-buttons'
import { MORE_LINK_TONES } from '@repo/ui/constants/ui'

export function DesignSystemActions() {

  return (
    <>
      <DesignSystemExample
        title="Submit button" uses={['submit-button']}
        note="<SubmitButton blockedReason hint isLoading onBlocked>"
        bodyClassName="grid items-start gap-8 md:grid-cols-2"
      >
        <div>
          <DesignSystemSubmitForm />
        </div>
        <div className="flex flex-wrap items-start gap-x-6 gap-y-4">
          <span className="flex flex-col items-start gap-2">
            <SubmitButton type="button" hint="Saves the draft and keeps the editor open.">
              Save draft
            </SubmitButton>
            <span className="text-muted-foreground font-mono text-xs">hint</span>
          </span>
          <span className="flex flex-col items-start gap-2">
            <SubmitButton type="button" blockedReason="Add a subject before you save.">
              Save draft
            </SubmitButton>
            <span className="text-muted-foreground font-mono text-xs">blockedReason</span>
          </span>
          <span className="flex flex-col items-start gap-2">
            <SubmitButton type="button" isLoading>
              Saving
            </SubmitButton>
            <span className="text-muted-foreground font-mono text-xs">isLoading</span>
          </span>
          <span className="flex flex-col items-start gap-2">
            <SubmitButton type="button" disabled>
              Save draft
            </SubmitButton>
            <span className="text-muted-foreground font-mono text-xs">disabled</span>
          </span>
        </div>
      </DesignSystemExample>
      <DesignSystemExample
        title="Undo and redo" uses={['undo-redo-buttons']}
        note="<UndoRedoButtons canUndo canRedo undoStep redoStep> · mod+z · mod+shift+z"
        bodyClassName="block"
      >
        <UndoRedoButtons
          canUndo
          canRedo={false}
          undoStep="Remove ada@example.com"
          redoStep={null}
          onUndo={() => undefined}
          onRedo={() => undefined}
        />
      </DesignSystemExample>
      <DesignSystemExample
        title="Panel actions" uses={['escape-close-button']}
        note="<EscapeCloseButton label>"
      >
        <DesignSystemPanelActions />
      </DesignSystemExample>
      
      
      <DesignSystemExample
        title="Text links" uses={['more-link']}
        note="<MoreLink to tone> default · paper"
        bodyClassName="gap-x-8 gap-y-4"
      >
        <MoreLink to={DESIGN_SYSTEM_APP_PATHS.HOME}>See every page of the design system</MoreLink>
        <span className="rounded-lg bg-[#EFEADD] px-4 py-2.5">
          <MoreLink to={DESIGN_SYSTEM_APP_PATHS.HOME} tone={MORE_LINK_TONES.PAPER}>
            Start at the overview
          </MoreLink>
        </span>
      </DesignSystemExample>
      
      
    </>
  )
}
