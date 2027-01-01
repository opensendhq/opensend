import {
  DOCS_API_URL,
  DOCS_BASH,
  DOCS_CURL_BODY,
  DOCS_HTTP,
  DOCS_KEY_ENV,
  DOCS_PY,
  DOCS_TS,
  docsCode,
  docsList,
  docsSteps,
  docsTable,
  docsText,
} from '@/constants/docs'
import { DOCS_CONNECTIONS_SECTIONS } from '@/constants/docs-connections'
import { docsExample } from '@/constants/docs-examples'
import { DOCS_HEADS } from '@/constants/docs-heads'
import { DOCS_FACTS } from '@/constants/docs-facts.generated'
import { DOCS_SAMPLE_EMAILS_SEND } from '@/constants/docs-samples/emails.generated'
import { DOCS_SAMPLE_EVENTS_SEND } from '@/constants/docs-samples/events.generated'
import type { DashboardDocsSample } from '@repo/api/types/interfaces/dashboard-docs'
import type { DocsPage } from '@/types/interfaces/docs'
import {
  DASHBOARD_AUTHORIZATION_HEADER,
  DASHBOARD_PAGE_SIZE_MAX,
} from '@repo/api/constants/dashboard'
import { DASHBOARD_IDEMPOTENCY_HEADER } from '@repo/api/constants/dashboard-emails'
import { DASHBOARD_SMTP_PORT, DASHBOARD_SMTP_USER } from '@repo/api/constants/dashboard-smtp'
import { DASHBOARD_WEBHOOK_SIGNATURE_HEADER } from '@repo/api/constants/dashboard-webhooks'
import {
  PRODUCT_CLASS,
  PRODUCT_KEY_PREFIX,
  PRODUCT_NAME,
  PRODUCT_PACKAGE,
  PRODUCT_SLUG,
} from '@repo/api/constants/product-config'

const SECONDS_PER_MINUTE: number = 60

const requestLineOf = ({ verb, path }: DashboardDocsSample): string =>
  `${verb} ${DOCS_API_URL}${path}`

const requestBodyOf = ({ example }: DashboardDocsSample): string =>
  DOCS_CURL_BODY.exec(example.curl)?.[1] ?? ''

export const DOCS_CONNECTIONS_TOLERANCE_SECONDS: number = DOCS_FACTS.sdk.toleranceSeconds

export const DOCS_CONNECTIONS_TOLERANCE_MINUTES: number =
  DOCS_CONNECTIONS_TOLERANCE_SECONDS / SECONDS_PER_MINUTE

export const DOCS_CONNECTIONS_SEND_REQUEST: string = `${requestLineOf(DOCS_SAMPLE_EMAILS_SEND)}
${DASHBOARD_AUTHORIZATION_HEADER}: Bearer ${PRODUCT_KEY_PREFIX}...
content-type: application/json
${DASHBOARD_IDEMPOTENCY_HEADER}: order-1042-receipt

${requestBodyOf(DOCS_SAMPLE_EMAILS_SEND)}`

export const DOCS_CONNECTIONS_CHECK_JS: string = `const { createHmac, timingSafeEqual } = require('crypto')

function isSigned(body, header, secret) {
  const parts = Object.fromEntries(String(header).split(',').map((part) => part.trim().split('=')))
  const signed = createHmac('sha256', secret).update(\`\${parts.t}.\${body}\`).digest('hex')
  const fresh = Math.abs(Date.now() / 1000 - Number(parts.t)) <= ${DOCS_CONNECTIONS_TOLERANCE_SECONDS}
  const given = Buffer.from(String(parts.v1))
  return fresh && given.length === signed.length && timingSafeEqual(given, Buffer.from(signed))
}`

export const DOCS_CONNECTIONS_CHECK_PYTHON: string = `import hashlib
import hmac
import time


def is_signed(body, header, secret):
    parts = dict(part.strip().split("=", 1) for part in str(header).split(",") if "=" in part)
    signed_at = parts.get("t", "")
    signed = hmac.new(secret.encode(), f"{signed_at}.{body}".encode(), hashlib.sha256).hexdigest()
    fresh = signed_at.isdigit() and abs(time.time() - int(signed_at)) <= ${DOCS_CONNECTIONS_TOLERANCE_SECONDS}
    return fresh and hmac.compare_digest(parts.get("v1", ""), signed)`

export const DOCS_CONNECTIONS_SUPABASE_SECRETS: string = `supabase secrets set ${DOCS_KEY_ENV}=${PRODUCT_KEY_PREFIX}... SEND_EMAIL_HOOK_SECRET='v1,whsec_...'
supabase functions deploy send-email --no-verify-jwt`

