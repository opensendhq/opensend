import { Group, Panel, Separator, useDefaultLayout } from 'react-resizable-panels'
import { DotsSixVertical } from '@phosphor-icons/react'
import { useId } from 'react'

import { notePanelDrag, uiPrefsPanelStorage } from '#ui/lib/ui-prefs'
import { panelSize } from '#ui/lib/panel-size'
import type {
  ResizableHandleProps,
  ResizablePanelGroupProps,
  ResizablePanelProps,
} from '#ui/types/types/ui'
import { PANEL_RESIZE_GRIP_CLASS, RESIZABLE_UNSAVED_STORAGE } from '#ui/constants/ui'
import { cn } from '#ui/lib/utils'

const ResizablePanelGroup = ({
  className,
  style,
  autoSaveId,
  panelIds,
  storage = uiPrefsPanelStorage,
  onLayoutChanged,
  ...props
}: ResizablePanelGroupProps) => {
  const generatedId = useId()
  const saved = useDefaultLayout({
    id: autoSaveId ?? generatedId,
    panelIds,
    storage: autoSaveId ? storage : RESIZABLE_UNSAVED_STORAGE,
    onlySaveAfterUserInteractions: true,
  })

  return (
    <Group
      defaultLayout={saved.defaultLayout}
      onLayoutChanged={(layout, meta) => {
        if (meta.isUserInteraction) notePanelDrag()
        saved.onLayoutChanged(layout, meta)
        onLayoutChanged?.(layout, meta)
      }}
      className={cn('min-w-0', className)}
      style={{ overflow: 'visible', ...style }}
      {...props}
    />
  )
}

const ResizablePanel = ({ defaultSize, minSize, maxSize, ...props }: ResizablePanelProps) => (
  <Panel
    defaultSize={panelSize(defaultSize)}
    minSize={panelSize(minSize)}
    maxSize={panelSize(maxSize)}
    {...props}
  />
)

const ResizableHandle = ({ className, ...props }: ResizableHandleProps) => (
  <Separator
    className={cn(
      'group/resize relative flex w-0.5 shrink-0 items-center justify-center bg-transparent outline-none',
      'mx-[3px] aria-[orientation=horizontal]:mx-0 aria-[orientation=horizontal]:my-[3px]',
      "before:absolute before:-inset-x-[5px] before:inset-y-0 before:content-['']",
      'after:absolute after:inset-y-0 after:left-1/2 after:w-px after:-translate-x-1/2',
      'after:rounded-full after:bg-transparent after:transition-all',
      'hover:after:bg-border/80 hover:after:w-[3px]',
      'data-[separator=active]:after:bg-primary/40 data-[separator=active]:after:w-[3px]',
      'focus-visible:after:bg-primary/40 focus-visible:after:w-[3px]',
      'aria-[orientation=horizontal]:h-0.5 aria-[orientation=horizontal]:w-full',
      'aria-[orientation=horizontal]:before:-inset-y-[5px] aria-[orientation=horizontal]:before:inset-x-0',
      'aria-[orientation=horizontal]:after:inset-x-0 aria-[orientation=horizontal]:after:left-0',
      'aria-[orientation=horizontal]:after:h-px aria-[orientation=horizontal]:after:w-full',
      'aria-[orientation=horizontal]:after:-translate-y-1/2 aria-[orientation=horizontal]:after:translate-x-0',
      'aria-[orientation=horizontal]:hover:after:h-[3px]',
      className,
    )}
    {...props}
  >
    <span aria-hidden className={PANEL_RESIZE_GRIP_CLASS}>
      <DotsSixVertical weight="bold" className="size-3" />
    </span>
  </Separator>
)

export { ResizablePanelGroup, ResizablePanel, ResizableHandle }
