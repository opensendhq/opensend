import type {
  DesignSystemEditorCanvasChip,
  DesignSystemEditorCanvasWidths,
} from '@/types/interfaces/design-system-editor-canvas'
import type { DesignSystemEditorCanvasWidth } from '@/types/types/design-system-editor-canvas'
import {
  Columns,
  CursorClick,
  Desktop,
  DeviceMobile,
  Image as ImageIcon,
  Minus,
  Rows,
  TextH,
  TextT,
} from '@phosphor-icons/react'
import { DASHBOARD_DESIGN_KINDS } from '@repo/api/constants/dashboard-design'
import type { DashboardDesignBlock } from '@repo/api/types/interfaces/dashboard-design'
import type {
  DashboardDesignKind,
  DashboardDesignStyle,
} from '@repo/api/types/types/dashboard-design'
import type { SegmentedTabItem } from '@repo/ui/types/types/ui'

export const DESIGN_SYSTEM_EDITOR_CANVAS_WIDTHS: DesignSystemEditorCanvasWidths = {
  DESKTOP: 'desktop',
  PHONE: 'phone',
}

export const DESIGN_SYSTEM_EDITOR_CANVAS_WIDTH_ITEMS: SegmentedTabItem<DesignSystemEditorCanvasWidth>[] =
  [
    { value: DESIGN_SYSTEM_EDITOR_CANVAS_WIDTHS.DESKTOP, label: 'Desktop', icon: Desktop },
    { value: DESIGN_SYSTEM_EDITOR_CANVAS_WIDTHS.PHONE, label: 'Phone', icon: DeviceMobile },
  ]

export const DESIGN_SYSTEM_EDITOR_CANVAS_PHONE: number = 390

export const DESIGN_SYSTEM_EDITOR_CANVAS_CLASS: string = 'h-[620px]'

export const DESIGN_SYSTEM_EDITOR_CANVAS_BAR_CLASS: string =
  'flex flex-wrap items-center gap-2 border-b px-3 py-2'

export const DESIGN_SYSTEM_EDITOR_CANVAS_NOTE: string =
  '<DashboardDesignCanvas html body selectedId onSelect onChange stale revision width>'

export const DESIGN_SYSTEM_EDITOR_CANVAS_USES: string[] = [
  'scroll-fade',
  'dropdown-menu',
  'button',
  'kbd',
]

export const DESIGN_SYSTEM_EDITOR_CANVAS_NOTHING: string = 'Nothing selected'

export const DESIGN_SYSTEM_EDITOR_CANVAS_DRAG: string = 'Drag onto the email'

export const DESIGN_SYSTEM_EDITOR_CANVAS_CHIPS: DesignSystemEditorCanvasChip[] = [
  { id: 'text', label: 'Text', icon: TextT, kind: DASHBOARD_DESIGN_KINDS.TEXT },
  { id: 'heading', label: 'Heading', icon: TextH, kind: DASHBOARD_DESIGN_KINDS.HEADING },
  { id: 'button', label: 'Button', icon: CursorClick, kind: DASHBOARD_DESIGN_KINDS.BUTTON },
  { id: 'image', label: 'Image', icon: ImageIcon, kind: DASHBOARD_DESIGN_KINDS.IMG },
  { id: 'divider', label: 'Divider', icon: Minus, kind: DASHBOARD_DESIGN_KINDS.HR },
  {
    id: 'columns',
    label: 'Two columns',
    icon: Rows,
    kind: DASHBOARD_DESIGN_KINDS.ROW,
    columns: 2,
  },
  { id: 'column', label: 'Column', icon: Columns, kind: DASHBOARD_DESIGN_KINDS.COLUMN },
]

export const DESIGN_SYSTEM_EDITOR_CANVAS_PAGE: DashboardDesignStyle = {
  backgroundColor: '#f4f4f5',
  maxWidth: '600px',
  fontFamily: 'Helvetica, Arial, sans-serif',
  fontSize: '15px',
  lineHeight: '24px',
  padding: '24px 12px',
}

