import { DesignSystemExample } from '@/components/design-system/design-system-example'
import {
  DESIGN_SYSTEM_SELECTION_COLUMNS,
  DESIGN_SYSTEM_SELECTION_LABELS,
  DESIGN_SYSTEM_SELECTION_THREADS,
} from '@/constants/design-system-row-selection'
import { EnvelopeOpen, Tag, Trash } from '@phosphor-icons/react'
import { DataTable } from '@repo/ui/components/data-table'
import { BULK_ACTION_KINDS } from '@repo/ui/constants/ui'
import { useRowSelection } from '@repo/ui/hooks/use-row-selection'
import { toast } from '@repo/ui/lib/toast'
import { useState } from 'react'

export function DesignSystemRowSelection() {
  const [threads, setThreads] = useState(DESIGN_SYSTEM_SELECTION_THREADS)
  const selection = useRowSelection(threads.map((thread) => thread.id))

  return (
    <DesignSystemExample
      title="Rows you can select"
      uses={['row-select-checkbox', 'selection-bulk-bar', 'bulk-action-bar']}
      note="<DataTable selection={useRowSelection(ids)} bulkActions> · shift selects a range · Esc clears"
      className="bg-background"
      bodyClassName="block p-4"
    >
      <DataTable
        items={threads}
        columns={DESIGN_SYSTEM_SELECTION_COLUMNS}
        itemKey={(row) => row.id}
        selection={selection}
        selectLabel={(row) => row.subject}
        bulkActions={[
          {
            id: 'read',
            label: 'Mark as read',
            icon: EnvelopeOpen,
            kind: BULK_ACTION_KINDS.BUTTON,
            onRun: () => {
              setThreads((current) =>
                current.map((thread) =>
                  selection.isSelected(thread.id) ? { ...thread, unread: false } : thread,
                ),
              )
              toast.success('Marked as read', { description: 'The rows above show it.' })
            },
          },
          {
            id: 'label',
            label: 'Label',
            icon: Tag,
            kind: BULK_ACTION_KINDS.MENU,
            keepSelection: true,
            options: DESIGN_SYSTEM_SELECTION_LABELS.map((option) => ({
              ...option,
              onSelect: () => {
                toast.success('Labels changed', {
                  description: `${option.label} is on ${selection.count} of the rows above.`,
                })
              },
            })),
          },
          {
            id: 'delete',
            label: 'Delete',
            icon: Trash,
            kind: BULK_ACTION_KINDS.DESTRUCTIVE,
            confirm: {
              title: 'Delete these threads?',
              description: 'They are deleted for good.',
              actionLabel: 'Delete threads',
            },
            onRun: () => {
              setThreads((current) => current.filter((thread) => !selection.isSelected(thread.id)))
              toast.success('Threads deleted', {
                description: 'The list above no longer shows them.',
              })
            },
          },
        ]}
        empty={{ title: 'No threads left', description: 'Reload to restore the rows.' }}
      />
    </DesignSystemExample>
  )
}
