import { DashboardCreateFieldRow } from '@/components/dashboard/dashboard-create-field'
import { DocsSceneDomainsPage } from '@/components/docs/docs-scene-domains-page'
import { DocsWalkthroughMark } from '@/components/docs/docs-walkthrough-mark'
import { SiteWindow } from '@/components/site/site-window'
import {
  DASHBOARD_DOMAIN_ADD_DESCRIPTION,
  DASHBOARD_DOMAIN_ADD_TITLE,
} from '@/constants/dashboard-domain-copy'
import { DASHBOARD_CREATE_CANCEL, DASHBOARD_DOMAIN_FIELDS } from '@/constants/dashboard-lists'
import {
  DOCS_SCENE_DIALOG_CLASS,
  DOCS_SCENE_FIELD_VALUES,
  DOCS_SCENE_LABELS,
  DOCS_SCENE_MARKS,
  DOCS_SCENE_SCRIM_CLASS,
  DOCS_SCENE_WINDOW_CLASS,
  DOCS_SCENES,
} from '@/constants/docs-scenes'
import type { DocsSceneDomainAddProps } from '@/types/types/docs'
import { Button } from '@repo/ui/components/button'
import {
  Dialog,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@repo/ui/components/dialog'
import { DialogFrame } from '@repo/ui/components/dialog/dialog-frame'
import { DialogDefaultActionScope } from '@repo/ui/components/dialog-default-action'
import { useId } from 'react'

export function DocsSceneDomainAdd({ mark, step }: DocsSceneDomainAddProps) {
  const formId = useId()

  return (
    <SiteWindow
      label={DOCS_SCENE_LABELS[DOCS_SCENES.DOMAIN_ADD]()}
      className={DOCS_SCENE_WINDOW_CLASS}
    >
      <DocsSceneDomainsPage mark={mark} step={step} />
      <div className={DOCS_SCENE_SCRIM_CLASS}>
        <Dialog open modal={false}>
          <DialogDefaultActionScope.Provider value>
            <div className={DOCS_SCENE_DIALOG_CLASS}>
              <DialogFrame
                frameTitle={DASHBOARD_DOMAIN_ADD_TITLE}
                hideClose={false}
                panel=""
                depth={0}
                actionSlot={null}
                setActionSlot={() => undefined}
                frameActions={
                  <>
                    <Button type="button" variant="ghost">
                      {DASHBOARD_CREATE_CANCEL}
                    </Button>
                    <DocsWalkthroughMark id={DOCS_SCENE_MARKS.CREATE_SUBMIT} mark={mark} step={step}>
                      <Button type="button" defaultAction>
                        {DASHBOARD_DOMAIN_ADD_TITLE}
                      </Button>
                    </DocsWalkthroughMark>
                  </>
                }
              >
                <DialogHeader>
                  <DialogTitle>{DASHBOARD_DOMAIN_ADD_TITLE}</DialogTitle>
                  <DialogDescription>{DASHBOARD_DOMAIN_ADD_DESCRIPTION}</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4">
                  {DASHBOARD_DOMAIN_FIELDS.map((field) => (
                    <DashboardCreateFieldRow
                      key={field.id}
                      field={field}
                      inputId={`${formId}-${field.id}`}
                      value={DOCS_SCENE_FIELD_VALUES[field.id] ?? field.options?.[0]?.value ?? ''}
                      files={[]}
                      onChange={() => undefined}
                      onFiles={() => undefined}
                    />
                  ))}
                </div>
              </DialogFrame>
            </div>
          </DialogDefaultActionScope.Provider>
        </Dialog>
      </div>
    </SiteWindow>
  )
}
