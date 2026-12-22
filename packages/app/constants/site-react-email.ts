import type { HomepageFact } from '@/types/interfaces/homepage'
import { Code, ImageSquare, Stack, TextT } from '@phosphor-icons/react'
import { PRODUCT_CLASS, PRODUCT_NAME, PRODUCT_PACKAGE, PRODUCT_SLUG } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'
import type { FaqEntry } from '@repo/ui/types/interfaces/ui'

export const SITE_REACT_EMAIL_MARK: string = 'react-email'

export const SITE_REACT_EMAIL_SEND: string = [
  "import { render } from '@react-email/render'",
  `import { ${PRODUCT_CLASS} } from '${PRODUCT_PACKAGE}'`,
  "import { Welcome } from './emails/welcome'",
  '',
  `const ${PRODUCT_SLUG} = new ${PRODUCT_CLASS}()`,
  '',
  'const html = await render(<Welcome name="Ada" />)',
  '',
  `await ${PRODUCT_SLUG}.emails.send({`,
  "  from: 'Acme <hello@mail.example.com>',",
  "  to: 'ada@example.com',",
  "  subject: 'Welcome to Acme',",
  '  html,',
  '})',
].join('\n')

export const SITE_REACT_EMAIL_KEEP: string = [
  'const html = await render(<Welcome name="{{NAME}}" />)',
  '',
  `const template = await ${PRODUCT_SLUG}.templates.create({`,
  "  name: 'Welcome',",
  "  subject: 'Welcome, {{NAME}}',",
  '  html,',
  '})',
].join('\n')

export const SITE_REACT_EMAIL_BLOCKS: HomepageFact[] = [
  {
    id: 'hold',
    icon: Stack,
    title: () => m['site.reactEmail.blockHoldTitle'](),
    line: () => m['site.reactEmail.blockHoldLine'](),
  },
  {
    id: 'text',
    icon: TextT,
    title: () => m['site.reactEmail.blockTextTitle'](),
    line: () => m['site.reactEmail.blockTextLine'](),
  },
  {
    id: 'draw',
    icon: ImageSquare,
    title: () => m['site.reactEmail.blockDrawTitle'](),
    line: () => m['site.reactEmail.blockDrawLine'](),
  },
  {
    id: 'own',
    icon: Code,
    title: () => m['site.reactEmail.blockOwnTitle'](),
    line: () => m['site.reactEmail.blockOwnLine'](),
  },
]

export const SITE_REACT_EMAIL_QUESTIONS = (): FaqEntry[] => [
  { q: m['site.reactEmail.questionReact'](), a: m['site.reactEmail.answerReact']() },
  { q: m['site.reactEmail.questionDirect'](), a: m['site.reactEmail.answerDirect']() },
  { q: m['site.reactEmail.questionBlocks'](), a: m['site.reactEmail.answerBlocks']() },
  { q: m['site.reactEmail.questionApps'](), a: m['site.reactEmail.answerApps']() },
  {
    q: m['site.reactEmail.questionPart']({ product: PRODUCT_NAME }),
    a: m['site.reactEmail.answerPart']({ product: PRODUCT_NAME }),
  },
]
