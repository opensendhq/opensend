import { DashboardDesignCanvas } from '@/components/dashboard/dashboard-design-canvas'
import { DashboardDesignInspector } from '@/components/dashboard/dashboard-design-inspector'
import { DashboardDesignRail } from '@/components/dashboard/dashboard-design-rail'
import { DASHBOARD_DESIGN_PHONE_WIDTH } from '@/constants/dashboard-design-studio'
import { DASHBOARD_PREVIEW_DEVICES } from '@/constants/dashboard-preview'
import {
  HOMEPAGE_EDITOR_BODY,
  HOMEPAGE_EDITOR_GRID_CLASS,
  HOMEPAGE_EDITOR_INSPECTOR_CLASS,
  HOMEPAGE_EDITOR_PAGE,
  HOMEPAGE_EDITOR_PREVIEW,
  HOMEPAGE_EDITOR_RAIL_CLASS,
  HOMEPAGE_EDITOR_SELECTED,
  HOMEPAGE_EDITOR_VARIABLES,
} from '@/constants/homepage-product'
import { HOMEPAGE_SEND_TEMPLATE_ALIAS } from '@/constants/homepage-send'
import { designPathOfId, designUpdateAt, designVariables } from '@/lib/dashboard-design'
import { designSystemEditorCanvasHtml } from '@/lib/design-system-editor-canvas'
import type { DashboardDesignChange } from '@/types/types/dashboard-design'
import { Layout } from '@phosphor-icons/react'
import type { DashboardDesignBlock } from '@repo/api/types/interfaces/dashboard-design'
import type { DashboardDesignStyle } from '@repo/api/types/types/dashboard-design'
import { m } from '@repo/messages/paraglide/messages'
import { Badge } from '@repo/ui/components/badge'
import { SegmentedToggle } from '@repo/ui/components/segmented-toggle'
import { EMAIL_PREVIEW_DEVICES } from '@repo/ui/constants/mail'
import { TIMELINE_TONES } from '@repo/ui/constants/shell'
import { SEGMENTED_TABS_SIZES } from '@repo/ui/constants/ui'
import type { EmailPreviewDevice } from '@repo/ui/types/types/mail'
import { useMemo, useState } from 'react'

export function HomepageEditor() {
  const previewDevices = useMemo(() => DASHBOARD_PREVIEW_DEVICES(), [])
  const [body, setBody] = useState<DashboardDesignBlock[]>(HOMEPAGE_EDITOR_BODY)
  const [page, setPage] = useState<DashboardDesignStyle | undefined>(HOMEPAGE_EDITOR_PAGE)
  const [selectedId, setSelectedId] = useState<string | null>(HOMEPAGE_EDITOR_SELECTED)
  const [preview, setPreview] = useState(HOMEPAGE_EDITOR_PREVIEW)
  const [dark, setDark] = useState<DashboardDesignStyle | undefined>(undefined)
  const [css, setCss] = useState('')
  const [device, setDevice] = useState<EmailPreviewDevice>(EMAIL_PREVIEW_DEVICES.DESKTOP)
  const html = useMemo(() => designSystemEditorCanvasHtml(body, page ?? {}), [body, page])
  const variables = [
    ...new Set([...HOMEPAGE_EDITOR_VARIABLES, ...designVariables({ body, preview, style: page })]),
  ]

  const patch = (id: string, change: DashboardDesignChange) =>
    setBody((current) => {
      const path = designPathOfId(current, id)
      return path ? designUpdateAt(current, path, change) : current
    })

  return (
    <div
      role="group"
      aria-label={m['homepage.showcase.editorWindow']()}
      className="bg-card shadow-overlay min-w-0 overflow-hidden rounded-xl border"
    >
      <div className="flex min-h-12 flex-wrap items-center gap-x-2.5 gap-y-2 border-b px-4 py-2">
        <Layout aria-hidden className="text-muted-foreground size-4 shrink-0" />
        <p className="text-foreground min-w-0 truncate font-mono text-[13px] font-medium">
          {HOMEPAGE_SEND_TEMPLATE_ALIAS}
        </p>
        <Badge variant={TIMELINE_TONES.SUCCESS}>{m['homepage.templates.published']()}</Badge>
        <SegmentedToggle
          iconOnly
          items={previewDevices}
          size={SEGMENTED_TABS_SIZES.COMPACT}
          value={device}
          onValueChange={setDevice}
          aria-label={m['homepage.showcase.editorDevice']()}
          className="ml-auto"
        />
      </div>
      <div className={HOMEPAGE_EDITOR_GRID_CLASS}>
        <DashboardDesignRail
          className={HOMEPAGE_EDITOR_RAIL_CLASS}
          body={body}
          selectedId={selectedId}
          onSelect={setSelectedId}
          onChange={setBody}
        />
        <DashboardDesignCanvas
          html={html}
          body={body}
          selectedId={selectedId}
          onSelect={setSelectedId}
          onChange={setBody}
          width={device === EMAIL_PREVIEW_DEVICES.PHONE ? DASHBOARD_DESIGN_PHONE_WIDTH : undefined}
        />
        <DashboardDesignInspector
          className={HOMEPAGE_EDITOR_INSPECTOR_CLASS}
          body={body}
          selectedId={selectedId}
          onChange={setBody}
          onPatch={patch}
          onSelect={setSelectedId}
          page={page}
          onPage={setPage}
          preview={preview}
          onPreview={setPreview}
          variables={variables}
          dark={dark}
          onDark={setDark}
          css={css}
          onCss={setCss}
        />
      </div>
    </div>
  )
}
