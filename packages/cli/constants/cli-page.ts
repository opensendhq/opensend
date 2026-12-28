import {
  CLI_PAGE_DARK,
  CLI_PAGE_FONT,
  CLI_PAGE_LIGHT,
  CLI_PAGE_MAKER_COLOUR,
  CLI_PAGE_PIXELS,
} from '#cli/constants/cli-page.generated'

export const CLI_PAGE_HASH: string = 'sha256'

export const CLI_PAGE_CLEAN_ADDRESS: string = "history.replaceState(null,'',location.pathname);"

export const CLI_PAGE_SCRIPT: string = `${CLI_PAGE_CLEAN_ADDRESS}${CLI_PAGE_PIXELS}`

export const CLI_PAGE_WAIT_MS: number = 2_000

export const CLI_PAGE_SANS: string =
  "Geist,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif"

export const CLI_PAGE_MONO: string =
  "'Geist Mono',ui-monospace,SFMono-Regular,Menlo,Consolas,'Liberation Mono',monospace"

export const CLI_PAGE_STYLE: string = [
  `@font-face{font-family:Geist;font-weight:100 900;src:url(data:font/woff2;base64,${CLI_PAGE_FONT}) format('woff2')}`,
  `:root{color-scheme:light dark;${CLI_PAGE_LIGHT};--lift:0 12px 32px rgb(0 0 0/.12),0 2px 6px rgb(0 0 0/.06)}`,
  `@media(prefers-color-scheme:dark){:root{${CLI_PAGE_DARK};--lift:0 16px 48px rgb(0 0 0/.6),0 2px 8px rgb(0 0 0/.4)}}`,
  '*{box-sizing:border-box;margin:0;padding:0}',
  `body{display:grid;min-height:100vh;background:var(--page);color:var(--ink);font:400 14px/20px ${CLI_PAGE_SANS};-webkit-font-smoothing:antialiased}`,
  '.side{display:flex;flex-direction:column;min-width:0;padding:24px}',
  '.home{align-self:flex-start;display:flex;flex-direction:column;align-items:flex-end}',
  '.home svg{display:block;height:24px;fill:currentColor}',
  '.home .mark{fill:var(--tone)}',
  '.maker{display:flex;align-items:center;gap:4px;color:var(--muted);font-size:10px;font-weight:500;line-height:12px;letter-spacing:.01em}',
  '.maker svg{height:15px;fill:var(--ink)}',
  `.maker .mark{fill:${CLI_PAGE_MAKER_COLOUR}}`,
  'main{flex:1;display:flex;align-items:center;justify-content:center;padding:40px 0}',
  '.words{width:100%;max-width:360px;overflow-wrap:anywhere}',
  'h1{font-size:24px;font-weight:600;line-height:32px;letter-spacing:-.02em}',
  '.words p{margin-top:8px;color:var(--muted)}',
  'aside{display:none;padding:12px}',
  '.panel{position:relative;isolation:isolate;overflow:hidden;flex:1;display:flex;align-items:center;justify-content:center;padding:40px;border-radius:12px;background:var(--tone)}',
  '.ground{position:absolute;inset:0;z-index:-1;color:rgb(255 255 255/.35)}',
  'canvas{display:block;width:100%;height:100%;pointer-events:none;image-rendering:pixelated}',
  '.card{width:100%;max-width:400px;padding:20px;border:1px solid var(--rule);border-radius:16px;background:var(--card);box-shadow:var(--lift)}',
  'h2{font-size:15px;font-weight:500;line-height:21px}',
  'ul{display:grid;gap:8px;margin-top:16px;list-style:none}',
  'li{display:flex;flex-direction:column;justify-content:center;min-height:62px;padding:8px 14px;border:1px solid var(--rule);border-radius:12px;background:var(--page)}',
  'li p{font-size:13.5px;font-weight:500;line-height:19px}',
  `code{margin-top:2px;color:var(--muted);font:400 13px/18px ${CLI_PAGE_MONO};overflow-wrap:anywhere;user-select:all;-webkit-user-select:all}`,
  '@media(min-width:768px){.side{padding:24px 32px}}',
  '@media(min-width:1024px){body{grid-template-columns:1fr 1fr}aside{display:flex}}',
  '@media(prefers-reduced-motion:no-preference){.card{animation:shown .3s ease-out}@keyframes shown{from{opacity:0}}}',
].join('')

export const CLI_PAGE_RULES: string[] = [
  "default-src 'none'",
  'font-src data:',
  'img-src data:',
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'none'",
]

export const CLI_PAGE_HEADERS: Record<string, string> = {
  'cache-control': 'no-store',
  'referrer-policy': 'no-referrer',
  'x-content-type-options': 'nosniff',
  connection: 'close',
}
