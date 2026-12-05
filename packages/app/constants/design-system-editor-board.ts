export const DESIGN_SYSTEM_EDITOR_BOARD_TITLE: string = 'Preview board'

export const DESIGN_SYSTEM_EDITOR_BOARD_NOTE: string =
  '<EmailPreviewBoard devices schemes view onViewChange note> one frame per device and scheme'

export const DESIGN_SYSTEM_EDITOR_BOARD_HINT: string =
  'A sample with its own dark rules and phone rules'

export const DESIGN_SYSTEM_EDITOR_BOARD_BAR_CLASS: string =
  'flex flex-wrap items-center gap-2 border-b px-3 py-2'

export const DESIGN_SYSTEM_EDITOR_BOARD_CLASS: string = 'h-[500px]'

export const DESIGN_SYSTEM_EDITOR_BOARD_LABEL: string = 'Preview of the sample'

export const DESIGN_SYSTEM_EDITOR_BOARD_SUBJECT: string = 'Your order is on its way'

export const DESIGN_SYSTEM_EDITOR_BOARD_FROM: string = 'Northwind Supply <orders@mail.example.com>'

export const DESIGN_SYSTEM_EDITOR_BOARD_HTML: string = `<html><head><meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark"><style>
body{margin:0;padding:24px 12px;background:#f4f4f5;color:#18181b;font-family:Helvetica,Arial,sans-serif}
.card{max-width:520px;margin:0 auto;padding:32px;background:#ffffff;border:1px solid #e4e4e7;border-radius:12px}
h1{margin:0 0 12px;font-size:24px;line-height:32px}
p{margin:0 0 16px;font-size:15px;line-height:24px;color:#52525b}
.button{display:inline-block;padding:12px 20px;border-radius:8px;background:#18181b;color:#ffffff;font-size:14px;font-weight:600}
.meta{margin:24px 0 0;font-size:13px;color:#71717a}
@media (max-width: 600px){.card{padding:20px}h1{font-size:20px;line-height:28px}.button{display:block;text-align:center}}
@media (prefers-color-scheme: dark){body{background:#09090b;color:#fafafa}.card{background:#18181b;border-color:#27272a}p{color:#a1a1aa}.button{background:#fafafa;color:#18181b}.meta{color:#71717a}}
</style></head><body><div class="card"><h1>Your order is on its way</h1><p>Hi Ada, thanks for your order. We packed it this morning and the carrier has it now.</p><span class="button">Track the parcel</span><p class="meta">Order 37659. It arrives in 3 to 5 business days.</p></div></body></html>`
