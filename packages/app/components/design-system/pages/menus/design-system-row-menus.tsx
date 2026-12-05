import { DesignSystemExample } from '@/components/design-system/design-system-example'
import { DesignSystemRowMenusHeadingMenu } from '@/components/design-system/pages/menus/design-system-row-menus-heading-menu'
import { DesignSystemRowMenusKeyActions } from '@/components/design-system/pages/menus/design-system-row-menus-key-actions'
import { DesignSystemRowMenusTemplateTile } from '@/components/design-system/pages/menus/design-system-row-menus-template-tile'
import {
  DESIGN_SYSTEM_ROW_MENUS_ACTIONS_WIDTH,
  DESIGN_SYSTEM_ROW_MENUS_KEY_COLUMNS,
  DESIGN_SYSTEM_ROW_MENUS_KEYS,
  DESIGN_SYSTEM_ROW_MENUS_TEMPLATES,
} from '@/constants/design-system-row-menus'
import { ChartBar, CheckCircle, Warning } from '@phosphor-icons/react'
import { Button } from '@repo/ui/components/button'
import { DataTable } from '@repo/ui/components/data-table'
import { Label } from '@repo/ui/components/label'
import { Switch } from '@repo/ui/components/switch'
import { TitledHint } from '@repo/ui/components/titled-hint'
import { SAVE_INDICATOR_ICON_CLASS } from '@repo/ui/constants/save-indicator'
import { DATA_CELL_KINDS } from '@repo/ui/constants/ui'
import { useState } from 'react'

export function DesignSystemRowMenus() {
  const [keys, setKeys] = useState(DESIGN_SYSTEM_ROW_MENUS_KEYS)
  const [always, setAlways] = useState(false)

  const toggle = (id: string) =>
    setKeys(keys.map((key) => (key.id === id ? { ...key, paused: !key.paused } : key)))

  const revoke = (id: string) => setKeys(keys.filter((key) => key.id !== id))

  return (
    <>
      <DesignSystemExample
        title="Row actions" uses={['row-actions']}
        note="<RowActions label always>"
        className="bg-background"
        bodyClassName="block p-4"
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
          <p className="text-muted-foreground text-sm">
            Hover a row for its menu, or right click anywhere on the row.
          </p>
          <div className="flex items-center gap-2">
            <Switch
              id="design-system-row-actions-always"
              checked={always}
              onCheckedChange={setAlways}
            />
            <Label htmlFor="design-system-row-actions-always">Always show the button</Label>
          </div>
        </div>
        <DataTable
          items={keys}
          columns={[
            ...DESIGN_SYSTEM_ROW_MENUS_KEY_COLUMNS,
            {
              id: 'actions',
              header: '',
              headerLabel: 'Actions',
              kind: DATA_CELL_KINDS.ACTIONS,
              width: DESIGN_SYSTEM_ROW_MENUS_ACTIONS_WIDTH,
              cell: (key) => (
                <DesignSystemRowMenusKeyActions
                  apiKey={key}
                  always={always}
                  onToggle={toggle}
                  onRevoke={revoke}
                />
              ),
            },
          ]}
          itemKey={(key) => key.id}
          empty={{
            title: 'Every key is revoked',
            description: 'Create a key to send.',
            action: {
              label: 'Bring the keys back',
              onClick: () => setKeys(DESIGN_SYSTEM_ROW_MENUS_KEYS),
            },
          }}
        />
      </DesignSystemExample>
      <DesignSystemExample
        title="Row menu" uses={['row-menu']}
        note="<RowDropdownMenu open onOpenChange> <RowDropdownTrigger>"
        bodyClassName="block"
      >
        <div className="grid gap-3 md:grid-cols-3">
          {DESIGN_SYSTEM_ROW_MENUS_TEMPLATES.map((template) => (
            <DesignSystemRowMenusTemplateTile key={template.id} template={template} />
          ))}
        </div>
        <p className="text-muted-foreground mt-4 text-sm">
          The element marked <code className="font-mono text-xs">data-row-menu</code> is the scope.
          Right click a tile, or long press it on a phone, and its menu opens where you pressed.
        </p>
      </DesignSystemExample>
      <DesignSystemExample
        title="Menu section heading" uses={['menu-section-heading']}
        note="<MenuSectionHeading sticky reset selectAll tone>"
      >
        <DesignSystemRowMenusHeadingMenu />
        <p className="text-muted-foreground text-sm">
          Change the sort to get a reset, and tick every status to flip the select all.
        </p>
      </DesignSystemExample>
      <DesignSystemExample title="Titled hint" uses={['titled-hint']} note="<TitledHint title hint>">
        <TitledHint title="No problems" hint="Nothing stands in the way of publishing.">
          <span tabIndex={0} data-demo="titled-hint" className={SAVE_INDICATOR_ICON_CLASS}>
            <CheckCircle aria-hidden className="size-4" />
            <span className="sr-only">No problems</span>
          </span>
        </TitledHint>
        <TitledHint title="Soft bounce" hint="The mailbox was full. We retry for 72 hours.">
          <Button variant="outline" size="icon" aria-label="Soft bounce">
            <Warning />
          </Button>
        </TitledHint>
        <TitledHint title="Sends this month" hint="2,840 of 3,000 are used.">
          <Button variant="ghost">
            <ChartBar />
            Usage
          </Button>
        </TitledHint>
      </DesignSystemExample>
    </>
  )
}
