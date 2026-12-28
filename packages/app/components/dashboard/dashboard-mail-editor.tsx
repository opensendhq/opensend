import type { DashboardMailEditorProps } from '@/types/interfaces/dashboard-mail-editor'
import { DashboardMailToolbar } from '@/components/dashboard/dashboard-mail-toolbar'
import { MAIL_EDITOR_CLASS } from '@/constants/dashboard-mail-editor'
import { useMailEditor } from '@/hooks/use-mail-editor'

export function DashboardMailEditor({ ref, ...options }: DashboardMailEditorProps) {
  const { editor, setHost } = useMailEditor(options, ref)

  return (
    <div className="grid gap-2">
      <DashboardMailToolbar editor={editor} disabled={options.disabled} />
      <div ref={setHost} className={MAIL_EDITOR_CLASS} data-demo="mail-text" data-private />
    </div>
  )
}
