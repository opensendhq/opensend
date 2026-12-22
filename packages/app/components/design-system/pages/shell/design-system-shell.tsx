import { DESIGN_SYSTEM_COMMAND_HINTS } from '@/constants/design-system'
import { DesignSystemExample } from '@/components/design-system/design-system-example'
import { DesignSystemShellFrame } from '@/components/design-system/pages/shell/design-system-shell-frame'
import {
  DASHBOARD_COMMANDS,
  DASHBOARD_DOMAIN_EVENTS,
  DASHBOARD_EMAIL_PROPERTIES,
  DASHBOARD_USER,
  DASHBOARD_USER_ACTIONS,
  DASHBOARD_WORKSPACE_ACTIONS,
  DASHBOARD_WORKSPACE_ID,
  DASHBOARD_WORKSPACES,
  DESIGN_SYSTEM_SHELL_DEMO_CRUMBS,
  DESIGN_SYSTEM_SHELL_DEMO_SIZES,
  DESIGN_SYSTEM_SHELL_DEMO_TAG_CRUMBS,
  DESIGN_SYSTEM_SHELL_DEMO_TONES,
} from '@/constants/dashboard'
import {
  DESIGN_SYSTEM_PROPERTY_ROWS,
  DESIGN_SYSTEM_TILE_BRANDS,
} from '@/constants/design-system-rows'
import { EnvelopeSimple, Globe, Key, MagnifyingGlass } from '@phosphor-icons/react'
import { Breadcrumbs } from '@repo/ui/components/breadcrumbs'
import { Button } from '@repo/ui/components/button'
import { CommandMenu } from '@repo/ui/components/command-menu'
import { IconTile } from '@repo/ui/components/icon-tile'
import { PropertyList } from '@repo/ui/components/property-list'
import { ShellUserMenu } from '@repo/ui/components/shell/shell-user-menu'
import { ShellWorkspaceSwitcher } from '@repo/ui/components/shell/shell-workspace-switcher'
import { Timeline } from '@repo/ui/components/timeline'
import { UsageMeter } from '@repo/ui/components/usage-meter'
import { ICON_TILE_SIZES, PROPERTY_LIST_VARIANTS } from '@repo/ui/constants/shell'
import { useMemo, useState } from 'react'

