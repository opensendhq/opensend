import type {
  DesignSystemMediaAttachment,
  DesignSystemMediaPhoto,
} from '@/types/interfaces/design-system-media'

export const DESIGN_SYSTEM_MEDIA_PHOTO_SVG: string = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 640">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#1e3a8a"/>
      <stop offset="0.62" stop-color="#f59e0b"/>
      <stop offset="1" stop-color="#fde68a"/>
    </linearGradient>
  </defs>
  <rect width="960" height="640" fill="url(#sky)"/>
  <circle cx="660" cy="330" r="70" fill="#fff7ed"/>
  <path d="M0 470 240 300l170 120 130-90 420 250v60H0z" fill="#1f2937"/>
  <path d="M0 540 300 420l260 110 160-60 240 90v80H0z" fill="#111827"/>
</svg>`

export const DESIGN_SYSTEM_MEDIA_PHOTO_URL: string = `data:image/svg+xml,${encodeURIComponent(
  DESIGN_SYSTEM_MEDIA_PHOTO_SVG,
)}`

export const DESIGN_SYSTEM_MEDIA_PHOTO: DesignSystemMediaPhoto = {
  name: 'sample-photo.png',
  type: 'image/png',
  width: 960,
  height: 640,
}

export const DESIGN_SYSTEM_MEDIA_MARK_SVG: string = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="14" fill="#3b9eff"/>
  <path d="M14 22h36v20H14z M14 24l18 12 18-12" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>
</svg>`

export const DESIGN_SYSTEM_MEDIA_MARK_URL: string = `data:image/svg+xml,${encodeURIComponent(
  DESIGN_SYSTEM_MEDIA_MARK_SVG,
)}`

const DESIGN_SYSTEM_MEDIA_CSV: string = `email,name
ada@example.com,Ada Lovelace
grace@example.com,Grace Hopper
linus@example.org,Linus Torvalds
`

export const DESIGN_SYSTEM_MEDIA_ATTACHMENTS = (): DesignSystemMediaAttachment[] => {
  const contacts = new File([DESIGN_SYSTEM_MEDIA_CSV], 'contacts.csv', { type: 'text/csv' })
  const photo = new File([DESIGN_SYSTEM_MEDIA_PHOTO_SVG], 'header-image.svg', {
    type: 'image/svg+xml',
  })
  return [
    { id: 'receipt', name: 'receipt-november.pdf', size: 184_320, file: null },
    { id: 'contacts', name: contacts.name, size: contacts.size, file: contacts },
    { id: 'photo', name: photo.name, size: photo.size, file: photo },
  ]
}

export const DESIGN_SYSTEM_MEDIA_READ_ONLY: DesignSystemMediaAttachment[] = [
  { id: 'order', name: 'purchase-order-2041.pdf', size: 96_256, file: null },
  {
    id: 'report',
    name: 'delivery-report-for-the-third-quarter-with-every-bounce.docx',
    size: 2_480_000,
    file: null,
  },
]

export const DESIGN_SYSTEM_MEDIA_EMAIL_HTML: string = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
  <tr>
    <td style="padding-bottom:16px">
      <img src="${DESIGN_SYSTEM_MEDIA_MARK_URL}" width="32" height="32" alt="Example">
    </td>
  </tr>
  <tr>
    <td>
      <h1 style="margin:0 0 8px;font-size:20px;line-height:28px">Your receipt for November</h1>
      <p style="margin:0 0 16px;color:#4b5563">Hi Grace, thanks for your order. This is what we charged to the card ending in 4242.</p>
      <table width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #e5e7eb">
        <tr>
          <td style="padding:10px 0;border-bottom:1px solid #e5e7eb">Monthly plan</td>
          <td align="right" style="padding:10px 0;border-bottom:1px solid #e5e7eb">20.00</td>
        </tr>
        <tr>
          <td style="padding:10px 0;border-bottom:1px solid #e5e7eb">4,210 extra emails</td>
          <td align="right" style="padding:10px 0;border-bottom:1px solid #e5e7eb">1.89</td>
        </tr>
        <tr>
          <td style="padding:10px 0;font-weight:600">Total</td>
          <td align="right" style="padding:10px 0;font-weight:600">21.89</td>
        </tr>
      </table>
      <p style="margin:16px 0"><a href="https://example.com/invoices/in_2041" style="color:#2563eb">View the invoice</a></p>
      <img src="https://example.com/open.gif" width="1" height="1" alt="">
      <script>document.title = 'tracked'</script>
      <p style="margin:0;font-size:12px;color:#6b7280">Example Inc, 1 Main Street. <a href="https://example.com/unsubscribe" style="color:#6b7280">Unsubscribe</a></p>
    </td>
  </tr>
</table>`

export const DESIGN_SYSTEM_MEDIA_EMAIL_SOURCE: string = `<a href="https://example.com/invoices/in_2041">View the invoice</a>
<img src="https://example.com/open.gif" width="1" height="1" alt="">
<script>document.title = 'tracked'</script>`
