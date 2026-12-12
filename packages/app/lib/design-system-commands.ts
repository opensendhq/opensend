import {
  DASHBOARD_ACTION_KEYS,
  DASHBOARD_ACTIONS,
  dashboardCreatePath,
} from '@/constants/dashboard-actions'
import {
  DASHBOARD_DOCS_KEY,
  DASHBOARD_SHORTCUTS_KEY,
  dashboardGoKeys,
} from '@/constants/dashboard-commands'
import type { DesignSystemCommandOptions } from '@/types/interfaces/design-system-commands'
import { DASHBOARD_NAV, DASHBOARD_SCREENS } from '@/constants/dashboard'
import { m } from '@repo/messages/paraglide/messages'
import type { CommandMenuSection } from '@repo/ui/types/interfaces/shell'
import { BookOpenText, Keyboard, SquaresFour, UserCircle, Wind } from '@phosphor-icons/react'
import { THEME_SWITCH_ITEMS } from '@repo/ui/constants/theme-switch'
import { APP_PATHS } from '@repo/api/constants/app-paths'

export const dashboardCommands = ({
  screen,
  settings,
  animations,
  keystrokes,
  onAnimations,
  onKeystrokes,
  onTheme,
  onShortcuts,
  onDocs,
}: DesignSystemCommandOptions): CommandMenuSection[] => [
  {
    key: 'here',
    heading: m['dashboard.designSystemCommands.thisPage'](),
    items: DASHBOARD_ACTIONS.filter((action) => action.screen === screen).map(
      (action) => ({
        id: `here-${action.screen}`,
        label: action.label(),
        icon: action.icon,
        href: dashboardCreatePath(action.screen),
        keys: DASHBOARD_ACTION_KEYS,
      }),
    ),
  },
  ...DASHBOARD_NAV().map((group) => ({
    key: group.id,
    heading: group.label,
    items: group.items.map((item) => ({
      id: item.id,
      label: item.label,
      icon: item.icon,
      href: item.href,
      keys: dashboardGoKeys(item.id),
    })),
  })),
  {
    key: 'create',
    heading: m['dashboard.designSystemCommands.create'](),
    items: DASHBOARD_ACTIONS.filter((action) => action.screen !== screen).map(
      (action) => ({
        id: `create-${action.screen}`,
        label: action.label(),
        icon: action.icon,
        href: dashboardCreatePath(action.screen),
      }),
    ),
  },
  ...settings.map((group) => ({
    key: group.id,
    heading: group.heading,
    items: group.actions.map((action) => ({
      id: `${group.id}-${action.id}`,
      label: action.label,
      icon: action.icon,
      href: action.href,
      keywords: [group.id],
    })),
  })),
  {
    key: 'theme',
    heading: m['dashboard.designSystemCommands.theme'](),
    items: THEME_SWITCH_ITEMS().map((item) => ({
      id: `theme-${item.value}`,
      label: item.label,
      icon: item.icon,
      keywords: ['theme', 'appearance', 'dark', 'light'],
      onSelect: () => onTheme(item.value),
    })),
  },
  {
    key: 'preferences',
    heading: m['dashboard.designSystemCommands.preferences'](),
    items: [
      {
        id: DASHBOARD_SCREENS.PROFILE,
        label: m['dashboard.designSystemCommands.profile'](),
        icon: UserCircle,
        href: APP_PATHS.DASHBOARD_PROFILE,
        keys: dashboardGoKeys(DASHBOARD_SCREENS.PROFILE),
        keywords: ['account', 'preferences', 'customization'],
      },
      ...(animations === undefined
        ? []
        : [
            {
              id: 'animations',
              label: animations ? m['dashboard.designSystemCommands.turnAnimationsOff']() : m['dashboard.designSystemCommands.turnAnimationsOn'](),
              icon: Wind,
              keywords: ['motion', 'animations', 'transitions'],
              onSelect: onAnimations,
            },
          ]),
      {
        id: 'keystrokes',
        label: keystrokes ? m['dashboard.designSystemCommands.hideKeystrokes']() : m['dashboard.designSystemCommands.showKeystrokes'](),
        icon: Keyboard,
        keywords: ['keys', 'shortcuts', 'hints', 'keystrokes'],
        onSelect: onKeystrokes,
      },
    ],
  },
  {
    key: 'help',
    heading: m['dashboard.designSystemCommands.help'](),
    items: [
      {
        id: 'docs',
        label: m['dashboard.designSystemCommands.docsOfThisPage'](),
        icon: BookOpenText,
        keys: DASHBOARD_DOCS_KEY,
        keywords: ['docs', 'guide', 'api', 'reference', 'sdk', 'cli', 'mcp', 'curl', 'agents'],
        onSelect: onDocs,
      },
      {
        id: 'shortcuts',
        label: m['dashboard.designSystemCommands.keyboardShortcuts'](),
        icon: Keyboard,
        keys: DASHBOARD_SHORTCUTS_KEY,
        onSelect: onShortcuts,
      },
      {
        id: 'design-system',
        label: m['dashboard.designSystemCommands.designSystem'](),
        icon: SquaresFour,
        href: APP_PATHS.DESIGN_SYSTEM,
      },
    ],
  },
]
