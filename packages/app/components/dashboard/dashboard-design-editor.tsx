import { DashboardDesignCanvas } from '@/components/dashboard/dashboard-design-canvas'
import { DashboardDesignInspector } from '@/components/dashboard/dashboard-design-inspector'
import { DashboardDesignRail } from '@/components/dashboard/dashboard-design-rail'
import { DashboardStudioField } from '@/components/dashboard/dashboard-studio-field'
import {
  DASHBOARD_EDITOR_BAR_CLASS,
  DASHBOARD_EDITOR_TABS_LIST_CLASS,
  DASHBOARD_EDITOR_PANEL_CLASS,
  DASHBOARD_EDITOR_SCROLL_AREA_CLASS,
  DASHBOARD_EDITOR_SCROLL_PANEL_CLASS,
  DASHBOARD_EDITOR_TABS_CLASS,
} from '@/constants/dashboard-automation-editor'
import {
  DASHBOARD_DESIGN_FLOW_CLASS,
  DASHBOARD_DESIGN_INSPECTOR_CLASS,
  DASHBOARD_DESIGN_LAYOUT_CLASS,
  DASHBOARD_DESIGN_NARROW,
  DASHBOARD_DESIGN_NARROW_CLASS,
  DASHBOARD_DESIGN_NOTE_CLASS,
  DASHBOARD_DESIGN_PHONE_WIDTH,
  DASHBOARD_DESIGN_PREVIEW_CLASS,
  DASHBOARD_DESIGN_RAIL_CLASS,
  DASHBOARD_DESIGN_RENDER_FAILED,
  DASHBOARD_DESIGN_SETTINGS_BODY_CLASS,
  DASHBOARD_DESIGN_SETTINGS_CLASS,
  DASHBOARD_DESIGN_STAGE_CANVAS_CLASS,
  DASHBOARD_DESIGN_STAGE_CLASS,
  DASHBOARD_DESIGN_SUBJECT_CLASS,
  DASHBOARD_DESIGN_TABS,
} from '@/constants/dashboard-design-studio'
import {
  DASHBOARD_DESIGN_HIDDEN_NOTES,
  DASHBOARD_DESIGN_SCHEME_ITEMS,
  DASHBOARD_DESIGN_SCHEME_LABEL,
} from '@/constants/dashboard-design-devices'
import {
  DASHBOARD_STUDIO_DEVICE_ITEMS,
  DASHBOARD_STUDIO_DEVICE_LABEL,
  DASHBOARD_STUDIO_SUBJECT_LABEL,
} from '@/constants/dashboard-studio'
import { useDashboardDesignRender } from '@/hooks/use-dashboard-design-render'
import { DashboardDesignCodeContext } from '@/lib/dashboard-design-code'
import { designHiddenOn } from '@/lib/dashboard-design-devices'
import { DashboardDesignImageHostingContext } from '@/lib/dashboard-design-image'
import { DashboardDesignVariablesHeadingContext } from '@/lib/dashboard-design-inspector'
import type { DashboardDesignEditorProps } from '@/types/interfaces/dashboard-design'
import type { DashboardDesignTab } from '@/types/types/dashboard-design'
import { DASHBOARD_TEXT_MAX } from '@repo/api/constants/dashboard'
import { FieldDraftReset } from '@repo/ui/components/field-draft-reset'
import { ScrollFade } from '@repo/ui/components/scroll-fade'
import { PageTabs, TabsContent } from '@repo/ui/components/page-tabs'
import { SegmentedToggle } from '@repo/ui/components/segmented-toggle'
import { EMAIL_FRAME_SCHEMES, EMAIL_PREVIEW_DEVICES } from '@repo/ui/constants/mail'
import { SEGMENTED_TABS_SIZES } from '@repo/ui/constants/ui'
import type { EmailFrameScheme, EmailPreviewDevice } from '@repo/ui/types/types/mail'
import { useMemo, useState } from 'react'

