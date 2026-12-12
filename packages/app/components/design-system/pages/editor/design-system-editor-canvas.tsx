import { DashboardDesignCanvas } from '@/components/dashboard/dashboard-design-canvas'
import { DesignSystemExample } from '@/components/design-system/design-system-example'
import { DASHBOARD_DESIGN_KIND_DETAILS } from '@/constants/dashboard-design-panels'
import {
  DESIGN_SYSTEM_EDITOR_CANVAS_BAR_CLASS,
  DESIGN_SYSTEM_EDITOR_CANVAS_BODY,
  DESIGN_SYSTEM_EDITOR_CANVAS_CHIPS,
  DESIGN_SYSTEM_EDITOR_CANVAS_CLASS,
  DESIGN_SYSTEM_EDITOR_CANVAS_DRAG,
  DESIGN_SYSTEM_EDITOR_CANVAS_HTML,
  DESIGN_SYSTEM_EDITOR_CANVAS_NOTE,
  DESIGN_SYSTEM_EDITOR_CANVAS_NOTHING,
  DESIGN_SYSTEM_EDITOR_CANVAS_PAGE,
  DESIGN_SYSTEM_EDITOR_CANVAS_PHONE,
  DESIGN_SYSTEM_EDITOR_CANVAS_USES,
  DESIGN_SYSTEM_EDITOR_CANVAS_WIDTH_ITEMS,
  DESIGN_SYSTEM_EDITOR_CANVAS_WIDTHS,
} from '@/constants/design-system-editor-canvas'
import { designBlockOfId } from '@/lib/dashboard-design'
import { designDragEnd, designDragNew } from '@/lib/dashboard-design-drag'
import {
  designSystemEditorCanvasBlock,
  designSystemEditorCanvasHtml,
} from '@/lib/design-system-editor-canvas'
import type { DesignSystemEditorCanvasWidth } from '@/types/types/design-system-editor-canvas'
import type { DashboardDesignBlock } from '@repo/api/types/interfaces/dashboard-design'
import { Button } from '@repo/ui/components/button'
import { SegmentedToggle } from '@repo/ui/components/segmented-toggle'
import { useState } from 'react'

export function DesignSystemEditorCanvas() {
  const [body, setBody] = useState<DashboardDesignBlock[]>(DESIGN_SYSTEM_EDITOR_CANVAS_BODY)
  const [html, setHtml] = useState<string>(DESIGN_SYSTEM_EDITOR_CANVAS_HTML)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [width, setWidth] = useState<DesignSystemEditorCanvasWidth>(
    DESIGN_SYSTEM_EDITOR_CANVAS_WIDTHS.DESKTOP,
  )
  const selected = designBlockOfId(body, selectedId)

  const change = (next: DashboardDesignBlock[]) => {
    setBody(next)
    setHtml(designSystemEditorCanvasHtml(next, DESIGN_SYSTEM_EDITOR_CANVAS_PAGE))
  }

  return (
    <DesignSystemExample
      title="Canvas"
      uses={DESIGN_SYSTEM_EDITOR_CANVAS_USES}
      note={DESIGN_SYSTEM_EDITOR_CANVAS_NOTE}
      bodyClassName="block p-0"
    >
      <div className={DESIGN_SYSTEM_EDITOR_CANVAS_BAR_CLASS}>
        <span className="text-muted-foreground text-xs">{DESIGN_SYSTEM_EDITOR_CANVAS_DRAG}</span>
        {DESIGN_SYSTEM_EDITOR_CANVAS_CHIPS.map((chip) => (
          <Button
            key={chip.id}
            type="button"
            variant="outline"
            size="tiny"
            draggable
            data-demo={`chip-${chip.id}`}
            className="cursor-grab active:cursor-grabbing"
            onDragStart={(event) =>
              designDragNew(event.dataTransfer, designSystemEditorCanvasBlock(chip))
            }
            onDragEnd={designDragEnd}
          >
            <chip.icon aria-hidden />
            {chip.label}
          </Button>
        ))}
        <span data-demo="canvas-selected" className="text-muted-foreground ml-auto text-xs">
          {selected ? DASHBOARD_DESIGN_KIND_DETAILS[selected.kind].label() : DESIGN_SYSTEM_EDITOR_CANVAS_NOTHING}
        </span>
        <SegmentedToggle
          items={DESIGN_SYSTEM_EDITOR_CANVAS_WIDTH_ITEMS}
          value={width}
          onValueChange={setWidth}
          aria-label="Width of the email"
        />
      </div>
      <DashboardDesignCanvas
        html={html}
        body={body}
        selectedId={selectedId}
        onSelect={setSelectedId}
        onChange={change}
        width={
          width === DESIGN_SYSTEM_EDITOR_CANVAS_WIDTHS.PHONE
            ? DESIGN_SYSTEM_EDITOR_CANVAS_PHONE
            : undefined
        }
        className={DESIGN_SYSTEM_EDITOR_CANVAS_CLASS}
      />
    </DesignSystemExample>
  )
}
