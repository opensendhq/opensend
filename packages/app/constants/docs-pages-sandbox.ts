import {
  DOCS_JSON,
  docsCode,
  docsList,
  docsNote,
  docsTable,
  docsText,
  docsWalkthrough,
} from '@/constants/docs'
import { DASHBOARD_EMAILS_MODE_LABEL } from '@/constants/dashboard-mail-copy'
import { docsExample } from '@/constants/docs-examples'
import { DOCS_HEADS } from '@/constants/docs-heads'
import {
  DOCS_SCENE_MARKS,
  DOCS_SCENE_TEST_EMAIL_SUBJECT,
  DOCS_SCENES,
} from '@/constants/docs-scenes'
import { DOCS_SAMPLE_API_KEYS_CREATE } from '@/constants/docs-samples/api-keys.generated'
import {
  DOCS_SAMPLE_EMAILS_LIST,
  DOCS_SAMPLE_EMAILS_SEND,
} from '@/constants/docs-samples/emails.generated'
import type { DocsPage } from '@/types/interfaces/docs'
import {
  DASHBOARD_SANDBOX_DOMAIN,
  DASHBOARD_SANDBOX_FOREIGN_DOMAIN,
  DASHBOARD_SANDBOX_FOREIGN_OUTCOMES,
  DASHBOARD_SANDBOX_ORDER,
  DASHBOARD_TEST_KEY_PREFIX,
  dashboardSandboxAddress,
} from '@repo/api/constants/dashboard-sandbox'
import { DASHBOARD_MODES, DASHBOARD_SANDBOX_OUTCOMES } from '@repo/api/constants/dashboard-sets'
import type { DashboardSandboxOutcome } from '@repo/api/types/types/dashboard-sets'
import { FEATURE_TONES } from '@repo/ui/constants/tones'

export const DOCS_SANDBOX_ENDS: Record<DashboardSandboxOutcome, string[]> = {
  [DASHBOARD_SANDBOX_OUTCOMES.DELIVERED]: ['Sent, then delivered', '`delivered`'],
  [DASHBOARD_SANDBOX_OUTCOMES.OPENED]: ['Delivered, then opened', '`opened`'],
  [DASHBOARD_SANDBOX_OUTCOMES.CLICKED]: ['Delivered, opened, then a link is clicked', '`clicked`'],
  [DASHBOARD_SANDBOX_OUTCOMES.DELAYED]: ['Delayed once, then delivered', '`delivered`'],
  [DASHBOARD_SANDBOX_OUTCOMES.COMPLAINED]: ['Delivered, then marked as spam', '`complained`'],
  [DASHBOARD_SANDBOX_OUTCOMES.BOUNCED]: ['Sent, then refused for good', '`bounced`'],
  [DASHBOARD_SANDBOX_OUTCOMES.SUPPRESSED]: [
    'Held back before sending, as an address on the suppression list is',
    '`failed`',
  ],
  [DASHBOARD_SANDBOX_OUTCOMES.FAILED]: ['Fails before it is sent', '`failed`'],
}

export const DOCS_SANDBOX_ROWS: string[][] = DASHBOARD_SANDBOX_ORDER.map((outcome) => [
  `\`${dashboardSandboxAddress(outcome)}\``,
  ...DOCS_SANDBOX_ENDS[outcome],
])

export const DOCS_SANDBOX_FOREIGN: string = DASHBOARD_SANDBOX_FOREIGN_OUTCOMES.map(
  (outcome) => `\`${outcome}@${DASHBOARD_SANDBOX_FOREIGN_DOMAIN}\``,
).join(', ')

export const DOCS_SANDBOX_KEY_BODY: string = JSON.stringify(
  { name: 'Continuous integration', mode: DASHBOARD_MODES.TEST },
  null,
  2,
)

export const DOCS_SANDBOX_EMAIL_BODY: string = JSON.stringify(
  {
    from: 'Acme <hello@mail.example.com>',
    to: dashboardSandboxAddress(DASHBOARD_SANDBOX_OUTCOMES.BOUNCED),
    subject: DOCS_SCENE_TEST_EMAIL_SUBJECT,
    text: 'Thanks for your order.',
  },
  null,
  2,
)