export function DashboardDesignEditor({
  tabs,
  tabsLabel,
  design,
  editor,
  subject,
  subjectPlaceholder,
  onSubject,
  variables,
  variablesHeading,
  preview,
  settings,
  onSubmit,
}: DashboardDesignEditorProps) {
  const designSchemeItems = useMemo(() => DASHBOARD_DESIGN_SCHEME_ITEMS(), [])
  const studioDeviceItems = useMemo(() => DASHBOARD_STUDIO_DEVICE_ITEMS(), [])
  const [tab, setTab] = useState<DashboardDesignTab>(DASHBOARD_DESIGN_TABS.DESIGN)
  const [device, setDevice] = useState<EmailPreviewDevice>(EMAIL_PREVIEW_DEVICES.DESKTOP)
  const [scheme, setScheme] = useState<EmailFrameScheme>(EMAIL_FRAME_SCHEMES.LIGHT)
  const designing = tab === DASHBOARD_DESIGN_TABS.DESIGN
  const render = useDashboardDesignRender(designing ? design : null)
  const css = design.css ?? ''
  const frame = useMemo(() => ({ css, html: render.html }), [css, render.html])
  const ground = [
    scheme === EMAIL_FRAME_SCHEMES.DARK ? design.dark?.backgroundColor : undefined,
    design.style?.backgroundColor,
    design.style?.background,
  ].find((value) => typeof value === 'string')
  const hidden = designHiddenOn(design.body, editor.selectedId, device)

  return (
    <FieldDraftReset.Provider value={editor.revision}>
      <PageTabs
        items={tabs}
        value={tab}
        onValueChange={(next) => {
          if (next !== DASHBOARD_DESIGN_TABS.DESIGN) onSubmit()
          setTab(next)
        }}
        aria-label={tabsLabel}
        className={DASHBOARD_EDITOR_TABS_CLASS}
        barClassName={DASHBOARD_EDITOR_BAR_CLASS}
        listClassName={DASHBOARD_EDITOR_TABS_LIST_CLASS}
        trailing={
          designing ? (
            <div className="flex items-center gap-1.5">
              <SegmentedToggle
                iconOnly
                items={designSchemeItems}
                size={SEGMENTED_TABS_SIZES.COMPACT}
                value={scheme}
                onValueChange={setScheme}
                aria-label={DASHBOARD_DESIGN_SCHEME_LABEL()}
              />
              <SegmentedToggle
                iconOnly
                items={studioDeviceItems}
                size={SEGMENTED_TABS_SIZES.COMPACT}
                value={device}
                onValueChange={setDevice}
                aria-label={DASHBOARD_STUDIO_DEVICE_LABEL()}
              />
            </div>
          ) : null
        }
      >
        <TabsContent value={DASHBOARD_DESIGN_TABS.DESIGN} className={DASHBOARD_EDITOR_PANEL_CLASS}>
          <div className={DASHBOARD_DESIGN_FLOW_CLASS}>
            <p className={DASHBOARD_DESIGN_NARROW_CLASS}>{DASHBOARD_DESIGN_NARROW()}</p>
            <div className={DASHBOARD_DESIGN_LAYOUT_CLASS}>
              <DashboardDesignRail
                className={DASHBOARD_DESIGN_RAIL_CLASS}
                body={design.body}
                selectedId={editor.selectedId}
                onSelect={editor.select}
                onChange={editor.setBody}
              />
              <div className={DASHBOARD_DESIGN_STAGE_CLASS}>
                <form
                  className={DASHBOARD_DESIGN_SUBJECT_CLASS}
                  onSubmit={(event) => {
                    event.preventDefault()
                    onSubmit()
                  }}
                >
                  <DashboardStudioField
                    label={DASHBOARD_STUDIO_SUBJECT_LABEL()}
                    value={subject}
                    placeholder={subjectPlaceholder}
                    maxLength={DASHBOARD_TEXT_MAX}
                    onValueChange={onSubject}
                  />
                  <button type="submit" hidden />
                </form>
                <DashboardDesignCanvas
                  className={DASHBOARD_DESIGN_STAGE_CANVAS_CLASS}
                  html={render.html}
                  drawn={render.body ?? undefined}
                  body={design.body}
                  selectedId={editor.selectedId}
                  onSelect={editor.select}
                  onChange={editor.setBody}
                  stale={render.stale}
                  revision={editor.revision}
                  ground={ground}
                  scheme={scheme}
                  width={
                    device === EMAIL_PREVIEW_DEVICES.PHONE
                      ? DASHBOARD_DESIGN_PHONE_WIDTH
                      : undefined
                  }
                />
                {hidden ? (
                  <p role="status" className={DASHBOARD_DESIGN_NOTE_CLASS}>
                    {DASHBOARD_DESIGN_HIDDEN_NOTES[hidden]?.()}
                  </p>
                ) : null}
                {render.failed ? (
                  <p role="status" className={DASHBOARD_DESIGN_NOTE_CLASS}>
                    {render.reason ?? DASHBOARD_DESIGN_RENDER_FAILED()}
                  </p>
                ) : null}
              </div>
              <DashboardDesignVariablesHeadingContext value={variablesHeading}>
                <DashboardDesignImageHostingContext value>
                  <DashboardDesignCodeContext value={frame}>
                    <DashboardDesignInspector
                      className={DASHBOARD_DESIGN_INSPECTOR_CLASS}
                      body={design.body}
                      selectedId={editor.selectedId}
                      onChange={editor.setBody}
                      onPatch={editor.patch}
                      onSelect={editor.select}
                      page={design.style}
                      onPage={editor.setPage}
                      preview={design.preview ?? ''}
                      onPreview={editor.setPreview}
                      variables={variables}
                      fonts={design.fonts}
                      onFonts={editor.setFonts}
                      dark={design.dark}
                      onDark={editor.setDark}
                      css={css}
                      onCss={editor.setCss}
                    />
                  </DashboardDesignCodeContext>
                </DashboardDesignImageHostingContext>
              </DashboardDesignVariablesHeadingContext>
            </div>
          </div>
        </TabsContent>
        <TabsContent
          value={DASHBOARD_DESIGN_TABS.PREVIEW}
          className={DASHBOARD_DESIGN_PREVIEW_CLASS}
        >
          {preview}
        </TabsContent>
        <TabsContent
          value={DASHBOARD_DESIGN_TABS.SETTINGS}
          className={DASHBOARD_EDITOR_SCROLL_PANEL_CLASS}
        >
          <ScrollFade className={DASHBOARD_EDITOR_SCROLL_AREA_CLASS}>
            <div className={DASHBOARD_DESIGN_SETTINGS_BODY_CLASS}>
              <form
                className={DASHBOARD_DESIGN_SETTINGS_CLASS}
                onSubmit={(event) => {
                  event.preventDefault()
                  onSubmit()
                }}
              >
                {settings}
                <button type="submit" hidden />
              </form>
            </div>
          </ScrollFade>
        </TabsContent>
      </PageTabs>
    </FieldDraftReset.Provider>
  )
}
