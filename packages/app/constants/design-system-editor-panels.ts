import { DASHBOARD_DESIGN_NEW_HREF, DASHBOARD_DESIGN_NEW_IMAGE } from '@/constants/dashboard-design'
import {
  DASHBOARD_UNSUBSCRIBE_LABEL,
  DASHBOARD_UNSUBSCRIBE_SLOT,
} from '@repo/api/constants/dashboard-broadcasts'
import {
  DASHBOARD_DESIGN_DEVICES,
  DASHBOARD_DESIGN_HEADINGS,
  DASHBOARD_DESIGN_KINDS,
  DASHBOARD_DESIGN_VALIGNS,
} from '@repo/api/constants/dashboard-design'
import type { DashboardDesignBlock } from '@repo/api/types/interfaces/dashboard-design'
import type { DashboardDesignStyle } from '@repo/api/types/types/dashboard-design'

export const DESIGN_SYSTEM_EDITOR_PANELS_TITLE: string = 'Blocks, layers and the inspector'

export const DESIGN_SYSTEM_EDITOR_PANELS_NOTE: string =
  '<DashboardDesignRail body selectedId onSelect onChange> · <DashboardDesignInspector body selectedId onPatch page onPage dark onDark css onCss>'

export const DESIGN_SYSTEM_EDITOR_PANELS_USES: string[] = [
  'flow-palette-item',
  'segmented-tabs',
  'scroll-fade',
  'row-actions',
  'unit-input',
  'spacing-box',
  'color-input',
  'toggle-group',
  'collapsible',
  'code-editor',
  'segmented-toggle',
  'switch',
  'dialog',
  'email-body-frame',
]

export const DESIGN_SYSTEM_EDITOR_PANELS_DARK: DashboardDesignStyle = {
  backgroundColor: '#111113',
  color: '#f4f4f5',
}

export const DESIGN_SYSTEM_EDITOR_PANELS_CSS: string =
  '.cta { letter-spacing: 0.2px; }\n@media (max-width: 600px) {\n  .cta { display: block !important; }\n}'

export const DESIGN_SYSTEM_EDITOR_PANELS_FRAME_CLASS: string = 'overflow-x-auto'

export const DESIGN_SYSTEM_EDITOR_PANELS_GRID_CLASS: string =
  'grid h-[640px] min-h-0 min-w-[46rem] grid-cols-[12rem_minmax(0,1fr)_16rem] grid-rows-[minmax(0,1fr)]'

export const DESIGN_SYSTEM_EDITOR_PANELS_RAIL_CLASS: string = 'bg-card border-r'

export const DESIGN_SYSTEM_EDITOR_PANELS_INSPECTOR_CLASS: string = 'bg-card border-l'

export const DESIGN_SYSTEM_EDITOR_PANELS_OUTLINE_LABEL: string = 'Outline of the email'

export const DESIGN_SYSTEM_EDITOR_PANELS_OUTLINE_HINT: string =
  'The canvas goes here. This outline shows the same blocks, so every change on either side is visible.'

export const DESIGN_SYSTEM_EDITOR_PANELS_EMPTY: string = 'No blocks yet. Add one from the left.'

export const DESIGN_SYSTEM_EDITOR_PANELS_VARIABLES: string[] = ['FIRST_NAME', 'PLAN']

export const DESIGN_SYSTEM_EDITOR_PANELS_PREVIEW: string = 'Your account is ready, {{FIRST_NAME}}.'

export const DESIGN_SYSTEM_EDITOR_PANELS_PAGE: DashboardDesignStyle = {
  backgroundColor: '#f4f4f5',
  maxWidth: '600px',
  padding: '24px',
  fontFamily: 'Arial, Helvetica, sans-serif',
  fontSize: '15px',
  lineHeight: '24px',
  color: '#18181b',
}

export const DESIGN_SYSTEM_EDITOR_PANELS_SELECTED: string = 'sample-button'

