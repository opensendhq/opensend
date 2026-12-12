import { DashboardAutomationDesignDialog } from '@/components/dashboard/dashboard-automation-design-dialog'
import { DashboardAutomationFieldFrame } from '@/components/dashboard/dashboard-automation-field-frame'
import { DashboardAutomationLines } from '@/components/dashboard/dashboard-automation-lines'
import { DashboardAutomationOptionSelect } from '@/components/dashboard/dashboard-automation-option-select'
import {
  DASHBOARD_EDITOR_BUILT_IN_SLOTS,
  DASHBOARD_EDITOR_CODE_CLASS,
  DASHBOARD_EDITOR_CONTENT_ITEMS,
  DASHBOARD_EDITOR_CONTENT_MODES,
  DASHBOARD_EDITOR_NO_TEMPLATES,
  DASHBOARD_EDITOR_PREVIEW_CLASS,
  DASHBOARD_EDITOR_PREVIEW_TITLE,
  DASHBOARD_EDITOR_SOURCES,
  DASHBOARD_EDITOR_TEXT_ROWS,
} from '@/constants/dashboard-automation-editor'
import {
  DASHBOARD_EDITOR_CONTENT_LABEL,
  DASHBOARD_EDITOR_DESIGN_HINT,
  DASHBOARD_EDITOR_DESIGN_OPEN,
  DASHBOARD_EDITOR_DESIGN_PREVIEW,
  DASHBOARD_EDITOR_DESIGN_SAVING,
  DASHBOARD_EDITOR_HTML_EDITOR_LABEL,
  DASHBOARD_EDITOR_HTML_HINT,
  DASHBOARD_EDITOR_HTML_LABEL,
  DASHBOARD_EDITOR_MESSAGE_LABEL,
  DASHBOARD_EDITOR_PREVIEW_EMPTY,
  DASHBOARD_EDITOR_PREVIEW_LABEL,
  DASHBOARD_EDITOR_TEMPLATE_HINT,
  DASHBOARD_EDITOR_TEMPLATE_LABEL,
  DASHBOARD_EDITOR_TEXT_HINT,
  DASHBOARD_EDITOR_TEXT_LABEL,
  DASHBOARD_EDITOR_TEXT_PLACEHOLDER,
  DASHBOARD_EDITOR_VARIABLES_HINT,
  DASHBOARD_EDITOR_VARIABLES_LABEL,
  DASHBOARD_EDITOR_VARIABLES_PLACEHOLDER,
} from '@/constants/dashboard-automation-editor-copy'
import {
  editorDesignOf,
  editorLinesOf,
  editorTextOf,
} from '@/lib/dashboard-automation-editor-values'
import { designFromHtml } from '@/lib/dashboard-design-studio'
import type { DashboardAutomationContentProps } from '@/types/interfaces/dashboard-automation-editor'
import type {
  DashboardEditorContentMode,
  DashboardEditorValues,
} from '@/types/types/dashboard-automation-editor'
import { DASHBOARD_BODY_MAX } from '@repo/api/constants/dashboard'
import { DASHBOARD_VARIABLE_MAX } from '@repo/api/constants/dashboard-emails'
import { PaintBrush } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { CodeEditor } from '@repo/ui/components/code-editor'
import { CodeFigure } from '@repo/ui/components/code-figure'
import { EmailBodyFrame } from '@repo/ui/components/email-body-frame'
import { SegmentedToggle } from '@repo/ui/components/segmented-toggle'
import { Textarea } from '@repo/ui/components/textarea'
import { CODE_LANGUAGES } from '@repo/ui/constants/docs'
import { SEGMENTED_TABS_SIZES } from '@repo/ui/constants/ui'
import { useId, useState } from 'react'