export const DESIGN_SYSTEM_EDITOR_CANVAS_BODY: DashboardDesignBlock[] = [
  {
    kind: DASHBOARD_DESIGN_KINDS.CONTAINER,
    id: 'card',
    style: {
      backgroundColor: '#ffffff',
      maxWidth: '600px',
      padding: '32px',
      borderRadius: '8px',
    },
    children: [
      {
        kind: DASHBOARD_DESIGN_KINDS.SECTION,
        id: 'intro',
        children: [
          {
            kind: DASHBOARD_DESIGN_KINDS.HEADING,
            id: 'title',
            as: 'h1',
            text: 'Your order is on its way',
            style: { fontSize: '24px', lineHeight: '32px', margin: '0 0 12px' },
          },
          {
            kind: DASHBOARD_DESIGN_KINDS.TEXT,
            id: 'hello',
            text: 'Hi {{NAME}}, thanks for your order. We packed it this morning.',
          },
          {
            kind: DASHBOARD_DESIGN_KINDS.BUTTON,
            id: 'track',
            text: 'Track the parcel',
            href: '{{TRACKING_URL}}',
            style: {
              backgroundColor: '#18181b',
              color: '#ffffff',
              padding: '12px 20px',
              borderRadius: '6px',
              fontSize: '14px',
            },
          },
        ],
      },
      {
        kind: DASHBOARD_DESIGN_KINDS.IMG,
        id: 'photo',
        src: 'https://example.com/image.png',
        alt: 'The parcel',
        width: 536,
        height: 180,
      },
      {
        kind: DASHBOARD_DESIGN_KINDS.ROW,
        id: 'facts',
        children: [
          {
            kind: DASHBOARD_DESIGN_KINDS.COLUMN,
            id: 'fact-order',
            style: { padding: '0 8px 0 0' },
            children: [{ kind: DASHBOARD_DESIGN_KINDS.TEXT, id: 'order', text: 'Order\n#1042' }],
          },
          {
            kind: DASHBOARD_DESIGN_KINDS.COLUMN,
            id: 'fact-day',
            style: { padding: '0 0 0 8px' },
            children: [{ kind: DASHBOARD_DESIGN_KINDS.TEXT, id: 'day', text: 'Arrives\nFriday' }],
          },
        ],
      },
      { kind: DASHBOARD_DESIGN_KINDS.HR, id: 'rule' },
      {
        kind: DASHBOARD_DESIGN_KINDS.TEXT,
        id: 'help',
        text: 'Questions? Reply to this email.',
        style: { color: '#71717a', fontSize: '13px' },
      },
      {
        kind: DASHBOARD_DESIGN_KINDS.LINK,
        id: 'browser',
        text: 'View it in the browser',
        href: 'https://example.com/orders/1042',
      },
    ],
  },
]

