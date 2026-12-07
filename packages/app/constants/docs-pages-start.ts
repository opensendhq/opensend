import {
  DOCS_API_URL,
  DOCS_BASH,
  DOCS_HTTP,
  DOCS_KEY_ENV,
  DOCS_TS,
  DOCS_URL_ENV,
  DOCS_VIEWS,
  docsAnswer,
  docsCode,
  docsExample,
  docsList,
  docsNote,
  docsText,
  docsView,
} from '@/constants/docs'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import type { DocsPage } from '@/types/interfaces/docs'
import { PRODUCT_KEY_PREFIX, PRODUCT_NAME } from '@repo/api/constants/product-config'
import { DASHBOARD_BACKUP_CODE_COUNT } from '@repo/api/constants/dashboard-two-factor'
import { siteNpmRelease } from '@/constants/site-changelog-npm'
import { SITE_CHANGELOG_TRACKS } from '@/constants/site-changelog-sets'
import type { DocsBlock } from '@/types/types/docs'

const startSdkInstall = (): DocsBlock[] =>
  siteNpmRelease(SITE_CHANGELOG_TRACKS.SDK)
    ? [docsCode(DOCS_BASH, `npm install ${DOCS_INDEX.sdk.package}`)]
    : [docsNote('The SDK is not on npm yet: <changelogSdk>its changelog</changelogSdk> says when it is out.')]

export const DOCS_PAGE_START: DocsPage = {
  slug: '',
  title: 'Getting started',
  lede: 'Send your first email with a key, a domain and one request.',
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
          `Open <dashboardKeys>API keys</dashboardKeys> in the dashboard and make a key. A key starts with \`${PRODUCT_KEY_PREFIX}\` and is shown once, so store it when you make it.`,
        ),
        docsText(
          'A key with `full` access may call every method. A key with `sending` access may only send. <authentication>Authentication</authentication> has the details.',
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
          'An email is sent from an address on a domain you have verified. Add the domain, publish the DNS records the answer lists, then ask for them to be checked. <domains>Domains</domains> walks through it.',
        ),
        docsExample('domains.create'),
      ],
    },
    {
      id: 'send',
      title: 'Send an email',
      blocks: [
        docsExample('emails.send'),
        docsText(
          'The answer is the email as the API keeps it. Its `id` finds it again, and `status` says where it is.',
        ),
        docsAnswer('emails.send'),
      ],
    },
    {
      id: 'follow',
      title: 'See what happened',
      blocks: [
        docsText(
          'An email moves from `queued` to `sent` and then `delivered`. Read it again to see where it is and what happened on the way.',
        ),
        docsExample('emails.get'),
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
      ],
    },
    {
      id: 'next',
      title: 'Where to go next',
      blocks: [
        docsList(
          '<sending>Sending email</sending>: attachments, templates, scheduling and batches.',
          '<receiving>Receiving email</receiving>: mail that arrives on your domains.',
          '<webhooks>Webhooks</webhooks>: events, signatures and retries.',
          '<api>The API reference</api>: every method, parameter and answer.',
          '<cli>The command line</cli> and <mcp>MCP for agents</mcp>.',
        ),
      ],
    },
  ],
}

export const DOCS_PAGE_AUTHENTICATION: DocsPage = {
  slug: 'authentication',
  title: 'Authentication',
  lede: 'Every request carries an API key. The key decides what the request may do.',
  sections: [
    {
      id: 'header',
      title: 'Send the key',
      blocks: [
        docsText('Put the key in the `Authorization` header of every request.'),
        docsCode(DOCS_HTTP, `Authorization: Bearer ${PRODUCT_KEY_PREFIX}...`),
        docsText(
          'Without a key, or with one that is wrong or revoked, the answer is `401` with the code `unauthorized`. To see who a key is and what it may do, ask for the account.',
        ),
        docsExample('account.get'),
        docsAnswer('account.get'),
        docsText(
          'The command line and MCP clients can also sign in from the browser: you allow them in the dashboard, and each gets a key of its own. <cli>The command line</cli> and <mcp>MCP</mcp> show how.',
        ),
      ],
    },
    {
      id: 'access',
      title: 'What a key may do',
      blocks: [
        docsText('A key has one of two levels of access. You choose it when you make the key.'),
        docsList(
          '`full`: every method a key may call.',
          '`sending`: sending email, and nothing else. It can also read the method catalog and its own account.',
        ),
        docsText(
          'A `sending` key can be limited to one domain with `domainId`. It then sends from that domain only, and an email from another domain is refused with `key_domain`. Use one for each app that sends, so a leaked key can do little.',
        ),
        docsExample('apiKeys.create'),
      ],
    },
    {
      id: 'scopes',
      title: 'Scopes',
      blocks: [
        docsText(
          'Every method needs one scope, named on its page in the reference. A request without it gets `403` with the code `forbidden`. The table lists each scope, whether a `sending` key has it, and which roles do.',
        ),
        docsView(DOCS_VIEWS.SCOPES),
      ],
    },
    {
      id: 'people',
      title: 'People and roles',
      blocks: [
        docsText(
          'A person signed in to the dashboard calls the same methods with the scopes of their role.',
        ),
        docsList(
          '`owner` and `admin`: everything.',
          '`member`: reads everything, and writes emails, broadcasts, audiences, templates, automations and events.',
          '`viewer`: reads everything and changes nothing.',
        ),
        docsNote(
          'A few methods answer a signed-in person only, and refuse every key: closing the workspace, changing the settings of a server of your own, the two-factor rule of a workspace, and the kept chats of the assistant. Their pages in the reference say so.',
        ),
      ],
    },
    {
      id: 'two-factor',
      title: 'Two-factor authentication',
      blocks: [
        docsText(
          `A person can add an authenticator app to their sign-in on their profile page, with ${DASHBOARD_BACKUP_CODE_COUNT} backup codes for the day the phone is gone. The owner of a workspace can require it from everyone in it, under Settings, Security.`,
        ),
        docsText(
          'API keys are not people, so the rule never stops a key: a program keeps working when its workspace starts to require two-factor authentication. Keep keys on servers, and revoke one the moment it may have leaked.',
        ),
        docsNote(
          'The rule, and the list of who has two-factor authentication on, are read and changed by a signed-in person only. A key cannot learn which people have no second step, or switch the rule off.',
        ),
      ],
    },
    {
      id: 'safety',
      title: 'Keeping a key safe',
      blocks: [
        docsList(
          'A key is shown once, when it is made. Only a hash of it is stored, so it cannot be read again.',
          'Keep it on a server. A key in a browser or an app can be read by anyone who has the app.',
          'Revoke a key the moment it may have leaked. It stops working at once.',
          'The <refLogs>logs</refLogs> list every request a key made, so you can see what a key was used for.',
        ),
        docsExample('apiKeys.remove'),
      ],
    },
  ],
}