export const DOCS_CONNECTIONS_SUPABASE_FUNCTION: string = `import { Webhook } from 'https://esm.sh/standardwebhooks@1.0.0'
import { ${PRODUCT_CLASS} } from 'npm:${PRODUCT_PACKAGE}'

const ${PRODUCT_SLUG} = new ${PRODUCT_CLASS}(Deno.env.get('${DOCS_KEY_ENV}'))
const hook = new Webhook((Deno.env.get('SEND_EMAIL_HOOK_SECRET') ?? '').replace('v1,whsec_', ''))

const subjects: Record<string, string> = {
  signup: 'Confirm your email',
  invite: 'You are invited',
  magiclink: 'Your sign-in link',
  recovery: 'Reset your password',
}

Deno.serve(async (request) => {
  const payload = await request.text()
  const { user, email_data: email } = hook.verify(payload, Object.fromEntries(request.headers)) as {
    user: { email: string }
    email_data: { token: string, token_hash: string, redirect_to: string, email_action_type: string }
  }
  const subject = subjects[email.email_action_type]
  if (!subject) {
    return Response.json(
      { error: { http_code: 400, message: \`No email is written for \${email.email_action_type}.\` } },
      { status: 400 },
    )
  }

  const link = new URL('/auth/v1/verify', Deno.env.get('SUPABASE_URL'))
  link.search = new URLSearchParams({
    token: email.token_hash,
    type: email.email_action_type,
    redirect_to: email.redirect_to,
  }).toString()

  await ${PRODUCT_SLUG}.emails.send(
    {
      from: 'Acme <hello@mail.example.com>',
      to: user.email,
      subject,
      html: \`<p><a href="\${link}">\${subject}</a>, or enter the code \${email.token}.</p>\`,
    },
    { idempotencyKey: request.headers.get('webhook-id') ?? undefined },
  )

  return Response.json({})
})`

export const DOCS_CONNECTIONS_STREAM: string = `import { verifyWebhook } from '${PRODUCT_PACKAGE}'

export default {
  async fetch(request: Request): Promise<Response> {
    const payload = await request.text()
    const event = await verifyWebhook({
      payload,
      signature: request.headers.get('${DASHBOARD_WEBHOOK_SIGNATURE_HEADER}'),
      secret: process.env.WEBHOOK_SECRET ?? '',
    }).catch(() => null)
    if (!event) return new Response('The signature does not match.', { status: 400 })

    const written = await fetch(process.env.INGEST_URL ?? '', {
      method: 'POST',
      headers: {
        authorization: \`Bearer \${process.env.INGEST_TOKEN}\`,
        'content-type': 'application/json',
      },
      body: payload,
    })
    return new Response(null, { status: written.ok ? 200 : 502 })
  },
}`

export const DOCS_CONNECTIONS_PULL: string = `import { ${PRODUCT_CLASS} } from '${PRODUCT_PACKAGE}'

const ${PRODUCT_SLUG} = new ${PRODUCT_CLASS}()

export async function pullDay(day: string) {
  const emails = []
  let after: string | undefined
  do {
    const page = await ${PRODUCT_SLUG}.emails.list({
      range: 'custom',
      from: day,
      to: day,
      limit: ${DASHBOARD_PAGE_SIZE_MAX},
      after,
    })
    emails.push(...page.data)
    after = page.hasMore ? page.data.at(-1)?.id : undefined
  } while (after)

  const metrics = await ${PRODUCT_SLUG}.metrics.get({ range: 'custom', from: day, to: day })
  const statistics = await ${PRODUCT_SLUG}.metrics.inspect({
    range: 'custom',
    from: day,
    to: day,
    grain: 'hour',
  })
  return { emails, metrics, statistics }
}`

