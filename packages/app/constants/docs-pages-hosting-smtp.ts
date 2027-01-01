import {
  DOCS_BASH,
  DOCS_TS,
  docsCode,
  docsList,
  docsNote,
  docsTable,
  docsText,
} from '@/constants/docs'
import {
  DOCS_HOSTING_SMTP_CLIENT,
  DOCS_HOSTING_SMTP_ENV,
  DOCS_HOSTING_SMTP_RELAY,
  DOCS_WAY_SECTIONS,
} from '@/constants/docs-hosting'
import { docsServerFrom } from '@/constants/docs-server-release'
import { DOCS_WAY_HEADS } from '@/constants/docs-way-heads'
import { SITE_SERVER_CONTENT_ID_VERSION } from '@/constants/site-changelog-server'
import {
  SITE_SERVER_CLOUDFLARE_VERSION,
  SITE_SERVER_EVEN_WAYS_VERSION,
  SITE_SERVER_OPEN_EMAIL_VERSION,
} from '@/constants/site-server-versions'
import type { DocsPage } from '@/types/interfaces/docs'
import {
  DASHBOARD_ATTACHMENTS_MAX_BYTES,
  DASHBOARD_EMAIL_HEADERS_MAX,
} from '@repo/api/constants/dashboard-emails'
import {
  DASHBOARD_SMTP_AUTH_FAILURES,
  DASHBOARD_SMTP_COMMANDS,
  DASHBOARD_SMTP_CONNECTIONS,
  DASHBOARD_SMTP_DELIVERIES,
  DASHBOARD_SMTP_HOST,
  DASHBOARD_SMTP_IDEMPOTENCY_HEADER,
  DASHBOARD_SMTP_IDLE_MS,
  DASHBOARD_SMTP_LINE_BYTES,
  DASHBOARD_SMTP_MESSAGE_BYTES,
  DASHBOARD_SMTP_PLAIN_HOST,
  DASHBOARD_SMTP_PLAIN_PORT,
  DASHBOARD_SMTP_PORT,
  DASHBOARD_SMTP_RECIPIENTS,
  DASHBOARD_SMTP_TOPIC_HEADER,
  DASHBOARD_SMTP_USER,
  dashboardSmtpMegabytes,
  dashboardSmtpMinutes,
} from '@repo/api/constants/dashboard-smtp'

