import { DOCS_MOVE_HEADS } from '@/constants/docs-move-heads'
import { DOCS_PAGE_CUSTOMER_IO } from '@/constants/docs-pages-customer-io'
import type { SiteMove } from '@/types/interfaces/site-move'
import { Code, FileCode } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'

export const SITE_MOVE_CUSTOMER_IO: SiteMove = {
  head: DOCS_MOVE_HEADS.CUSTOMER_IO,
  page: DOCS_PAGE_CUSTOMER_IO,
  before: 'customer-io-before.mjs',
  after: 'customer-io-after.mjs',
  scripts: ['customer-io-suppressions.mjs', 'customer-io-people.mjs', 'customer-io-templates.mjs'],
  lead: () => m['site.moveCustomerIo.heroLead'](),
  rest: () => m['site.moveCustomerIo.heroRest'](),
  facts: [
    {
      id: 'calls',
      icon: Code,
      title: () => m['site.moveCustomerIo.factCallsTitle'](),
      line: () => m['site.moveCustomerIo.factCallsLine'](),
    },
    {
      id: 'scripts',
      icon: FileCode,
      title: () => m['site.moveCustomerIo.factScriptsTitle'](),
      line: () => m['site.moveCustomerIo.factScriptsLine'](),
    },
  ],
  questions: () => [
    { q: m['site.moveCustomerIo.questionAutomations'](), a: m['site.moveCustomerIo.answerAutomations']() },
    { q: m['site.moveCustomerIo.questionBoth'](), a: m['site.moveCustomerIo.answerBoth']() },
    { q: m['site.moveCustomerIo.questionChannels'](), a: m['site.moveCustomerIo.answerChannels']() },
  ],
}
