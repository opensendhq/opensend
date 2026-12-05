import { DesignSystemExample } from '@/components/design-system/design-system-example'
import {
  DESIGN_SYSTEM_SELECTION_COLUMNS,
  DESIGN_SYSTEM_SELECTION_CONTACTS,
} from '@/constants/design-system-row-selection'
import { BellSlash, Tag, Trash } from '@phosphor-icons/react'
import { DataTable } from '@repo/ui/components/data-table'
import { BULK_ACTION_KINDS } from '@repo/ui/constants/ui'
import { useRowSelection } from '@repo/ui/hooks/use-row-selection'
import { toast } from '@repo/ui/lib/toast'
import { useState } from 'react'

export function DesignSystemRowSelection() {
  const [contacts, setContacts] = useState(DESIGN_SYSTEM_SELECTION_CONTACTS)
  const selection = useRowSelection(contacts.map((contact) => contact.id))

  return (
    <>
      <DesignSystemExample
        title="Rows you can select"
        uses={['row-select-checkbox', 'selection-bulk-bar', 'bulk-action-bar']}
        note="<DataTable selection={useRowSelection(ids)} bulkActions> · shift selects a range · Esc clears"
        className="bg-background"
        bodyClassName="block p-4"
      >
        <DataTable
          items={contacts}
          columns={DESIGN_SYSTEM_SELECTION_COLUMNS}
          itemKey={(row) => row.id}
          selection={selection}
          selectLabel={(row) => row.email}
          bulkCountLabel={(count) => `${count} selected`}
          bulkActions={[
            {
              id: 'tag',
              label: 'Add a tag',
              icon: Tag,
              kind: BULK_ACTION_KINDS.BUTTON,
              onRun: () => {
                toast.success('Tag added', {
                  description: `${selection.count} contacts now carry the tag vip.`,
                })
              },
            },
            {
              id: 'unsubscribe',
              label: 'Unsubscribe',
              icon: BellSlash,
              kind: BULK_ACTION_KINDS.BUTTON,
              onRun: () => {
                setContacts((current) =>
                  current.map((contact) =>
                    selection.isSelected(contact.id) ? { ...contact, subscribed: false } : contact,
                  ),
                )
                toast.success('Unsubscribed', {
                  description: 'They stay in the audience and receive no more broadcasts.',
                })
              },
            },
            {
              id: 'delete',
              label: 'Delete',
              icon: Trash,
              kind: BULK_ACTION_KINDS.DESTRUCTIVE,
              confirm: {
                title: 'Delete these contacts?',
                description: 'They leave every audience. Their sending history stays.',
                actionLabel: 'Delete contacts',
              },
              onRun: () => {
                setContacts((current) =>
                  current.filter((contact) => !selection.isSelected(contact.id)),
                )
                toast.success('Contacts deleted', {
                  description: 'The list above no longer shows them.',
                })
              },
            },
          ]}
          empty={{
            title: 'No contacts left',
            description: 'Reload to restore the rows.',
          }}
        />
      </DesignSystemExample>
    </>
  )
}
