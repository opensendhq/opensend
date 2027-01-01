import { docsNote, docsSteps, docsTable, docsText } from '@/constants/docs'
import { DOCS_HOSTING_PERCENT, DOCS_WAY_SECTIONS } from '@/constants/docs-hosting'
import { DOCS_WAY_HEADS } from '@/constants/docs-way-heads'
import { docsServerFrom } from '@/constants/docs-server-release'
import {
  SITE_SERVER_EVEN_WAYS_VERSION,
  SITE_SERVER_OPEN_EMAIL_VERSION,
} from '@/constants/site-server-versions'
import type { DocsPage } from '@/types/interfaces/docs'
import { APP_NAME } from '@repo/api/constants/app-config'
import { DASHBOARD_WEBHOOK_EVENTS } from '@repo/api/constants/dashboard-sets'
import {
  OPEN_EMAIL_KEY_PREFIX,
  OPEN_EMAIL_NAME,
  OPEN_EMAIL_ROOM_RESERVE_SHARE,
  OPEN_EMAIL_SENDER_LOCAL,
} from '@repo/api/constants/open-email'

export const DOCS_PAGE_OPEN_EMAIL: DocsPage = {
  ...DOCS_WAY_HEADS.OPENEMAIL,
  sections: [
    {
      id: DOCS_WAY_SECTIONS.WHAT,
      title: 'How it works',
      blocks: [
        docsNote(`This way is in the server since ${SITE_SERVER_OPEN_EMAIL_VERSION}.`),
        docsText(
          `${OPEN_EMAIL_NAME} hosts mailboxes on your own domain and sends for them. Your server can send through it with an account API key of yours there, in place of ${APP_NAME} and of the engine. The server asks ${OPEN_EMAIL_NAME} whether the key is good before it keeps it, sealed, and it never shows the key again.`,
        ),
        docsText(
          'This is for a server of your own, and our cloud offers no choice of service. <selfHosting>Self-hosting</selfHosting> says how to start a server, and <selfHostingChoose>Choose how it sends</selfHostingChoose> sets this way beside the others.',
        ),
      ],
    },
    {
      id: DOCS_WAY_SECTIONS.SETUP,
      title: 'Set it up',
      blocks: [
        docsSteps(
          `Make an API key for your account at ${OPEN_EMAIL_NAME}. It starts with \`${OPEN_EMAIL_KEY_PREFIX}\`, and it has to be limited to no domain and to no right: a key of one mailbox, or a key with limits, is refused.`,
          `Choose ${OPEN_EMAIL_NAME} on the setup page or under Settings, Server, enter the key and save.`,
          `Add your domain in the dashboard. It shows one TXT record first, which proves to ${OPEN_EMAIL_NAME} that the domain is yours. Publish it and check the domain again.`,
          `The page then lists the other records: the return path and the two signing records. Publish them, keep the first record until the domain is verified, and check again, or wait: the server looks again by itself. The domain is verified once ${OPEN_EMAIL_NAME} sees them, and sending is on.`,
          'To receive mail on the domain too, open it, press Turn on receiving and publish the `MX` record it lists then.',
        ),
      ],
    },
    {
      id: DOCS_WAY_SECTIONS.RECORDS,
      title: 'The DNS records',
      blocks: [
        docsTable(
          `The records with ${OPEN_EMAIL_NAME}`,
          ['Record', 'What it is for'],
          [
            [
              '`TXT` at `_openemail`',
              `Proves to ${OPEN_EMAIL_NAME} that the domain is yours. Keep it until the domain is verified. After that it can go`,
            ],
            ['`CNAME` at `oe-bounce`', 'The return path, where bounces come back'],
            [
              '`CNAME` at `oe1._domainkey` and `oe2._domainkey`',
              'The two signing records',
            ],
            [
              '`TXT` at `_dmarc`',
              'Tells receivers what to do with mail that fails its checks. Recommended, and the domain is verified without it',
            ],
            [
              '`MX`',
              'Brings the mail of the domain. Listed once you turn receiving on',
            ],
          ],
        ),
      ],
    },
    {
      id: DOCS_WAY_SECTIONS.MAILBOX,
      title: 'The mailbox of a domain',
      blocks: [
        docsText(
          `For each domain the server makes one mailbox at ${OPEN_EMAIL_NAME}, \`${OPEN_EMAIL_SENDER_LOCAL}\` at that domain, and points every address of the domain that has no mailbox of its own at it. That is what lets an email leave from any address of the domain. The mailbox keeps nothing itself. Removing the domain here removes the mailbox and, when nothing else of yours is on it, the domain there. A domain belongs to one workspace of the server.`,
        ),
        docsText(
          `An address that has its own mailbox, group or rule at ${OPEN_EMAIL_NAME} sends from there and not from your server: an email from it is refused here, and the answer says so. A domain whose catch-all at ${OPEN_EMAIL_NAME} already leads somewhere else is left as it is and cannot send from here. Add a subdomain instead.`,
        ),
      ],
    },
    {
      id: DOCS_WAY_SECTIONS.LIMITS,
      title: 'Limits and the sandbox',
      blocks: [
        docsText(
          `The sending limits are those of your ${OPEN_EMAIL_NAME} plan, for the account and for each mailbox, by the hour and by the day, and all mail of a domain leaves through its one mailbox. In December 2026 a mailbox sent 100 emails a day on its Starter plan and 500 on Pro, so this way suits a server that sends little. At a limit the API answers that the sending service did not take the email, so the request can be repeated. A scheduled email and the step of an automation are tried again for about a day, and then fail. A broadcast goes out as fast as the limits allow and leaves ${OPEN_EMAIL_ROOM_RESERVE_SHARE * DOCS_HOSTING_PERCENT} percent of each hour to other mail.`,
        ),
        docsText(
          `A new ${OPEN_EMAIL_NAME} account starts in a sandbox: it sends only to recipients it has verified, until ${OPEN_EMAIL_NAME} gives it production access. An email to anyone else is refused, and the answer says so. That holds for the mail your server sends for itself too, so ask for production access before you invite people or open sign-ups. In its sandbox an account holds three mailboxes and makes three a day, so three domains fit until it has production access.`,
        ),
      ],
    },
    {
      id: DOCS_WAY_SECTIONS.RECEIVING,
      title: 'Receiving mail',
      blocks: [
        docsText(
          'A domain your server adds only sends at first, and its mail keeps arriving where its `MX` record points. To receive it here, open the domain and press Turn on receiving, or call `domains.publish`. The page then lists one `MX` record. Once you have published it, mail to every address of the domain comes to your server, under Received, and an <inboxes>inbox</inboxes> can be made on it.',
        ),
        docsText(
          `No mail you receive today is taken away. While the \`MX\` records of a domain lead to another mail service, turning receiving on changes nothing, and the answer names them. Delete them first, or use a subdomain. A domain you already receive mail for at ${OPEN_EMAIL_NAME} keeps receiving there, and mail for an address with no mailbox of its own comes to your server.`,
        ),
      ],
    },
    {
      id: DOCS_WAY_SECTIONS.SUPPRESSIONS,
      title: 'Bounces, complaints and suppressions',
      blocks: [
        docsText(
          `The list is the do-not-send list of your ${OPEN_EMAIL_NAME} account, shared by every workspace of the server, with the addresses that complained. An address that bounced for good is found by searching for it and can be lifted here. A complaint is lifted by ${OPEN_EMAIL_NAME} alone. An email leaves without the people on the list, and one with nobody left is kept as \`failed\`, with that reason.`,
        ),
        docsText(
          'A bounce or a complaint that arrives later, as mail, names the address and not the email, so it is put on the newest email that went to it, in `to`, `cc` or `bcc`.',
        ),
      ],
    },
    {
      id: DOCS_WAY_SECTIONS.DIFFERENCES,
      title: 'What else is different',
      blocks: [
        docsTable(
          `What is different with ${OPEN_EMAIL_NAME}`,
          ['What', 'How it is'],
          [
            [
              'Opens and clicks',
              'Your server counts them itself, with a small picture and with links that lead through its address. So a link in an email you sent works for as long as your server answers there. The switches of a domain and of a broadcast hold as they do everywhere. An email to several people leaves as one copy, so an open or a click belongs to the email, and not to one of them',
            ],
            ['Scheduled emails', 'Your server keeps them and hands each one over at its time'],
            [
              'Events your webhooks never get',
              `\`${DASHBOARD_WEBHOOK_EVENTS.EMAIL_DELAYED}\`. The others arrive as they do with any way of sending`,
            ],
            [
              'Headers and files',
              `${OPEN_EMAIL_NAME} writes a few headers itself and takes them from no sender, such as \`Content-ID\` and \`Authentication-Results\`: an email that carries one is refused, and the answer names it. A mail that comes in over SMTP leaves without it instead. An email takes 25 headers of your own, and files of 18 MB together. The type of a file goes without its parameters`,
            ],
            [
              'Files given by address',
              'Your server fetches them itself before it hands the email over',
            ],
            [
              'DNS connections',
              `There is none to make. ${OPEN_EMAIL_NAME} writes no records for you, so you publish them at your DNS provider`,
            ],
          ],
        ),
        docsNote(
          `${docsServerFrom(SITE_SERVER_EVEN_WAYS_VERSION)}, statistics, opens and clicks are counted here, receiving is turned on from the page of a domain, and a file with a \`contentId\` is shown in place. An older server has none of these with ${OPEN_EMAIL_NAME}.`,
        ),
      ],
    },
    {
      id: DOCS_WAY_SECTIONS.REACH,
      title: 'What has to be reachable',
      blocks: [
        docsNote(
          `${OPEN_EMAIL_NAME} tells your server what became of each email, and hands it the mail that arrives, at the address people open your dashboard at. So that address has to be a public \`https\` one, as the installers set it up. On a server without one an email is still sent, and it stays queued in your dashboard, since nothing reports what became of it and no open or click is counted.`,
        ),
      ],
    },
  ],
}
