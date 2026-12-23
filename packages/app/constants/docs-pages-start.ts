import {
  DOCS_API_URL,
  DOCS_BASH,
  DOCS_HTTP,
  DOCS_KEY_ENV,
  DOCS_TS,
  DOCS_URL_ENV,
  docsCode,
  docsList,
  docsNote,
  docsText,
  docsTextOf,
  docsView,
  docsWalkthrough,
} from '@/constants/docs'
import { DOCS_VIEWS } from '@/constants/docs-views'
import { docsAnswer, docsExample } from '@/constants/docs-examples'
import { DOCS_HEADS } from '@/constants/docs-heads'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import { DOCS_SCENE_MARKS, DOCS_SCENES } from '@/constants/docs-scenes'
import { DASHBOARD_TEAM_INVITE, DASHBOARD_TEAM_SEE_PLANS } from '@/constants/dashboard-list-copy'
import {
  DASHBOARD_API_KEY_REVOKE,
  DASHBOARD_API_KEY_REVOKE_ACTION,
} from '@/constants/dashboard-api-key-copy'
import type { DocsPage } from '@/types/interfaces/docs'
import { PRODUCT_KEY_PREFIX, PRODUCT_NAME } from '@repo/api/constants/product-config'
import { DASHBOARD_BACKUP_CODE_COUNT } from '@repo/api/constants/dashboard-two-factor'
import { siteNpmRelease } from '@/constants/site-changelog-npm'
import { SITE_CHANGELOG_TRACKS } from '@/constants/site-changelog-sets'
import type { DocsBlock } from '@/types/types/docs'
import { FEATURE_TONES } from '@repo/ui/constants/tones'

const startSdkInstall = (): DocsBlock[] =>
  siteNpmRelease(SITE_CHANGELOG_TRACKS.SDK)
    ? [docsCode(DOCS_BASH, `npm install ${DOCS_INDEX.sdk.package}`)]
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
          '<webhooks>Webhooks</webhooks>: events, signatures and retries.',
          '<connections>Connect other tools</connections>: n8n, Make, Zapier, sign-in emails and a data warehouse.',
          '<api>The API reference</api>: every method, parameter and answer.',
          '<cli>The command line</cli> and <mcp>MCP for agents</mcp>.',
        ),
      ],
    },
  ],
}