export const DESIGN_SYSTEM_EDITOR_CANVAS_HTML: string =
  '<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd"><html dir="ltr" lang="en"><head><meta content="text/html; charset=UTF-8" http-equiv="Content-Type"/><meta name="x-apple-disable-message-reformatting"/></head><body style="background-color:#f4f4f5"><table align="center" width="100%" border="0" cellPadding="0" cellSpacing="0" role="presentation" data-page="" style="margin:0 auto;background-color:#f4f4f5;max-width:600px;font-family:Helvetica, Arial, sans-serif;font-size:15px;line-height:24px;padding:24px 12px"><tbody><tr><td><table align="center" width="100%" data-block="card" border="0" cellPadding="0" cellSpacing="0" role="presentation" style="max-width:600px;background-color:#ffffff;padding:32px;border-radius:8px"><tbody><tr style="width:100%"><td><table align="center" width="100%" border="0" cellPadding="0" cellSpacing="0" role="presentation" data-block="intro"><tbody><tr><td><h1 data-block="title" style="font-family:Helvetica, Arial, sans-serif;font-size:24px;line-height:32px;margin:0 0 12px">Your order is on its way</h1><p data-block="hello" style="font-size:15px;line-height:24px;font-family:Helvetica, Arial, sans-serif;margin-top:16px;margin-bottom:16px">Hi <span data-variable="NAME">{{NAME}}</span>, thanks for your order. We packed it this morning.</p><a href="{{TRACKING_URL}}" data-block="track" style="line-height:100%;text-decoration:none;display:inline-block;max-width:100%;mso-padding-alt:0px;font-family:Helvetica, Arial, sans-serif;background-color:#18181b;color:#ffffff;padding:12px 20px 12px 20px;border-radius:6px;font-size:14px" target="_blank"><span><!--[if mso]><i style="mso-font-width:500%;mso-text-raise:18" hidden>&#8202;&#8202;</i><![endif]--></span><span style="max-width:100%;display:inline-block;line-height:120%;mso-padding-alt:0px;mso-text-raise:9px">Track the parcel</span><span><!--[if mso]><i style="mso-font-width:500%" hidden>&#8202;&#8202;&#8203;</i><![endif]--></span></a></td></tr></tbody></table><img data-block="photo" alt="The parcel" height="180" src="https://example.com/image.png" style="display:block;outline:none;border:none;text-decoration:none" width="536"/><table align="center" width="100%" border="0" cellPadding="0" cellSpacing="0" role="presentation" data-block="facts"><tbody style="width:100%"><tr style="width:100%"><td data-block="fact-order" data-id="__react-email-column" style="padding:0 8px 0 0"><p data-block="order" style="font-size:15px;line-height:24px;font-family:Helvetica, Arial, sans-serif;margin-top:16px;margin-bottom:16px">Order<br/>#1042</p></td><td data-block="fact-day" data-id="__react-email-column" style="padding:0 0 0 8px"><p data-block="day" style="font-size:15px;line-height:24px;font-family:Helvetica, Arial, sans-serif;margin-top:16px;margin-bottom:16px">Arrives<br/>Friday</p></td></tr></tbody></table><hr data-block="rule" style="width:100%;border:none;border-top:1px solid #eaeaea"/><p data-block="help" style="font-size:13px;line-height:24px;font-family:Helvetica, Arial, sans-serif;color:#71717a;margin-top:16px;margin-bottom:16px">Questions? Reply to this email.</p><a href="https://example.com/orders/1042" data-block="browser" style="color:#067df7;text-decoration-line:none;font-family:Helvetica, Arial, sans-serif" target="_blank">View it in the browser</a></td></tr></tbody></table></td></tr></tbody></table></body></html>'

export const DESIGN_SYSTEM_EDITOR_CANVAS_TABLE: string =
  'align="center" width="100%" border="0" cellpadding="0" cellspacing="0" role="presentation"'

export const DESIGN_SYSTEM_EDITOR_CANVAS_FULL: string = ' style="width:100%"'

export const DESIGN_SYSTEM_EDITOR_CANVAS_LABEL: string =
  'max-width:100%;display:inline-block;line-height:120%'

export const DESIGN_SYSTEM_EDITOR_CANVAS_BASE: Partial<
  Record<DashboardDesignKind, DashboardDesignStyle>
> = {
  [DASHBOARD_DESIGN_KINDS.CONTAINER]: { maxWidth: '37.5em' },
  [DASHBOARD_DESIGN_KINDS.TEXT]: {
    fontSize: '14px',
    lineHeight: '24px',
    marginTop: '16px',
    marginBottom: '16px',
  },
  [DASHBOARD_DESIGN_KINDS.BUTTON]: {
    lineHeight: '100%',
    textDecoration: 'none',
    display: 'inline-block',
    maxWidth: '100%',
  },
  [DASHBOARD_DESIGN_KINDS.LINK]: { color: '#067df7', textDecorationLine: 'none' },
  [DASHBOARD_DESIGN_KINDS.IMG]: {
    display: 'block',
    outline: 'none',
    border: 'none',
    textDecoration: 'none',
  },
  [DASHBOARD_DESIGN_KINDS.HR]: {
    width: '100%',
    border: 'none',
    borderTop: '1px solid #eaeaea',
  },
}

export const DESIGN_SYSTEM_EDITOR_CANVAS_TYPE: string[] = ['fontSize', 'lineHeight', 'fontFamily']

export const DESIGN_SYSTEM_EDITOR_CANVAS_UNITLESS: string[] = [
  'lineHeight',
  'fontWeight',
  'opacity',
]

export const DESIGN_SYSTEM_EDITOR_CANVAS_ESCAPED: RegExp = /[&<>"]/g

export const DESIGN_SYSTEM_EDITOR_CANVAS_ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
}
