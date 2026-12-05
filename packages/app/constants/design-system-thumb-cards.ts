import type { DesignSystemThumbPick } from '@/types/interfaces/design-system'

export const DESIGN_SYSTEM_THUMB_HTML: string = [
  '<body style="margin:0;background-color:#f4f4f7;font-family:Helvetica,Arial,sans-serif">',
  '<div style="max-width:560px;margin:32px auto;padding:40px;border-radius:12px;background-color:#ffffff">',
  '<p style="margin:0 0 24px;font-weight:600">Acme</p>',
  '<h1 style="margin:0 0 12px;font-size:24px">Your order is on the way</h1>',
  '<p style="margin:0 0 24px;line-height:24px;color:#3c3c43">Order 1042 has left the warehouse and is with the carrier.</p>',
  '<a style="display:inline-block;padding:13px 24px;border-radius:8px;background-color:#111111;color:#ffffff;font-weight:600">Track this shipment</a>',
  '</div>',
  '</body>',
].join('')

export const DESIGN_SYSTEM_THUMB_PICKS: DesignSystemThumbPick[] = [
  {
    id: 'picked',
    name: 'Order shipped',
    detail: 'The picked card: a ring, and the real message scaled to the card.',
    selected: true,
    html: DESIGN_SYSTEM_THUMB_HTML,
  },
  {
    id: 'loading',
    name: 'Receipt',
    detail: 'A card that can be picked, with the bars it shows while its message loads.',
    selected: false,
  },
]