export const DOCS_PAGE_AUTHENTICATION: DocsPage = {
  ...DOCS_HEADS.AUTHENTICATION,
  sections: [
    {
      id: 'header',
      title: 'Send the key',
      blocks: [
        docsText('Put the key in the `Authorization` header of every request.'),
        docsCode(DOCS_HTTP, `Authorization: Bearer ${PRODUCT_KEY_PREFIX}...`),
        docsText(
          'Without a key, or with one that is wrong, expired or revoked, the answer is `401` with the code `unauthorized`. To see which workspace a key acts in, ask for the account.',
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
          'A key is also live or test. A test key sends nothing real: <sandbox>Sandbox</sandbox> explains it. A Resend key you enrolled is accepted too: <resend>Coming from Resend</resend> shows how.',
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
          '`member`: reads everything, and writes emails, broadcasts, audiences, templates, images, automations and events.',
          '`viewer`: reads everything and changes nothing.',
        ),
        docsNote(
          'A few methods answer a signed-in person only, and refuse every key: making another workspace and closing one, changing your own name, picture and sign-in address, deleting your account, changing the settings of a server of your own, the two-factor rule of a workspace, which emails about the plan you get, finishing a DNS connection, and the kept chats of the assistant. Their pages in the reference say so.',
        ),
        docsTextOf(
          () => `People join by invitation, and teammates come with a paid plan. The free plan is for you alone: its Team tab shows ${DASHBOARD_TEAM_SEE_PLANS()} where ${DASHBOARD_TEAM_INVITE()} would be. Choose a step to see its screen.`,
        ),
        docsWalkthrough(
          'Invite a teammate in the dashboard',
          FEATURE_TONES.NEUTRAL,
          {
            id: 'open',
            title: 'Open the team',
            text: 'Open Settings, then Team, and press Invite.',
            scene: DOCS_SCENES.TEAM,
            mark: DOCS_SCENE_MARKS.INVITE,
          },
          {
            id: 'invite',
            title: 'Send the invitation',
            text: 'Type their email, choose a role and press Enter. The invitation is mailed to them. They sign in with that address and join, with the role you chose.',
            scene: DOCS_SCENES.TEAM_INVITE,
            mark: DOCS_SCENE_MARKS.INVITE_SUBMIT,
          },
        ),
        docsText(
          'A program invites with the same method. `members.update` changes a role or sends an invitation again, `members.remove` takes a person out or withdraws an invitation, and `members.list` shows who is in and who has not answered yet. A withdrawn invitation that was still open is emailed to its address, with who withdrew it. Nobody joins by signing in alone: a person accepts the invitation or declines it, and one that was declined leaves the list.',
        ),
        docsExample('members.invite'),
        docsText(
          'A person who is taken out loses access with their next request, and the programs they signed in are signed out. So are the programs of a person whose new role cannot make keys. An API key they made by hand acts for the workspace and keeps working, so revoke it yourself.',
        ),
        docsText(
          'An invitation needs a free seat on the plan. With none, and the free plan never has one, `members.invite` answers `403` with the code `member_limit`. The owner and the admins are emailed when an invitation takes the last seat. When a paid plan is over for good, cancelled or left unpaid, the teammates of the workspace and its open invitations are removed, and its owner stays. A renewal that failed and is still being retried removes nobody.',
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
          'Lost the phone and the backup codes too? Write to us from the contact page. Once we know it is you, we turn two-factor authentication off for your account, and you get an email saying so.',
        ),
        docsText(
          'API keys are not people, so the rule never stops a key: a program keeps working when its workspace starts to require two-factor authentication. Keep keys on servers, and revoke one the moment it may have leaked.',
        ),
        docsNote(
          'The rule, and the list of who has two-factor authentication on, are read and changed by a signed-in person only. A key cannot learn which people have no second step, or switch the rule off.',
        ),
        docsText(
          'The command line and MCP clients sign in from the browser and get a key of their own. A person with two-factor authentication on can ask them for the code too: on the profile page, switch on Command line and MCP, which takes a code itself.',
        ),
        docsList(
          'From then on the page that allows a program asks for a code from the app, or a backup code, before Allow.',
          'The key the program gets lasts one hour. After that it answers `401` like a revoked key: an MCP client signs in again by itself, and the command line asks you to run `login` again.',
          'A key that such a program makes, or a Resend key it enrolls, ends with it, so an hour never becomes a key that lasts. For the same reason it cannot invite people or change their roles.',
          'Keys you make on the API keys page are for servers and never expire. Keys a program was given before you switched this on keep working until you revoke them.',
        ),
        docsText('Turning it on takes a minute. Choose a step to see its screen.'),
        docsWalkthrough(
          'Turn on two-factor authentication in the dashboard',
          FEATURE_TONES.NEUTRAL,
          {
            id: 'profile',
            title: 'Open your profile',
            text: 'Open your profile page and press Set up beside Authenticator app.',
            scene: DOCS_SCENES.TWO_FACTOR,
            mark: DOCS_SCENE_MARKS.TWO_FACTOR_ON,
          },
          {
            id: 'scan',
            title: 'Scan the code',
            text: 'Scan the QR code with your authenticator app, or enter the key by hand. Then type the six digits the app shows.',
            scene: DOCS_SCENES.TWO_FACTOR_SETUP,
            mark: DOCS_SCENE_MARKS.TWO_FACTOR_SETUP,
          },
          {
            id: 'on',
            title: 'Turn it on',
            text: `Press Turn on. You are shown ${DASHBOARD_BACKUP_CODE_COUNT} backup codes: keep them where you keep passwords.`,
            scene: DOCS_SCENES.TWO_FACTOR_SETUP,
            mark: DOCS_SCENE_MARKS.TWO_FACTOR_CONFIRM,
          },
          {
            id: 'require',
            title: 'Require it from everyone',
            text: 'The owner of a workspace opens Settings, then Security, and presses Require it. From then on the workspace lets in only people who have it on.',
            scene: DOCS_SCENES.SECURITY,
            mark: DOCS_SCENE_MARKS.REQUIRE_TWO_FACTOR,
          },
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
          'A key you make lasts until you revoke it.',
          'The key of a program you signed in ends sooner when you leave the workspace, when your role there can no longer make keys, or when you delete your account. If the program signed in with your two-factor code, its key, and any key it made or enrolled, ends after one hour. The list no longer shows a key that has ended.',
          'The <refLogs>logs</refLogs> list every request a key made, so you can see what a key was used for.',
        ),
        docsText('In the dashboard a key is revoked from its row. Choose a step to see its screen.'),
        docsWalkthrough(
          'Revoke an API key in the dashboard',
          FEATURE_TONES.AMBER,
          {
            id: 'find',
            title: 'Find the key',
            get text() {
              return `Open API keys in the sidebar. Open the menu at the end of the key's row and choose ${DASHBOARD_API_KEY_REVOKE()}.`
            },
            scene: DOCS_SCENES.API_KEY_LIST,
            mark: DOCS_SCENE_MARKS.API_KEY_LIST,
          },
          {
            id: 'revoke',
            title: 'Revoke it',
            get text() {
              return `Press ${DASHBOARD_API_KEY_REVOKE_ACTION()}. Every request that uses the key is refused from then on, and it cannot be undone.`
            },
            scene: DOCS_SCENES.API_KEY_REVOKE,
            mark: DOCS_SCENE_MARKS.REVOKE_KEY,
          },
        ),
        docsExample('apiKeys.remove'),
      ],
    },
  ],
}
