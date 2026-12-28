import {
  DOCS_API_URL,
  DOCS_BASH,
  DOCS_KEY_ENV,
  DOCS_TS,
  DOCS_URL_ENV,
  docsCode,
  docsList,
  docsNote,
  docsText,
  docsView,
  docsWalkthrough,
} from '@/constants/docs'
import { DOCS_VIEWS } from '@/constants/docs-views'
import { docsAnswer, docsExample } from '@/constants/docs-examples'
import { DOCS_HEADS } from '@/constants/docs-heads'
import { DOCS_FACTS } from '@/constants/docs-facts.generated'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import { DOCS_SCENE_MARKS, DOCS_SCENES } from '@/constants/docs-scenes'
import type { DocsPage } from '@/types/interfaces/docs'
import { PRODUCT_KEY_PREFIX, PRODUCT_NAME } from '@repo/api/constants/product-config'
import { siteNpmRelease } from '@/constants/site-changelog-npm'
import { SITE_CHANGELOG_TRACKS } from '@/constants/site-changelog-sets'
import { DOCS_SAMPLE_DOMAINS_CREATE } from '@/constants/docs-samples/domains.generated'
import {
  DOCS_SAMPLE_EMAILS_GET,
  DOCS_SAMPLE_EMAILS_SEND,
} from '@/constants/docs-samples/emails.generated'
import type { DocsBlock } from '@/types/types/docs'
import { FEATURE_TONES } from '@repo/ui/constants/tones'

const startSdkInstall = (): DocsBlock[] =>
  siteNpmRelease(SITE_CHANGELOG_TRACKS.SDK)
    ? [docsCode(DOCS_BASH, `npm install ${DOCS_FACTS.sdk.package}`)]
    : [docsNote('The SDK is not on npm yet: <changelogSdk>its changelog</changelogSdk> says when it is out.')]

export const DOCS_PAGE_START: DocsPage = {
  ...DOCS_HEADS.START,
  sections: [
    {
      id: 'address',
      title: 'One address',
      blocks: [
        docsText(
          `Everything in ${PRODUCT_NAME} goes through one API. On our cloud it is at \`${DOCS_API_URL}\`. On a server of your own it is at the address of that server. The dashboard, the SDK, the command line and agents all call that one address.`,
        ),
      ],
    },
    {
      id: 'key',
      title: 'Make an API key',
      blocks: [
        docsText(
          `Open <dashboardKeys>API keys</dashboardKeys> in the dashboard and make a key. A key starts with \`${PRODUCT_KEY_PREFIX}\` and is shown once, so store it when you make it. Choose a step to see its screen.`,
        ),
        docsWalkthrough(
          'Make an API key in the dashboard',
          FEATURE_TONES.AMBER,
          {
            id: 'open',
            title: 'Open API keys',
            text: 'Open API keys in the sidebar, then press New API key or `N`.',
            scene: DOCS_SCENES.API_KEYS,
            mark: DOCS_SCENE_MARKS.CREATE_KEY,
          },
          {
            id: 'name',
            title: 'Name the key',
            text: 'Name it after the program that will hold it and choose what it may do. Sending access is enough to send email. Then press Enter.',
            scene: DOCS_SCENES.API_KEY_CREATE,
            mark: DOCS_SCENE_MARKS.CREATE_KEY_SUBMIT,
          },
          {
            id: 'copy',
            title: 'Copy the key',
            text: 'The key is shown this once. Copy it and store it where your program reads it.',
            scene: DOCS_SCENES.API_KEY_SHOWN,
            mark: DOCS_SCENE_MARKS.COPY_SECRET,
          },
        ),
        docsText(
          'A key with `full` access may call every method a key can call. A key with `sending` access may only send. <authentication>Authentication</authentication> has the details.',
        ),
      ],
    },
    {
      id: 'environment',
      title: 'Set the address and the key',
      blocks: [
        docsText(
          'Every example in these docs reads two values from the environment. The SDK and the command line read the same two, and call our cloud when no address is set.',
        ),
        docsCode(
          DOCS_BASH,
          `export ${DOCS_URL_ENV}="${DOCS_API_URL}"\nexport ${DOCS_KEY_ENV}="${PRODUCT_KEY_PREFIX}..."`,
        ),
      ],
    },
    {
      id: 'domain',
      title: 'Add a domain',
      blocks: [
        docsText(
          'An email is sent from an address on a domain you have verified. Add the domain, publish the DNS records the answer lists, then ask for them to be checked. <domains>Domains</domains> walks through it. To try the API before the records are in, use a test key: <sandbox>Sandbox</sandbox> shows how.',
        ),
        docsExample(DOCS_SAMPLE_DOMAINS_CREATE),
      ],
    },
    {
      id: 'send',
      title: 'Send an email',
      blocks: [
        docsExample(DOCS_SAMPLE_EMAILS_SEND),
        docsText(
          'The answer is the email as the API keeps it. Its `id` finds it again, and `status` says where it is.',
        ),
        docsAnswer(DOCS_SAMPLE_EMAILS_SEND),
      ],
    },
    {
      id: 'follow',
      title: 'See what happened',
      blocks: [
        docsText(
          'An email moves from `queued` to `sent` and then `delivered`. Read it again to see where it is and what happened on the way.',
        ),
        docsExample(DOCS_SAMPLE_EMAILS_GET),
        docsText(
          'To be told instead of asking, add a <webhooks>webhook</webhooks>: your address gets a signed request for each event.',
        ),
      ],
    },
    {
      id: 'sdk',
      title: 'Use the SDK',
      blocks: [
        docsText(
          'In TypeScript the same request is one call. Every method a key may call is a method of the client, with the same name and the same input.',
        ),
        ...startSdkInstall(),
        docsCode(DOCS_TS, DOCS_INDEX.snippets.firstEmail),
        docsText('<sdk>The SDK page</sdk> covers options, errors and webhooks.'),
        docsText(
          'Each language here has a guide that goes from an empty file to a sent email and a webhook you can check. <quickstarts>Quickstarts</quickstarts> lists the frameworks and platforms as well.',
        ),
        docsView(DOCS_VIEWS.LANGUAGES),
      ],
    },
    {
      id: 'next',
      title: 'Where to go next',
      blocks: [
        docsList(
          '<quickstarts>Quickstarts</quickstarts>: a first email in your language, framework or platform.',
          '<migrate>Migrate</migrate>: what comes along from another service, and the scripts that bring it.',
          '<sending>Sending email</sending>: attachments, templates, scheduling and batches.',
          '<receiving>Receiving email</receiving>: mail that arrives on your domains.',
          '<inboxes>Inboxes</inboxes>: an address your team and your agents answer together.',
          '<webhooks>Webhooks</webhooks>: events, signatures and retries.',
          '<connections>Connect other tools</connections>: n8n, Make, Zapier, sign-in emails and a data warehouse.',
          '<api>The API reference</api>: every method, parameter and answer.',
          '<cli>The command line</cli> and <mcp>MCP for agents</mcp>.',
        ),
      ],
    },
  ],
}