export const DOCS_PAGE_SANDBOX: DocsPage = {
  ...DOCS_HEADS.SANDBOX,
  sections: [
    {
      id: 'keys',
      title: 'Test keys',
      blocks: [
        docsText(
          `A test key starts with \`${DASHBOARD_TEST_KEY_PREFIX}\`. Make one in <dashboardKeys>API keys</dashboardKeys> by choosing Test mode, or send \`mode\` as \`test\` when you create a key.`,
        ),
        docsWalkthrough(
          'Make a test key in the dashboard',
          FEATURE_TONES.AMBER,
          {
            id: 'open',
            title: 'Open API keys',
            text: 'Open API keys in the sidebar, then press New API key or `N`.',
            scene: DOCS_SCENES.API_KEYS,
            mark: DOCS_SCENE_MARKS.CREATE_KEY,
          },
          {
            id: 'mode',
            title: 'Choose Test mode',
            text: 'Name the key and choose Test mode under Permission. Then press Enter.',
            scene: DOCS_SCENES.API_KEY_TEST,
            mark: DOCS_SCENE_MARKS.CREATE_KEY_FIELDS,
          },
          {
            id: 'copy',
            title: 'Copy the key',
            text: `The key starts with \`${DASHBOARD_TEST_KEY_PREFIX}\` and is shown this once. Copy it and use it in place of your real key.`,
            scene: DOCS_SCENES.API_KEY_TEST_SHOWN,
            mark: DOCS_SCENE_MARKS.COPY_SECRET,
          },
        ),
        docsExample(DOCS_SAMPLE_API_KEYS_CREATE),
        docsText('For a test key, the body of that request is:'),
        docsCode(DOCS_JSON, DOCS_SANDBOX_KEY_BODY),
        docsList(
          'Every email a test key sends is simulated. It reaches nobody and is never handed to the sending service.',
          'The sender can be any address. A test key needs no verified domain, so you can try the API before your DNS records are in.',
          'A test key only sends. It reads the emails of the sandbox and no others, never the mail you received or an inbox, and `key_test_access` refuses one with `full` access.',
          'When a test key sends a test of a template or a broadcast, it may go to test addresses only. Any other address is refused with `forbidden`, so a preview never shows a real contact.',
        ),
      ],
    },
    {
      id: 'addresses',
      title: 'Test addresses',
      blocks: [
        docsText(
          `A test address reaches nobody, with any key. It is on \`${DASHBOARD_SANDBOX_DOMAIN}\`, a domain nobody can own, and the name before the @ says how the email ends.`,
        ),
        docsTable('Test addresses', ['Address', 'What happens', 'Last status'], DOCS_SANDBOX_ROWS),
        docsText(
          `A label after a plus sign tells your tests apart: \`bounced+signup@${DASHBOARD_SANDBOX_DOMAIN}\` ends like \`bounced@${DASHBOARD_SANDBOX_DOMAIN}\`.`,
        ),
        docsList(
          'With a live key every recipient of an email is a test address, or none is. A mix is refused with `sandbox_mixed`.',
          'With a test key any mix is fine, and a real address counts as delivered.',
          '`sandbox_address`: the name before the @ is not one of the test addresses.',
        ),
        docsNote(
          `Coming from Resend: ${DOCS_SANDBOX_FOREIGN} are test addresses here too, so tests written for Resend keep reaching nobody.`,
        ),
      ],
    },
    {
      id: 'email',
      title: 'What a test email is',
      blocks: [
        docsText(
          'A test email has `mode` set to `test`. Everything before the hand-over is real: the input is checked, a template is filled in, an idempotency key works and a scheduled email waits for its time.',
        ),
        docsExample(DOCS_SAMPLE_EMAILS_SEND),
        docsText('Sent with this body, the same request ends as a bounce and reaches nobody:'),
        docsCode(DOCS_JSON, DOCS_SANDBOX_EMAIL_BODY),
        docsList(
          'The answer says `queued`, and the events of the address follow at once.',
          'Your webhooks get the same events as for a real email, with `mode` set to `test` in `data`, so one endpoint can tell the two apart.',
          'A list takes `mode`: `test` for the sandbox, `live` for real email. Each entry of a batch answer and each request in the logs says its `mode` too.',
          'An idempotency key of a test key is kept apart from the live ones, so neither can replay the other.',
          'Test emails are left out of the metrics and never touch the suppression list.',
          'A test email starts no automation, so a test never sets off real mail.',
          'A <sending>topic</sending> holds in the sandbox as well. A test address that is no contact follows what the topic says for someone who never chose, and an email nobody gets is kept as `failed` with `mode` set to `test`. A scheduled test email on a topic is checked again when its time comes, as a real one is.',
        ),
        docsText(
          'In the dashboard, test emails are listed with the real ones under Emails. Choose a step to see its screen.',
        ),
        docsWalkthrough(
          'Find test emails in the dashboard',
          FEATURE_TONES.BLUE,
          {
            id: 'list',
            title: 'Find them in Emails',
            text: 'Open Emails in the sidebar. A test email is listed with the rest, with Test beside its status.',
            scene: DOCS_SCENES.EMAILS_TEST,
            mark: DOCS_SCENE_MARKS.EMAIL_LIST,
          },
          {
            id: 'mode',
            title: 'Show only test emails',
            get text() {
              return `Choose Test emails under ${DASHBOARD_EMAILS_MODE_LABEL()} to list only them, or Real emails to leave them out.`
            },
            scene: DOCS_SCENES.EMAILS_TEST_ONLY,
            mark: DOCS_SCENE_MARKS.EMAIL_MODE,
          },
          {
            id: 'open',
            title: 'Open one',
            get text() {
              return `Its page says Test beside its status, and ${DASHBOARD_EMAILS_MODE_LABEL()} says that nothing left the service. A test email has no Send again.`
            },
            scene: DOCS_SCENES.EMAIL_TEST,
            mark: DOCS_SCENE_MARKS.TEST_EMAIL,
          },
        ),
        docsExample(DOCS_SAMPLE_EMAILS_LIST),
      ],
    },
    {
      id: 'counting',
      title: 'What it counts',
      blocks: [
        docsText(
          'Test emails do not count towards your plan and are never charged. They have an allowance of their own: each month a workspace may send as many test emails as its plan allows transactional ones. Past that a send is refused with `sandbox_limit` until the first of the month. `workspace.get` shows the allowance as the `test` row of `limits` and `usage`.',
        ),
      ],
    },
    {
      id: 'elsewhere',
      title: 'In broadcasts and automations',
      blocks: [
        docsText(
          `A contact with a test address is simulated too. Put \`bounced@${DASHBOARD_SANDBOX_DOMAIN}\` in an audience and a broadcast reaches everyone else, while that one copy ends as a bounce within a couple of minutes.`,
        ),
      ],
    },
  ],
}
