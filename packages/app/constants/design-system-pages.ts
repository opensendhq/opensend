import { DASHBOARD_SURFACE_ORIGIN } from '@/constants/web-surfaces'
import {
  DESIGN_SYSTEM_GROUP_IDS,
  DESIGN_SYSTEM_GROUPS,
  DESIGN_SYSTEM_PAGE_IDS,
  DESIGN_SYSTEM_TITLE,
} from '@/constants/design-system'
import type { DesignSystemPageEntry } from '@/types/interfaces/design-system'
import {
  AppWindow,
  BoundingBox,
  CalendarDots,
  ChartLine,
  CheckSquare,
  Checkerboard,
  Code,
  CursorClick,
  FlowArrow,
  Funnel,
  Globe,
  House,
  Image,
  Layout,
  ListDashes,
  ListMagnifyingGlass,
  Palette,
  SidebarSimple,
  Sparkle,
  SquaresFour,
  Table,
  Tabs,
  Tag,
  TextAa,
  TextAlignLeft,
  Textbox,
  WarningCircle,
} from '@phosphor-icons/react'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { DESIGN_SYSTEM_APP_PATHS } from '@/constants/design-system-app-paths'
import { fillPath } from '@repo/api/constants/paths'
import type { CommandMenuSection, ShellNavGroupData } from '@repo/ui/types/interfaces/shell'
import { lazy } from 'react'