export const DOCS_PAGE_CONNECTIONS: DocsPage = {
  ...DOCS_HEADS.CONNECTIONS,
  sections: [
    {
      id: DOCS_CONNECTIONS_SECTIONS.NO_CODE,
      title: 'No-code tools',
      blocks: [
        docsText(
          `n8n, Make and Zapier reach ${PRODUCT_NAME} with two steps they all have: one that makes an HTTP request, and a trigger that waits for a webhook. There is no ${PRODUCT_NAME} app in their marketplaces yet, so every step below is one of those two.`,
        ),
        docsText(
          'To send an email, make a key for the tool under <dashboardKeys>API keys</dashboardKeys> with `sending` access. It may send email, which is the `emails:send` scope, and nothing more, and it can be limited to the one domain the tool sends from. Then add an HTTP request step with this request.',
        ),
        docsCode(DOCS_HTTP, DOCS_CONNECTIONS_SEND_REQUEST),
        docsList(
          `The address is the one of our cloud. On a server of your own, put the address of your server in place of \`${DOCS_API_URL}\`.`,
          'Fill the body from the steps before. `to` takes one address or a list, and `template` with its `variables` sends a published template in place of `subject` and `html`. <sending>Sending email</sending> has every field.',
          `\`${DASHBOARD_IDEMPOTENCY_HEADER}\` is a text of yours that names this one email, such as the id of the order it is about. When the tool runs the step again after a timeout, it gets the first email back, and nothing is sent twice.`,
          'The answer is the email, with its `id` and its `status`. A refusal answers with a `4xx` status and a `code` that names what is wrong (<errors>Errors</errors>).',
        ),
        docsText(
          'To start a workflow when something happens, give it the webhook trigger of the tool. The trigger shows an address: add it as an endpoint under <dashboardWebhooks>Webhooks</dashboardWebhooks>, or with `webhooks.create`, and choose the events it gets.',
        ),
        docsList(
          'The address has to be public and start with `https://`. An IP address, `localhost` and private names are refused with `webhook_url`, so a tool that runs on your own machine needs a public address in front of it.',
          'The secret that signs the requests is shown once, when the endpoint is made. Keep it in the tool if the workflow checks signatures.',
          'Send test event, in the menu of the endpoint, or `webhooks.test`, posts one signed sample, so the tool learns the shape of the body before a real event arrives.',
        ),
        docsTable(
          'Events a workflow can start on',
          ['Event', 'What the workflow can do'],
          [
            ['`email.bounced`, `email.complained`', 'Mark the address in your CRM, so that nobody writes to it again by hand.'],
            ['`email.delivered`', 'Note the delivery on the order or the ticket it belongs to.'],
            ['`email.opened`, `email.clicked`', 'Score a lead. They are sent only for a domain with tracking on.'],
            ['`email.received`', 'Post mail that arrived on one of your domains to a chat, or open a ticket with it.'],
            ['`inbox.thread.created`, `inbox.email.received`', 'Open a ticket for each new thread of an <inboxes>inbox</inboxes>, and add the emails that follow to it.'],
            ['`contact.updated`, `contact.topics.updated`', 'Copy an unsubscribe, or a new choice of topics, back to your CRM.'],
            ['`automation.step`', 'Go on from the webhook step of an automation, with the data of its run.'],
          ],
        ),
        docsText('<webhooks>Webhooks</webhooks> lists every event and what its body holds.'),
        docsText(
          `Anyone who learns the address of the trigger can post to it. When the tool has a step that runs code, and can hand that step the body exactly as it arrived, check the \`${DASHBOARD_WEBHOOK_SIGNATURE_HEADER}\` header there. It needs nothing but the HMAC built into the language.`,
        ),
        docsCode(DOCS_TS, DOCS_CONNECTIONS_CHECK_JS, 'JavaScript'),
        docsCode(DOCS_PY, DOCS_CONNECTIONS_CHECK_PYTHON, 'Python'),
        docsList(
          `Give the function the raw body as text, the value of the header and the signing secret, and stop the workflow when it answers false. It also refuses a request signed more than ${DOCS_CONNECTIONS_TOLERANCE_MINUTES} minutes ago, so a request someone caught cannot be sent again later.`,
          'The signature is made on the body as it was sent. A body the tool parsed and wrote out again can differ by a single space, and then it never matches.',
          'Some tools let a step that runs code load `crypto` only once their owner allows it.',
        ),
        docsText(
          'Where the tool cannot do that, leave the check out and make up for it. Keep the address of the trigger to yourself, and before a step changes anything, read the email back with `emails.get`, which needs a key with `full` access, so that an event someone made up leads nowhere.',
        ),
        docsText(
          'To start an <automations>automation</automations> from a workflow, send an event with an HTTP request step. Every active automation whose trigger names the event starts a run for the person it is about. Sending an event needs a key with `full` access, because a `sending` key may only send email.',
        ),
        docsExample(DOCS_SAMPLE_EVENTS_SEND),
        docsList(
          `Give an \`${DASHBOARD_IDEMPOTENCY_HEADER}\` made from the record that started the workflow, so that a step the tool runs twice starts nothing twice.`,
          '`data` fills the `{{name}}` slots of the emails of the automation, and its conditions can test it.',
        ),
      ],
    },
    {
      id: DOCS_CONNECTIONS_SECTIONS.SIGN_IN_EMAILS,
      title: "Your database's sign-in emails",
      blocks: [
        docsText(
          'The confirmation, magic link and password reset emails of your database can leave from your own domain through this API. They are then listed with the rest of your mail and counted in its metrics. Two ways get them here: a hook that calls a small function of yours, and SMTP on a server of your own.',
        ),
        docsText(
          'Supabase has a Send Email hook, which takes the place of its own sending. Supabase posts each email it would send to a function of yours, signed with the secret of the hook, and the function sends it with `emails.send`.',
        ),
        docsSteps(
          'Make a key with `sending` access for the function, limited to the domain your sign-in emails come from.',
          'Turn on the Send Email hook in Supabase, point it at an Edge Function named `send-email`, and copy the secret it shows, which starts with `v1,whsec_`.',
          'Store the key and the secret as secrets of the function, and deploy the function below.',
          'Sign up with a new address. The email comes from your domain, and it is listed under Emails in the dashboard.',
        ),
        docsCode(DOCS_BASH, DOCS_CONNECTIONS_SUPABASE_SECRETS),
        docsCode(DOCS_TS, DOCS_CONNECTIONS_SUPABASE_FUNCTION, 'supabase/functions/send-email/index.ts'),
        docsList(
          'The function sends the confirmation of a sign-up, an invitation, a magic link and a password reset, and answers `{}`, which is what Supabase waits for. It refuses any other kind of email by name, so write that one before you turn it on in Supabase.',
          'A change of address with secure email change on asks for two emails in one call, one to each address, each with a token of its own. The page of Supabase on the hook says which token goes to which address.',
          'The `webhook-id` header names one message of the hook, so it is the idempotency key: when the same message comes again, it is not sent twice.',
          'A request whose signature does not match throws before anything is sent.',
        ),
        docsText(
          `A server you host also takes mail over SMTP once you turn it on, so a service that lets you set its own SMTP server, Supabase among them, can send its sign-in emails through it. Give it the name of your server, port \`${DASHBOARD_SMTP_PORT}\` with TLS from the first byte, \`${DASHBOARD_SMTP_USER}\` as the user name and an API key as the password. STARTTLS is not offered, so the service has to speak TLS from the start, which some services call SSL. <selfHostingSmtp>Self-hosting</selfHostingSmtp> has the settings. Our cloud has no SMTP yet, so there the hook is the way.`,
        ),
        docsText(
          'Another sign-in service that hands each email to an address of yours works the same way as the Supabase hook. Check the request the way the service describes, then call `emails.send` with the address, the subject and the link or the code it gives you.',
        ),
      ],
    },
    {
      id: DOCS_CONNECTIONS_SECTIONS.WAREHOUSE,
      title: 'A data warehouse',
      blocks: [
        docsText(
          'There is no built-in export. Two ways fill a warehouse with what happens to your email, and they go well together: a webhook streams each event as it happens, and a job pulls each day once it is over.',
        ),
        docsText(
          'To stream the events, add a webhook for the email events, or for every event, whose address is a small function of yours. The function checks the signature and passes the event on, as it came, to the ingest endpoint of your warehouse: one row for each event, with its `id`, `type`, `createdAt` and `data`.',
        ),
        docsCode(DOCS_TS, DOCS_CONNECTIONS_STREAM),
        docsList(
          'The `id` of an event is the same on every retry, so make it the key of the table, and a retry never adds a second row.',
          'When the function answers with anything but a `2xx` status, the event is tried again later, so a warehouse that is down for a while misses nothing. <webhooks>Webhooks</webhooks> has the times of the retries.',
          'A webhook sends no header of yours. So the ingest endpoint of a warehouse can take the events without a function only when it takes a JSON POST with its key in the address, and nothing then checks the signature.',
        ),
        docsText(
          'To pull each night, run a job once a day that reads the day before with four methods. They need a key with `full` access, since a `sending` key reads nothing, so keep that key with the job alone.',
        ),
        docsTable(
          'The read methods',
          ['Method', 'What it gives'],
          [
            ['`emails.list`', `Every email of the day with where it stands now, ${DASHBOARD_PAGE_SIZE_MAX} to a page. Read on with \`after\` while \`hasMore\` is true.`],
            ['`logs.list`', 'Every request your keys made, with its status and the error of a refusal. It pages the same way.'],
            ['`metrics.get`', 'How much was sent, delivered, opened, clicked, bounced and marked as spam, in all and for each domain.'],
            ['`metrics.inspect`', 'What the sending platform measured: where each recipient stands, hour by hour or day by day, with the kinds of email and the senders.'],
          ],
        ),
        docsCode(DOCS_TS, DOCS_CONNECTIONS_PULL),
        docsList(
          'A day is a day in UTC, given as `from` and `to`, such as `2026-12-11`. `metrics.inspect` also takes `timezone`, such as `Europe/Berlin`, to cut its days there.',
          'The `status` of an email is where it stands when you pull it. An email opened after that changes later: the webhook above catches it, or pull the last few days again.',
          '`metrics.inspect` answers zeros and `connected: false` while sending is not connected, and on a server of your own that sends through OpenEmail, Cloudflare Email or Amazon SES. <sending>Sending email</sending> explains each figure.',
        ),
      ],
    },
  ],
}