export const DOCS_PAGE_SMTP: DocsPage = {
  ...DOCS_WAY_HEADS.SMTP,
  sections: [
    {
      id: DOCS_WAY_SECTIONS.WHAT,
      title: 'How it works',
      blocks: [
        docsText(
          'A program that speaks SMTP and nothing else can send through your server. Each message becomes one email of the <sending>email API</sending>, sent with the API key the program signs in with, so everything that holds for the API holds here too: the scopes of the key, a key limited to one domain, the limits of the plan, the sandbox for a test key and the logs. Our cloud does not offer SMTP yet.',
        ),
        docsText(
          'It works whichever way your server sends. <selfHosting>Self-hosting</selfHosting> says how to start a server, and <selfHostingChoose>Choose how it sends</selfHostingChoose> sets the ways side by side.',
        ),
      ],
    },
    {
      id: DOCS_WAY_SECTIONS.SETUP,
      title: 'Turn it on',
      blocks: [
        docsText(
          'On a server the installer set up, the certificate Caddy got is already copied to where the engine reads it, and the settings file already points `SERVER_SMTP_CERT` and `SERVER_SMTP_KEY` at that copy. So one line turns SMTP on. Without Docker, add it to the settings file, open the port and restart the server. With Docker, add `SMTP_PORT=465` to the `.env` beside `compose.yaml`, open the port and run the `start` command. Wait until the copy is there: with the port set and no certificate, the server does not start. Running the server by hand, set the two certificate settings yourself.',
        ),
        docsCode(DOCS_BASH, DOCS_HOSTING_SMTP_ENV),
        docsTable(
          'SMTP settings',
          ['Name', 'Default', 'What it is'],
          [
            [
              '`SERVER_SMTP_PORT`',
              'None',
              `The port that speaks TLS from the first byte, usually \`${DASHBOARD_SMTP_PORT}\`. Setting it turns SMTP on`,
            ],
            ['`SERVER_SMTP_HOST`', `\`${DASHBOARD_SMTP_HOST}\``, 'Where that port listens'],
            [
              '`SERVER_SMTP_CERT`, `SERVER_SMTP_KEY`',
              'None',
              'The certificate and its private key, as PEM files. The port needs both, and the server does not start while it cannot read them. A renewed certificate is taken within the hour',
            ],
            [
              '`SERVER_SMTP_PLAIN_PORT`',
              'None',
              `A port without TLS, such as \`${DASHBOARD_SMTP_PLAIN_PORT}\`, for a program on the same machine or a proxy in front that ends TLS`,
            ],
            [
              '`SERVER_SMTP_PLAIN_HOST`',
              `\`${DASHBOARD_SMTP_PLAIN_HOST}\``,
              'Where that port listens. It takes a sign-in only from the machine itself and from `SERVER_TRUSTED_PROXIES`, and offers none to anybody else',
            ],
          ],
        ),
      ],
    },
    {
      id: DOCS_WAY_SECTIONS.CLIENT,
      title: 'Connect a program',
      blocks: [
        docsTable(
          'What a mail program needs',
          ['Setting', 'Value'],
          [
            ['Server', 'The name of your server, the host of `SERVER_URL`'],
            ['Port', `\`${DASHBOARD_SMTP_PORT}\`, with TLS from the first byte. Some programs call it SSL`],
            ['User name', `\`${DASHBOARD_SMTP_USER}\`. It is not checked`],
            ['Password', 'An API key of the workspace. A test key sends into the sandbox'],
          ],
        ),
        docsCode(DOCS_TS, DOCS_HOSTING_SMTP_CLIENT),
        docsText(
          'The answer to a message is `250` with the id of the email, its status and its mode, and <refEmails>the email API</refEmails> reads that email like any other.',
        ),
      ],
    },
    {
      id: DOCS_WAY_SECTIONS.MESSAGE,
      title: 'What happens to a message',
      blocks: [
        docsList(
          'The `From` header is the sender, so its domain has to be verified, as with the API.',
          'The envelope decides who gets the email. An address of `To` or `Cc` that the program did not give with `RCPT TO` is left out, and one it gave that is in neither header is sent as a bcc.',
          'When nobody is left in `To`, the addresses of `Cc` take its place. When `Cc` is empty too, each recipient gets an email of their own, addressed to them alone, so nobody sees anybody else.',
          `The subject, the text, the HTML, \`Reply-To\` and the attachments are kept. An image that the HTML shows by its content id stays in place in a server of ${SITE_SERVER_CONTENT_ID_VERSION} or newer, which hands its content id to the API. Version ${SITE_SERVER_OPEN_EMAIL_VERSION} sends such an image as an attachment, so link images by address there. Through <openemail>OpenEmail</openemail>, an older server refuses such an email. ${docsServerFrom(SITE_SERVER_EVEN_WAYS_VERSION)}, the image stays in place there too.`,
          `Other headers go along when the API takes them, ${DASHBOARD_EMAIL_HEADERS_MAX} at most. The ones the platform writes itself and the \`Content-\` headers are left out, and so are the names in \`To\` and \`Cc\` and the headers that the service your server sends through does not take.`,
        ),
        docsTable(
          'Two headers are instructions',
          ['Header', 'What it does'],
          [
            [
              `\`${DASHBOARD_SMTP_IDEMPOTENCY_HEADER}\``,
              'The idempotency key of the email. A program that sends a message again because the answer did not arrive gets the first email back, and nothing is sent twice',
            ],
            [`\`${DASHBOARD_SMTP_TOPIC_HEADER}\``, 'The id of a topic to send the email on, as `topicId` does'],
          ],
        ),
        docsText(
          'Both are read and taken off the message. When each recipient gets an email of their own, each copy gets a key of its own made from yours, so sending the message again sends only the copies that are missing.',
        ),
      ],
    },
    {
      id: DOCS_WAY_SECTIONS.REPLIES,
      title: 'The replies',
      blocks: [
        docsTable(
          'Replies',
          ['Reply', 'When'],
          [
            ['`250`', 'The email was accepted'],
            ['`535`', 'The password is not an API key of this server'],
            [
              '`554`',
              `The API refused the email, and the reply carries its sentence: \`5.7.1\` for what the key may not do, \`5.6.0\` for what the message holds. ${docsServerFrom(SITE_SERVER_CLOUDFLARE_VERSION)}, it is also the reply when the sending service never said whether it took the email, so that no program sends it twice by itself`,
            ],
            [
              '`451`',
              'Try again later: too many requests, the API or the sending service cannot be reached, or the same idempotency key is still being sent',
            ],
            ['`552`', `The message is larger than about ${dashboardSmtpMegabytes(DASHBOARD_SMTP_MESSAGE_BYTES)} MB`],
            ['`452`', `More than ${DASHBOARD_SMTP_RECIPIENTS} recipients`],
            ['`421`', 'A limit of the connection was reached, and it is closed'],
          ],
        ),
      ],
    },
    {
      id: DOCS_WAY_SECTIONS.LIMITS,
      title: 'Limits of a connection',
      blocks: [
        docsTable(
          'Limits of a connection',
          ['Limit', 'Value'],
          [
            ['A line, with its line break', `${DASHBOARD_SMTP_LINE_BYTES} bytes`],
            [
              'A message',
              `About ${dashboardSmtpMegabytes(DASHBOARD_SMTP_MESSAGE_BYTES)} MB: the ${dashboardSmtpMegabytes(DASHBOARD_ATTACHMENTS_MAX_BYTES)} MB of files the API takes and both bodies, as they travel in Base64`,
            ],
            ['Recipients of one message', String(DASHBOARD_SMTP_RECIPIENTS)],
            ['Commands', String(DASHBOARD_SMTP_COMMANDS)],
            ['Failed sign-ins', String(DASHBOARD_SMTP_AUTH_FAILURES)],
            ['Idle time', `${dashboardSmtpMinutes(DASHBOARD_SMTP_IDLE_MS)} minutes`],
            ['Connections to the server at once', String(DASHBOARD_SMTP_CONNECTIONS)],
            ['Messages read and sent at once', `${DASHBOARD_SMTP_DELIVERIES}, and the next ones wait`],
          ],
        ),
        docsNote(
          `STARTTLS is not offered, so neither is port 587 with it: the port with TLS speaks TLS from the first byte, as port ${DASHBOARD_SMTP_PORT} does. Every message needs a key, and the server relays nothing without one.`,
        ),
      ],
    },
    {
      id: DOCS_WAY_SECTIONS.RELAY,
      title: 'The relay alone',
      blocks: [
        docsText(
          '`relay` runs the same relay alone, in front of an API on another machine, with no database and no dashboard. It sends each message to `SERVER_SMTP_API_URL` and needs one of the two ports.',
        ),
        docsCode(DOCS_BASH, DOCS_HOSTING_SMTP_RELAY),
      ],
    },
  ],
}