export const DESIGN_SYSTEM_PAGES: DesignSystemPageEntry[] = [
  {
    id: DESIGN_SYSTEM_PAGE_IDS.COLORS,
    group: DESIGN_SYSTEM_GROUP_IDS.FOUNDATIONS,
    title: 'Colors',
    description: 'One gray ramp, four status colours.',
    icon: Palette,
    blocks: [
      {
        id: 'design-system-colors',
        Component: lazy(() =>
          import('@/components/design-system/pages/colors/design-system-colors').then((module) => ({
            default: module.DesignSystemColors,
          })),
        ),
      },
    ],
  },
  {
    id: DESIGN_SYSTEM_PAGE_IDS.TYPOGRAPHY,
    group: DESIGN_SYSTEM_GROUP_IDS.FOUNDATIONS,
    title: 'Typography',
    description: 'One sans, one mono, tight headings.',
    icon: TextAa,
    blocks: [
      {
        id: 'design-system-typography',
        Component: lazy(() =>
          import('@/components/design-system/pages/typography/design-system-typography').then((module) => ({
            default: module.DesignSystemTypography,
          })),
        ),
      },
    ],
  },
  {
    id: DESIGN_SYSTEM_PAGE_IDS.SHAPE,
    group: DESIGN_SYSTEM_GROUP_IDS.FOUNDATIONS,
    title: 'Shape and depth',
    description: 'Radii, hairlines and two shadows.',
    icon: BoundingBox,
    blocks: [
      {
        id: 'design-system-shape',
        Component: lazy(() =>
          import('@/components/design-system/pages/shape/design-system-shape').then((module) => ({
            default: module.DesignSystemShape,
          })),
        ),
      },
    ],
  },
  {
    id: DESIGN_SYSTEM_PAGE_IDS.BUTTONS,
    group: DESIGN_SYSTEM_GROUP_IDS.FORMS,
    title: 'Buttons and actions',
    description: 'One primary action, quieter ones beside.',
    icon: CursorClick,
    blocks: [
      {
        id: 'design-system-buttons',
        Component: lazy(() =>
          import('@/components/design-system/pages/buttons/design-system-buttons').then((module) => ({
            default: module.DesignSystemButtons,
          })),
        ),
      },
      {
        id: 'design-system-actions',
        Component: lazy(() =>
          import('@/components/design-system/pages/buttons/design-system-actions').then((module) => ({
            default: module.DesignSystemActions,
          })),
        ),
      },
    ],
  },
  {
    id: DESIGN_SYSTEM_PAGE_IDS.BADGES,
    group: DESIGN_SYSTEM_GROUP_IDS.FORMS,
    title: 'Badges and marks',
    description: 'Small labels for states and counts.',
    icon: Tag,
    blocks: [
      {
        id: 'design-system-badges',
        Component: lazy(() =>
          import('@/components/design-system/pages/badges/design-system-badges').then((module) => ({
            default: module.DesignSystemBadges,
          })),
        ),
      },
      {
        id: 'design-system-marks',
        Component: lazy(() =>
          import('@/components/design-system/pages/badges/design-system-marks').then((module) => ({
            default: module.DesignSystemMarks,
          })),
        ),
      },
      {
        id: 'design-system-keyboard',
        Component: lazy(() =>
          import('@/components/design-system/pages/badges/design-system-keyboard').then((module) => ({
            default: module.DesignSystemKeyboard,
          })),
        ),
      },
    ],
  },
  {
    id: DESIGN_SYSTEM_PAGE_IDS.INPUTS,
    group: DESIGN_SYSTEM_GROUP_IDS.FORMS,
    title: 'Inputs',
    description: 'Fields that line up with buttons.',
    icon: Textbox,
    blocks: [
      {
        id: 'design-system-inputs',
        Component: lazy(() =>
          import('@/components/design-system/pages/inputs/design-system-inputs').then((module) => ({
            default: module.DesignSystemInputs,
          })),
        ),
      },
      {
        id: 'design-system-fields',
        Component: lazy(() =>
          import('@/components/design-system/pages/inputs/design-system-fields').then((module) => ({
            default: module.DesignSystemFields,
          })),
        ),
      },
    ],
  },
  {
    id: DESIGN_SYSTEM_PAGE_IDS.PICKERS,
    group: DESIGN_SYSTEM_GROUP_IDS.FORMS,
    title: 'Pickers',
    description: 'Dates, colours, units and long lists.',
    icon: CalendarDots,
    blocks: [
      {
        id: 'design-system-pickers',
        Component: lazy(() =>
          import('@/components/design-system/pages/pickers/design-system-pickers').then((module) => ({
            default: module.DesignSystemPickers,
          })),
        ),
      },
    ],
  },
  {
    id: DESIGN_SYSTEM_PAGE_IDS.SELECTION,
    group: DESIGN_SYSTEM_GROUP_IDS.FORMS,
    title: 'Selection',
    description: 'Checkboxes, radios, switches, toggles and rows you can select.',
    icon: CheckSquare,
    blocks: [
      {
        id: 'design-system-selection',
        Component: lazy(() =>
          import('@/components/design-system/pages/selection/design-system-selection').then((module) => ({
            default: module.DesignSystemSelection,
          })),
        ),
      },
      {
        id: 'design-system-row-selection',
        Component: lazy(() =>
          import('@/components/design-system/pages/selection/design-system-row-selection').then((module) => ({
            default: module.DesignSystemRowSelection,
          })),
        ),
      },
    ],
  },
  {
    id: DESIGN_SYSTEM_PAGE_IDS.TABS,
    group: DESIGN_SYSTEM_GROUP_IDS.OVERLAYS,
    title: 'Tabs and paging',
    description: 'Switch a view, walk a list.',
    icon: Tabs,
    blocks: [
      {
        id: 'design-system-tabs',
        Component: lazy(() =>
          import('@/components/design-system/pages/tabs/design-system-tabs').then((module) => ({
            default: module.DesignSystemTabs,
          })),
        ),
      },
      {
        id: 'design-system-links',
        Component: lazy(() =>
          import('@/components/design-system/pages/tabs/design-system-links').then((module) => ({
            default: module.DesignSystemLinks,
          })),
        ),
      },
    ],
  },
  {
    id: DESIGN_SYSTEM_PAGE_IDS.MENUS,
    group: DESIGN_SYSTEM_GROUP_IDS.OVERLAYS,
    title: 'Menus and popovers',
    description: 'Everything that floats above the page.',
    icon: ListDashes,
    blocks: [
      {
        id: 'design-system-menus',
        Component: lazy(() =>
          import('@/components/design-system/pages/menus/design-system-menus').then((module) => ({
            default: module.DesignSystemMenus,
          })),
        ),
      },
      {
        id: 'design-system-row-menus',
        Component: lazy(() =>
          import('@/components/design-system/pages/menus/design-system-row-menus').then((module) => ({
            default: module.DesignSystemRowMenus,
          })),
        ),
      },
    ],
  },
  {
    id: DESIGN_SYSTEM_PAGE_IDS.FILTERS,
    group: DESIGN_SYSTEM_GROUP_IDS.OVERLAYS,
    title: 'Filters',
    description: 'What a list shows, and how.',
    icon: Funnel,
    blocks: [
      {
        id: 'design-system-filters',
        Component: lazy(() =>
          import('@/components/design-system/pages/filters/design-system-filters').then((module) => ({
            default: module.DesignSystemFilters,
          })),
        ),
      },
      {
        id: 'design-system-segmented-toggle',
        Component: lazy(() =>
          import('@/components/design-system/pages/filters/design-system-segmented-toggle').then((module) => ({
            default: module.DesignSystemSegmentedToggle,
          })),
        ),
      },
    ],
  },
  {
    id: DESIGN_SYSTEM_PAGE_IDS.DIALOGS,
    group: DESIGN_SYSTEM_GROUP_IDS.OVERLAYS,
    title: 'Dialogs and toasts',
    description: 'Ask one question, confirm one result.',
    icon: AppWindow,
    blocks: [
      {
        id: 'design-system-dialogs',
        Component: lazy(() =>
          import('@/components/design-system/pages/dialogs/design-system-dialogs').then((module) => ({
            default: module.DesignSystemDialogs,
          })),
        ),
      },
    ],
  },
  {
    id: DESIGN_SYSTEM_PAGE_IDS.FEEDBACK,
    group: DESIGN_SYSTEM_GROUP_IDS.CONTENT,
    title: 'Feedback',
    description: 'Notices, progress, loading and empty states.',
    icon: WarningCircle,
    blocks: [
      {
        id: 'design-system-feedback',
        Component: lazy(() =>
          import('@/components/design-system/pages/feedback/design-system-feedback').then((module) => ({
            default: module.DesignSystemFeedback,
          })),
        ),
      },
      {
        id: 'design-system-empty-pages',
        Component: lazy(() =>
          import('@/components/design-system/pages/feedback/design-system-empty-pages').then(
            (module) => ({
              default: module.DesignSystemEmptyPages,
            }),
          ),
        ),
      },
      {
        id: 'design-system-errors',
        Component: lazy(() =>
          import('@/components/design-system/pages/feedback/design-system-errors').then((module) => ({
            default: module.DesignSystemErrors,
          })),
        ),
      },
    ],
  },
  {
    id: DESIGN_SYSTEM_PAGE_IDS.DATA,
    group: DESIGN_SYSTEM_GROUP_IDS.CONTENT,
    title: 'Tables and lists',
    description: 'Tables, cards, avatars and rows.',
    icon: Table,
    blocks: [
      {
        id: 'design-system-data',
        Component: lazy(() =>
          import('@/components/design-system/pages/data/design-system-data').then((module) => ({
            default: module.DesignSystemData,
          })),
        ),
      },
      {
        id: 'design-system-thumb-cards',
        Component: lazy(() =>
          import('@/components/design-system/pages/data/design-system-thumb-cards').then((module) => ({
            default: module.DesignSystemThumbCards,
          })),
        ),
      },
      {
        id: 'design-system-plan-cards',
        Component: lazy(() =>
          import('@/components/design-system/pages/data/design-system-plan-cards').then((module) => ({
            default: module.DesignSystemPlanCards,
          })),
        ),
      },
      {
        id: 'design-system-lists',
        Component: lazy(() =>
          import('@/components/design-system/pages/data/design-system-lists').then((module) => ({
            default: module.DesignSystemLists,
          })),
        ),
      },
    ],
  },
  {
    id: DESIGN_SYSTEM_PAGE_IDS.CODE,
    group: DESIGN_SYSTEM_GROUP_IDS.CONTENT,
    title: 'Code',
    description: 'Code as figures, tabs and editors.',
    icon: Code,
    blocks: [
      {
        id: 'design-system-code',
        Component: lazy(() =>
          import('@/components/design-system/pages/code/design-system-code').then((module) => ({
            default: module.DesignSystemCode,
          })),
        ),
      },
    ],
  },
  {
    id: DESIGN_SYSTEM_PAGE_IDS.MEDIA,
    group: DESIGN_SYSTEM_GROUP_IDS.CONTENT,
    title: 'Files and media',
    description: 'Drop, pick and show files.',
    icon: Image,
    blocks: [
      {
        id: 'design-system-media',
        Component: lazy(() =>
          import('@/components/design-system/pages/media/design-system-media').then((module) => ({
            default: module.DesignSystemMedia,
          })),
        ),
      },
      {
        id: 'design-system-frames',
        Component: lazy(() =>
          import('@/components/design-system/pages/media/design-system-frames').then((module) => ({
            default: module.DesignSystemFrames,
          })),
        ),
      },
    ],
  },
  {
    id: DESIGN_SYSTEM_PAGE_IDS.TEXT,
    group: DESIGN_SYSTEM_GROUP_IDS.CONTENT,
    title: 'Text and motion',
    description: 'Text that highlights and reveals.',
    icon: TextAlignLeft,
    blocks: [
      {
        id: 'design-system-text',
        Component: lazy(() =>
          import('@/components/design-system/pages/text/design-system-text').then((module) => ({
            default: module.DesignSystemText,
          })),
        ),
      },
    ],
  },
  {
    id: DESIGN_SYSTEM_PAGE_IDS.CHARTS,
    group: DESIGN_SYSTEM_GROUP_IDS.CONTENT,
    title: 'Charts',
    description: 'A number, then its history.',
    icon: ChartLine,
    blocks: [
      {
        id: 'design-system-charts',
        Component: lazy(() =>
          import('@/components/design-system/pages/charts/design-system-charts').then((module) => ({
            default: module.DesignSystemCharts,
          })),
        ),
      },
      {
        id: 'design-system-more-charts',
        Component: lazy(() =>
          import('@/components/design-system/pages/charts/design-system-more-charts').then((module) => ({
            default: module.DesignSystemMoreCharts,
          })),
        ),
      },
    ],
  },
  {
    id: DESIGN_SYSTEM_PAGE_IDS.LAYOUT,
    group: DESIGN_SYSTEM_GROUP_IDS.STRUCTURE,
    title: 'Headers and sections',
    description: 'What frames a screen and sections.',
    icon: Layout,
    blocks: [
      {
        id: 'design-system-headers',
        Component: lazy(() =>
          import('@/components/design-system/pages/layout/design-system-headers').then((module) => ({
            default: module.DesignSystemHeaders,
          })),
        ),
      },
    ],
  },
  {
    id: DESIGN_SYSTEM_PAGE_IDS.SHELL,
    group: DESIGN_SYSTEM_GROUP_IDS.STRUCTURE,
    title: 'App shell',
    description: 'Sidebar, page frame and the assistant.',
    icon: SidebarSimple,
    blocks: [
      {
        id: 'design-system-shell',
        Component: lazy(() =>
          import('@/components/design-system/pages/shell/design-system-shell').then((module) => ({
            default: module.DesignSystemShell,
          })),
        ),
      },
      {
        id: 'design-system-assistant',
        Component: lazy(() =>
          import('@/components/design-system/pages/shell/design-system-assistant').then(
            (module) => ({
              default: module.DesignSystemAssistant,
            }),
          ),
        ),
      },
      {
        id: 'design-system-reference',
        Component: lazy(() =>
          import('@/components/design-system/pages/shell/design-system-reference').then((module) => ({
            default: module.DesignSystemReference,
          })),
        ),
      },
    ],
  },
  {
    id: DESIGN_SYSTEM_PAGE_IDS.DASHBOARD,
    group: DESIGN_SYSTEM_GROUP_IDS.STRUCTURE,
    title: 'Dashboard',
    description: 'Whole screens built from these parts.',
    icon: SquaresFour,
    blocks: [
      {
        id: 'design-system-dashboard',
        Component: lazy(() =>
          import('@/components/design-system/pages/dashboard/design-system-dashboard').then((module) => ({
            default: module.DesignSystemDashboard,
          })),
        ),
      },
    ],
  },
  {
    id: DESIGN_SYSTEM_PAGE_IDS.SITE,
    group: DESIGN_SYSTEM_GROUP_IDS.SITE,
    title: 'Site sections',
    description: 'Questions and their answers.',
    icon: Globe,
    blocks: [
      {
        id: 'design-system-site',
        Component: lazy(() =>
          import('@/components/design-system/pages/site/design-system-site').then((module) => ({
            default: module.DesignSystemSite,
          })),
        ),
      },
    ],
  },
  {
    id: DESIGN_SYSTEM_PAGE_IDS.TONES,
    group: DESIGN_SYSTEM_GROUP_IDS.SITE,
    title: 'Tones and pixels',
    description: 'Flat tones, pixel patterns, tags and stickers.',
    icon: Checkerboard,
    blocks: [
      {
        id: 'design-system-tones',
        Component: lazy(() =>
          import('@/components/design-system/pages/tones/design-system-tones').then((module) => ({
            default: module.DesignSystemTones,
          })),
        ),
      },
      {
        id: 'design-system-tones-pixels',
        Component: lazy(() =>
          import('@/components/design-system/pages/tones/design-system-tones-pixels').then(
            (module) => ({ default: module.DesignSystemTonesPixels }),
          ),
        ),
      },
      {
        id: 'design-system-tones-figures',
        Component: lazy(() =>
          import('@/components/design-system/pages/tones/design-system-tones-figures').then(
            (module) => ({ default: module.DesignSystemTonesFigures }),
          ),
        ),
      },
      {
        id: 'design-system-tones-cards',
        Component: lazy(() =>
          import('@/components/design-system/pages/tones/design-system-tones-cards').then(
            (module) => ({ default: module.DesignSystemTonesCards }),
          ),
        ),
      },
    ],
  },
  {
    id: DESIGN_SYSTEM_PAGE_IDS.BRAND,
    group: DESIGN_SYSTEM_GROUP_IDS.SITE,
    title: 'Brand',
    description: 'The logo and the mark.',
    icon: Sparkle,
    blocks: [
      {
        id: 'design-system-product-logo',
        Component: lazy(() =>
          import('@/components/design-system/pages/brand/design-system-product-logo').then(
            (module) => ({
              default: module.DesignSystemProductLogo,
            }),
          ),
        ),
      },
      {
        id: 'design-system-brand',
        Component: lazy(() =>
          import('@/components/design-system/pages/brand/design-system-brand').then((module) => ({
            default: module.DesignSystemBrand,
          })),
        ),
      },
    ],
  },
  {
    id: DESIGN_SYSTEM_PAGE_IDS.FLOW,
    group: DESIGN_SYSTEM_GROUP_IDS.SITE,
    title: 'Flow editor',
    description: 'The canvas automations are drawn on.',
    icon: FlowArrow,
    blocks: [
      {
        id: 'design-system-flow',
        Component: lazy(() =>
          import('@/components/design-system/pages/flow/design-system-flow').then((module) => ({
            default: module.DesignSystemFlow,
          })),
        ),
      },
    ],
  },
  {
    id: DESIGN_SYSTEM_PAGE_IDS.EMAIL_EDITOR,
    group: DESIGN_SYSTEM_GROUP_IDS.SITE,
    title: 'Email editor',
    description: 'The blocks a template is built from.',
    icon: Layout,
    blocks: [
      {
        id: 'design-system-editor-canvas',
        Component: lazy(() =>
          import('@/components/design-system/pages/editor/design-system-editor-canvas').then(
            (module) => ({ default: module.DesignSystemEditorCanvas }),
          ),
        ),
      },
      {
        id: 'design-system-editor-panels',
        Component: lazy(() =>
          import('@/components/design-system/pages/editor/design-system-editor-panels').then(
            (module) => ({ default: module.DesignSystemEditorPanels }),
          ),
        ),
      },
      {
        id: 'design-system-editor-board',
        Component: lazy(() =>
          import('@/components/design-system/pages/editor/design-system-editor-board').then(
            (module) => ({ default: module.DesignSystemEditorBoard }),
          ),
        ),
      },
    ],
  },
  {
    id: DESIGN_SYSTEM_PAGE_IDS.INVENTORY,
    group: DESIGN_SYSTEM_GROUP_IDS.REFERENCE,
    title: 'All components',
    description: 'Every shared component and its page.',
    icon: ListMagnifyingGlass,
    blocks: [
      {
        id: 'design-system-inventory',
        Component: lazy(() =>
          import('@/components/design-system/pages/inventory/design-system-inventory').then((module) => ({
            default: module.DesignSystemInventory,
          })),
        ),
      },
    ],
  },
]

