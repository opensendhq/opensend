import {
  CLI_PAGE_HASH,
  CLI_PAGE_HEADERS,
  CLI_PAGE_RULES,
  CLI_PAGE_SCRIPT,
  CLI_PAGE_STYLE,
} from '#cli/constants/cli-page'
import {
  CLI_PAGE_GROUND,
  CLI_PAGE_ICON,
  CLI_PAGE_LOGO,
  CLI_PAGE_MAKER_LOGO,
} from '#cli/constants/cli-page.generated'
import { CLI_HTML_TYPE } from '#cli/constants/cli'
import { CLI_PAGE_BY, CLI_PAGE_HOME_LABEL } from '#cli/constants/cli-copy'
import type { CliPageCopy, CliPageStep } from '#cli/types/interfaces/cli-page'
import { productTitle } from '@repo/api/constants/product-config'
import { createHash } from 'node:crypto'

const allowed = (text: string): string =>
  `'${CLI_PAGE_HASH}-${createHash(CLI_PAGE_HASH).update(text).digest('base64')}'`

export const callbackHeaders = (): Record<string, string> => ({
  ...CLI_PAGE_HEADERS,
  'content-type': CLI_HTML_TYPE,
  'content-security-policy': [
    ...CLI_PAGE_RULES,
    `style-src ${allowed(CLI_PAGE_STYLE)}`,
    `script-src ${allowed(CLI_PAGE_SCRIPT)}`,
  ].join('; '),
})

const stepOf = ({ label, command }: CliPageStep): string =>
  `<li><p>${label}</p><code>${command}</code></li>`

export const callbackPage = (copy: CliPageCopy): string =>
  [
    '<!doctype html><html lang="en"><head><meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    `<title>${productTitle(copy.title)}</title>`,
    `<link rel="icon" href="${CLI_PAGE_ICON}">`,
    `<style>${CLI_PAGE_STYLE}</style></head><body>`,
    `<div class="side"><div class="home" role="img" aria-label="${CLI_PAGE_HOME_LABEL}">`,
    `${CLI_PAGE_LOGO}<span class="maker">${CLI_PAGE_BY}${CLI_PAGE_MAKER_LOGO}</span></div>`,
    `<main><div class="words"><h1>${copy.heading}</h1><p>${copy.line}</p></div></main></div>`,
    `<aside><div class="panel"><div class="ground">${CLI_PAGE_GROUND}</div>`,
    `<section class="card"><h2>${copy.next}</h2><ul>${copy.steps.map(stepOf).join('')}</ul></section>`,
    `</div></aside><script>${CLI_PAGE_SCRIPT}</script></body></html>`,
  ].join('')
