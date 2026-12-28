import type { DashboardMailToolbarProps } from '@/types/interfaces/dashboard-mail-editor'
import { DashboardMailLink } from '@/components/dashboard/dashboard-mail-link'
import { DashboardMailTool } from '@/components/dashboard/dashboard-mail-tool'
import { MAIL_MARKS } from '@/constants/dashboard-mail-editor'
import { m } from '@repo/messages/paraglide/messages'

export function DashboardMailToolbar({ editor, disabled }: DashboardMailToolbarProps) {
  return (
    <div
      role="toolbar"
      aria-label={m['dashboard.composer.tools.label']()}
      className="-ml-1.5 flex flex-wrap items-center gap-0.5"
    >
      {MAIL_MARKS.map((mark) => (
        <DashboardMailTool
          key={mark.id}
          label={mark.label()}
          keys={mark.keys}
          pressed={editor ? mark.isOn(editor) : false}
          disabled={disabled || !editor}
          onPress={() => {
            if (editor) mark.toggle(editor)
          }}
        >
          <mark.icon />
        </DashboardMailTool>
      ))}
      {editor ? <DashboardMailLink editor={editor} disabled={disabled} /> : null}
    </div>
  )
}
