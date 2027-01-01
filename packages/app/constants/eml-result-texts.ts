import type { EmlResultText } from '@/types/types/eml'
import { m } from '@repo/messages/paraglide/messages'

export const EML_RESULT_TEXTS: ReadonlyMap<string, EmlResultText> = new Map<string, EmlResultText>([
  ['spf=pass', (domain) => m['site.tools.emlViewer.results.spfPass']({ domain })],
  ['spf=fail', (domain) => m['site.tools.emlViewer.results.spfFail']({ domain })],
  ['spf=softfail', (domain) => m['site.tools.emlViewer.results.spfSoftfail']({ domain })],
  ['spf=neutral', (domain) => m['site.tools.emlViewer.results.spfNeutral']({ domain })],
  ['spf=none', (domain) => m['site.tools.emlViewer.results.spfNone']({ domain })],
  ['spf=temperror', () => m['site.tools.emlViewer.results.spfTemperror']()],
  ['spf=permerror', (domain) => m['site.tools.emlViewer.results.spfPermerror']({ domain })],
  ['dkim=pass', (domain) => m['site.tools.emlViewer.results.dkimPass']({ domain })],
  ['dkim=fail', (domain) => m['site.tools.emlViewer.results.dkimFail']({ domain })],
  ['dkim=policy', (domain) => m['site.tools.emlViewer.results.dkimPolicy']({ domain })],
  ['dkim=neutral', () => m['site.tools.emlViewer.results.dkimNeutral']()],
  ['dkim=none', () => m['site.tools.emlViewer.results.dkimNone']()],
  ['dkim=temperror', () => m['site.tools.emlViewer.results.dkimTemperror']()],
  ['dkim=permerror', () => m['site.tools.emlViewer.results.dkimPermerror']()],
  ['dmarc=pass', (domain) => m['site.tools.emlViewer.results.dmarcPass']({ domain })],
  ['dmarc=fail', (domain) => m['site.tools.emlViewer.results.dmarcFail']({ domain })],
  ['dmarc=none', (domain) => m['site.tools.emlViewer.results.dmarcNone']({ domain })],
  [
    'dmarc=bestguesspass',
    (domain) => m['site.tools.emlViewer.results.dmarcBestguesspass']({ domain }),
  ],
  ['dmarc=temperror', () => m['site.tools.emlViewer.results.dmarcTemperror']()],
  ['dmarc=permerror', (domain) => m['site.tools.emlViewer.results.dmarcPermerror']({ domain })],
])

export const EML_METHOD_TEXTS: ReadonlyMap<string, () => string> = new Map<string, () => string>([
  ['arc', () => m['site.tools.emlViewer.results.arc']()],
  ['compauth', () => m['site.tools.emlViewer.results.compauth']()],
  ['iprev', () => m['site.tools.emlViewer.results.iprev']()],
  ['auth', () => m['site.tools.emlViewer.results.auth']()],
])