export function DashboardAutomationContent({
  values,
  lists,
  onPatch,
}: DashboardAutomationContentProps) {
  const id = useId()
  const [stash, setStash] = useState<DashboardEditorValues>({})
  const [designing, setDesigning] = useState(false)
  const template = editorTextOf(values.template)
  const html = editorTextOf(values.html)
  const text = editorTextOf(values.text)
  const design = editorDesignOf(values.design)
  const mode = template
    ? DASHBOARD_EDITOR_CONTENT_MODES.TEMPLATE
    : design
      ? DASHBOARD_EDITOR_CONTENT_MODES.DESIGN
      : DASHBOARD_EDITOR_CONTENT_MODES.WRITE
  const chosen = lists.templates.find(
    (entry) => entry.id === template || (entry.alias !== '' && entry.alias === template),
  )
  const none = lists.templates.length === 0 && mode === DASHBOARD_EDITOR_CONTENT_MODES.WRITE

  const kept = (): DashboardEditorValues =>
    mode === DASHBOARD_EDITOR_CONTENT_MODES.TEMPLATE
      ? { ...stash, template, variables: values.variables }
      : mode === DASHBOARD_EDITOR_CONTENT_MODES.DESIGN
        ? { ...stash, design }
        : { ...stash, html: values.html, text: values.text }

  const turn = (next: DashboardEditorContentMode) => {
    if (next === mode) return
    const held = kept()
    if (next === DASHBOARD_EDITOR_CONTENT_MODES.WRITE) {
      setStash(held)
      onPatch({
        template: undefined,
        variables: undefined,
        design: undefined,
        ...(mode === DASHBOARD_EDITOR_CONTENT_MODES.DESIGN
          ? {}
          : { html: stash.html, text: stash.text }),
      })
      return
    }
    if (next === DASHBOARD_EDITOR_CONTENT_MODES.DESIGN) {
      setStash(held)
      onPatch({
        template: undefined,
        variables: undefined,
        design:
          editorDesignOf(stash.design) ??
          designFromHtml(mode === DASHBOARD_EDITOR_CONTENT_MODES.WRITE ? html : ''),
      })
      return
    }
    const picked = editorTextOf(stash.template) || lists.templates[0]?.id
    if (!picked) return
    setStash(held)
    onPatch({
      template: picked,
      variables: stash.variables,
      design: undefined,
      html: undefined,
      text: undefined,
    })
  }

  return (
    <>
      <DashboardAutomationFieldFrame
        label={DASHBOARD_EDITOR_MESSAGE_LABEL()}
        hint={none ? DASHBOARD_EDITOR_NO_TEMPLATES() : undefined}
      >
        <SegmentedToggle
          items={DASHBOARD_EDITOR_CONTENT_ITEMS().map((item) => ({
            ...item,
            disabled: none && item.value === DASHBOARD_EDITOR_CONTENT_MODES.TEMPLATE,
          }))}
          value={mode}
          onValueChange={turn}
          size={SEGMENTED_TABS_SIZES.COMPACT}
          aria-label={DASHBOARD_EDITOR_CONTENT_LABEL()}
        />
      </DashboardAutomationFieldFrame>
      {mode === DASHBOARD_EDITOR_CONTENT_MODES.DESIGN && design ? (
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
          <DashboardAutomationDesignDialog
            open={designing}
            onOpenChange={setDesigning}
            design={design}
            values={values}
            onPatch={onPatch}
          />
        </>
      ) : mode === DASHBOARD_EDITOR_CONTENT_MODES.TEMPLATE ? (
        <>
          <DashboardAutomationFieldFrame
            label={DASHBOARD_EDITOR_TEMPLATE_LABEL()}
            hint={DASHBOARD_EDITOR_TEMPLATE_HINT()}
            htmlFor={`${id}-template`}
          >
            <DashboardAutomationOptionSelect
              id={`${id}-template`}
              label={DASHBOARD_EDITOR_TEMPLATE_LABEL()}
              value={chosen?.id ?? template}
              options={lists.options[DASHBOARD_EDITOR_SOURCES.TEMPLATES]}
              onChange={(next) => {
                if (next) onPatch({ template: next })
              }}
            />
          </DashboardAutomationFieldFrame>
          <DashboardAutomationFieldFrame
            label={DASHBOARD_EDITOR_VARIABLES_LABEL()}
            hint={DASHBOARD_EDITOR_VARIABLES_HINT()}
            htmlFor={`${id}-variables`}
          >
            <DashboardAutomationLines
              key={chosen?.id ?? template}
              id={`${id}-variables`}
              label={DASHBOARD_EDITOR_VARIABLES_LABEL()}
              value={editorLinesOf(values.variables)}
              typed={false}
              seeds={(chosen?.variables ?? []).filter(
                (name) => !DASHBOARD_EDITOR_BUILT_IN_SLOTS.includes(name),
              )}
              limit={DASHBOARD_VARIABLE_MAX}
              placeholder={DASHBOARD_EDITOR_VARIABLES_PLACEHOLDER}
              onChange={(next) =>
                onPatch({ variables: Object.keys(next).length > 0 ? next : undefined })
              }
            />
          </DashboardAutomationFieldFrame>
        </>
      ) : (
        <>
          <DashboardAutomationFieldFrame
            label={DASHBOARD_EDITOR_HTML_LABEL()}
            hint={DASHBOARD_EDITOR_HTML_HINT()}
          >
            <CodeEditor
              value={html}
              onValueChange={(next) =>
                onPatch({ html: next === '' ? undefined : next.slice(0, DASHBOARD_BODY_MAX) })
              }
              language={CODE_LANGUAGES.TEXT}
              label={DASHBOARD_EDITOR_HTML_EDITOR_LABEL()}
              className={DASHBOARD_EDITOR_CODE_CLASS}
            />
          </DashboardAutomationFieldFrame>
          <DashboardAutomationFieldFrame label={DASHBOARD_EDITOR_PREVIEW_LABEL()}>
            {html.trim() ? (
              <EmailBodyFrame
                html={html}
                title={DASHBOARD_EDITOR_PREVIEW_TITLE()}
                className={DASHBOARD_EDITOR_PREVIEW_CLASS}
              />
            ) : (
              <CodeFigure
                code={text.trim() ? text : DASHBOARD_EDITOR_PREVIEW_EMPTY()}
                plain
                caption={m['dashboard.automationContent.textPlain']()}
              />
            )}
          </DashboardAutomationFieldFrame>
          <DashboardAutomationFieldFrame
            label={DASHBOARD_EDITOR_TEXT_LABEL()}
            hint={DASHBOARD_EDITOR_TEXT_HINT()}
            htmlFor={`${id}-text`}
          >
            <Textarea
              id={`${id}-text`}
              value={text}
              rows={DASHBOARD_EDITOR_TEXT_ROWS}
              placeholder={DASHBOARD_EDITOR_TEXT_PLACEHOLDER()}
              onChange={(event) =>
                onPatch({
                  text:
                    event.target.value === ''
                      ? undefined
                      : event.target.value.slice(0, DASHBOARD_BODY_MAX),
                })
              }
            />
          </DashboardAutomationFieldFrame>
        </>
      )}
    </>
  )
}