export function DesignSystemShell() {
  const designSystemCommandHints = useMemo(() => DESIGN_SYSTEM_COMMAND_HINTS(), [])
  const workspaces2 = useMemo(() => DASHBOARD_WORKSPACES(), [])
  const workspaceActions = useMemo(() => DASHBOARD_WORKSPACE_ACTIONS(), [])
  const user2 = useMemo(() => DASHBOARD_USER(), [])
  const userActions = useMemo(() => DASHBOARD_USER_ACTIONS(), [])
  const designSystemShellDemoCrumbs = useMemo(() => DESIGN_SYSTEM_SHELL_DEMO_CRUMBS(), [])
  const designSystemShellDemoTagCrumbs = useMemo(() => DESIGN_SYSTEM_SHELL_DEMO_TAG_CRUMBS(), [])
  const commands = useMemo(() => DASHBOARD_COMMANDS(), [])
  const emailProperties = useMemo(() => DASHBOARD_EMAIL_PROPERTIES(), [])
  const domainEvents = useMemo(() => DASHBOARD_DOMAIN_EVENTS(), [])
  const [searching, setSearching] = useState(false)
  const [picked, setPicked] = useState<string | null>(null)

  return (
    <>
      <DesignSystemExample
        title="App shell"
        uses={[
          'shell/app-shell',
          'shell/shell-sidebar',
          'shell/shell-nav',
          'shell/shell-nav-item',
          'shell/shell-search-button',
          'shell/shell-brand',
          'shell/shell-mobile-bar',
          'shell/shell-main',
          'shell/shell-page',
          'shell/studio',
          'shell/studio-title',
          'shell/studio-pane',
          'shell/studio-figures',
        ]}
        className="bg-background"
        bodyClassName="block p-4"
      >
        <DesignSystemShellFrame />
      </DesignSystemExample>
      <DesignSystemExample
        title="Workspace switcher and user menu"
        uses={[
          'shell/shell-workspace-switcher',
          'shell/shell-user-menu',
          'shell/shell-menu-items',
          'nav-user-identity',
          'new-tab-mark',
        ]}
        bodyClassName="grid items-start gap-6 sm:grid-cols-[15rem_15rem]"
      >
        <ShellWorkspaceSwitcher
          workspaces={workspaces2}
          currentId={DASHBOARD_WORKSPACE_ID}
          actions={workspaceActions}
          heading="Workspaces"
          aria-label="Switch workspace"
        />
        <ShellUserMenu
          user={user2}
          actions={userActions}
          aria-label="Account menu"
        />
      </DesignSystemExample>
      <DesignSystemExample title="Breadcrumbs" uses={['breadcrumbs']}>
        <div className="grid min-w-0 gap-5">
          <Breadcrumbs aria-label="Breadcrumb" items={designSystemShellDemoCrumbs} />
          <Breadcrumbs
            ancestors
            aria-label="Breadcrumb with a tag"
            items={designSystemShellDemoTagCrumbs}
          />
        </div>
      </DesignSystemExample>
      <DesignSystemExample title="Command menu" uses={['command-menu']} note="mod+k">
        <Button variant="outline" data-demo="command" onClick={() => setSearching(true)}>
          <MagnifyingGlass />
          Open the command menu
        </Button>
        {picked ? (
          <span className="text-muted-foreground text-sm">Last picked: {picked}</span>
        ) : null}
        <CommandMenu
          open={searching}
          onOpenChange={setSearching}
          sections={commands}
          onSelect={(item) => setPicked(item.label)}
          title="Search the workspace"
          placeholder="Go to a page"
          emptyLabel="Nothing matches that search"
          hints={designSystemCommandHints}
        />
      </DesignSystemExample>
      <DesignSystemExample
        title="Property list"
        uses={['property-list', 'property-row', 'property-value']}
        note="columns · variant"
        bodyClassName="grid items-start gap-8"
      >
        <PropertyList items={emailProperties} />
        <div>
          <PropertyList
            variant={PROPERTY_LIST_VARIANTS.ROWS}
            items={DESIGN_SYSTEM_PROPERTY_ROWS}
            className="bg-background max-w-lg rounded-xl border"
          />
        </div>
      </DesignSystemExample>
      <DesignSystemExample
        title="Timeline"
        uses={['timeline']}
        bodyClassName="block max-w-md"
      >
        <Timeline items={domainEvents} />
      </DesignSystemExample>
      <DesignSystemExample title="Icon tile" uses={['icon-tile']} note="size · tone · brand">
        {DESIGN_SYSTEM_SHELL_DEMO_SIZES.map((size) => (
          <IconTile key={size} icon={EnvelopeSimple} size={size} />
        ))}
        {DESIGN_SYSTEM_SHELL_DEMO_TONES.map((tone) => (
          <IconTile key={tone} icon={tone === 'neutral' ? Key : Globe} tone={tone} />
        ))}
        {DESIGN_SYSTEM_TILE_BRANDS.map((brand) => (
          <IconTile key={brand} brand={brand} size={ICON_TILE_SIZES.LG} />
        ))}
      </DesignSystemExample>
      <DesignSystemExample
        title="Usage meter"
        uses={['usage-meter']}
        bodyClassName="grid items-start gap-6 md:grid-cols-3"
      >
        <UsageMeter label="Emails this month" used={1240} limit={3000} />
        <UsageMeter label="Emails this month" used={2840} limit={3000} caption="Close to the limit." />
        <UsageMeter label="Emails this month" used={3000} limit={3000} caption="The limit is reached." />
      </DesignSystemExample>
    </>
  )
}