export const DESIGN_SYSTEM_EDITOR_PANELS_BODY: DashboardDesignBlock[] = [
  {
    kind: DASHBOARD_DESIGN_KINDS.CONTAINER,
    id: 'sample-card',
    style: { backgroundColor: '#ffffff', padding: '32px', borderRadius: '8px' },
    children: [
      {
        kind: DASHBOARD_DESIGN_KINDS.HEADING,
        id: 'sample-title',
        as: DASHBOARD_DESIGN_HEADINGS.H1,
        text: 'Welcome, {{FIRST_NAME}}',
        style: { fontSize: '26px', lineHeight: '32px', margin: '0 0 12px' },
      },
      {
        kind: DASHBOARD_DESIGN_KINDS.TEXT,
        id: 'sample-lead',
        text: 'Your account is ready. Here is what to do first.',
        style: { margin: '0 0 20px' },
      },
      {
        kind: DASHBOARD_DESIGN_KINDS.IMG,
        id: 'sample-image',
        src: DASHBOARD_DESIGN_NEW_IMAGE,
        alt: 'The dashboard',
        width: '536',
      },
      {
        kind: DASHBOARD_DESIGN_KINDS.BUTTON,
        id: 'sample-button',
        text: 'Open your dashboard',
        href: DASHBOARD_DESIGN_NEW_HREF,
        style: {
          backgroundColor: '#111111',
          color: '#ffffff',
          padding: '12px 20px',
          borderRadius: '6px',
        },
        dark: { backgroundColor: '#fafafa', color: '#111111' },
        className: 'cta',
      },
      {
        kind: DASHBOARD_DESIGN_KINDS.HTML,
        id: 'sample-code',
        text: '<table width="100%">\n  <tr>\n    <td>Order {{ORDER}}</td>\n    <td align="right">Paid</td>\n  </tr>\n</table>',
      },
      {
        kind: DASHBOARD_DESIGN_KINDS.TEXT,
        id: 'sample-desktop',
        only: DASHBOARD_DESIGN_DEVICES.DESKTOP,
        text: 'Shown on desktop only.',
        style: { margin: '16px 0 0' },
      },
      { kind: DASHBOARD_DESIGN_KINDS.HR, id: 'sample-rule', style: { margin: '24px 0' } },
      {
        kind: DASHBOARD_DESIGN_KINDS.ROW,
        id: 'sample-row',
        stack: true,
        children: [
          {
            kind: DASHBOARD_DESIGN_KINDS.COLUMN,
            id: 'sample-left',
            width: '50%',
            valign: DASHBOARD_DESIGN_VALIGNS.TOP,
            style: { paddingRight: '12px' },
            children: [
              {
                kind: DASHBOARD_DESIGN_KINDS.HEADING,
                id: 'sample-plan-title',
                as: DASHBOARD_DESIGN_HEADINGS.H3,
                text: 'Your plan',
                style: { fontSize: '16px', margin: '0 0 4px' },
              },
              {
                kind: DASHBOARD_DESIGN_KINDS.TEXT,
                id: 'sample-plan',
                text: 'You are on {{PLAN}}.',
                style: { margin: '0' },
              },
            ],
          },
          {
            kind: DASHBOARD_DESIGN_KINDS.COLUMN,
            id: 'sample-right',
            width: '50%',
            valign: DASHBOARD_DESIGN_VALIGNS.TOP,
            style: { paddingLeft: '12px' },
            children: [
              {
                kind: DASHBOARD_DESIGN_KINDS.HEADING,
                id: 'sample-next-title',
                as: DASHBOARD_DESIGN_HEADINGS.H3,
                text: 'Next step',
                style: { fontSize: '16px', margin: '0 0 4px' },
              },
              {
                kind: DASHBOARD_DESIGN_KINDS.LINK,
                id: 'sample-guide',
                text: 'Read the guide',
                href: DASHBOARD_DESIGN_NEW_HREF,
              },
            ],
          },
        ],
      },
    ],
  },
  {
    kind: DASHBOARD_DESIGN_KINDS.SECTION,
    id: 'sample-footer',
    style: { padding: '24px', textAlign: 'center' },
    children: [
      {
        kind: DASHBOARD_DESIGN_KINDS.TEXT,
        id: 'sample-why',
        text: 'You are getting this email because you signed up.',
        style: { fontSize: '12px', color: '#6b7280', margin: '0 0 4px' },
      },
      {
        kind: DASHBOARD_DESIGN_KINDS.LINK,
        id: 'sample-unsubscribe',
        text: DASHBOARD_UNSUBSCRIBE_LABEL,
        href: DASHBOARD_UNSUBSCRIBE_SLOT,
        style: { fontSize: '12px', color: '#6b7280' },
      },
    ],
  },
]