export const DESIGN_SYSTEM_OVERVIEW_ID: string = 'overview'

export const DASHBOARD_PATH: string = `${DASHBOARD_SURFACE_ORIGIN}${APP_PATHS.DASHBOARD}`

export const designSystemPagePath = (page: string): string =>
  fillPath(DESIGN_SYSTEM_APP_PATHS.PAGE, { page })

export const DESIGN_SYSTEM_NAV_GROUPS: ShellNavGroupData[] = [
  {
    id: 'start',
    items: [
      {
        id: DESIGN_SYSTEM_OVERVIEW_ID,
        label: 'Overview',
        icon: House,
        href: DESIGN_SYSTEM_APP_PATHS.HOME,
      },
    ],
  },
  ...DESIGN_SYSTEM_GROUPS.map((group) => ({
    id: group.id,
    label: group.title,
    items: DESIGN_SYSTEM_PAGES.filter((page) => page.group === group.id).map((page) => ({
      id: page.id,
      label: page.title,
      icon: page.icon,
      href: designSystemPagePath(page.id),
    })),
  })),
]

export const DESIGN_SYSTEM_PAGE_COMMANDS: CommandMenuSection[] = [
  {
    key: 'start',
    items: [
      {
        id: DESIGN_SYSTEM_OVERVIEW_ID,
        label: DESIGN_SYSTEM_TITLE,
        hint: 'Overview',
        icon: House,
        href: DESIGN_SYSTEM_APP_PATHS.HOME,
      },
    ],
  },
  ...DESIGN_SYSTEM_GROUPS.map((group) => ({
    key: group.id,
    heading: group.title,
    items: DESIGN_SYSTEM_PAGES.filter((page) => page.group === group.id).map((page) => ({
      id: page.id,
      label: page.title,
      icon: page.icon,
      keywords: [page.description],
      href: designSystemPagePath(page.id),
    })),
  })),
]
