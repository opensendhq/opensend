import {
  DOCS_BASH,
  DOCS_YAML,
  docsCode,
  docsNote,
  docsSteps,
  docsTable,
  docsText,
} from '@/constants/docs'
import {
  DOCS_HOSTING_COMMAND,
  DOCS_HOSTING_ENGINE,
  DOCS_HOSTING_ENGINE_ANSWERS,
  DOCS_HOSTING_ENGINE_COMPOSE,
  DOCS_HOSTING_ENGINE_DOMAIN_RECORDS,
  DOCS_HOSTING_ENGINE_NAME_RECORDS,
  DOCS_HOSTING_ENGINE_PORT,
  DOCS_HOSTING_ENGINE_RELAY,
  DOCS_HOSTING_ENGINE_SOURCE,
  DOCS_WAY_SECTIONS,
} from '@/constants/docs-hosting'
import { DOCS_WAY_HEADS } from '@/constants/docs-way-heads'
import { docsServerFrom } from '@/constants/docs-server-release'
import {
  SITE_SERVER_ENGINE_JOINS_VERSION,
  SITE_SERVER_ENGINE_VERSION,
  SITE_SERVER_EVEN_WAYS_VERSION,
} from '@/constants/site-server-versions'
import type { DocsPage } from '@/types/interfaces/docs'
import { APP_NAME } from '@repo/api/constants/app-config'
import { DASHBOARD_WEBHOOK_EVENTS } from '@repo/api/constants/dashboard-sets'
import { PRODUCT_ENGINE_NAME } from '@repo/api/constants/product-config'

export const DOCS_PAGE_ENGINE: DocsPage = {
  ...DOCS_WAY_HEADS.ENGINE,
  links: { engineSource: DOCS_HOSTING_ENGINE_SOURCE },
  sections: [
    {
      id: DOCS_WAY_SECTIONS.WHAT,
      title: 'How it works',
      blocks: [
        docsNote(
          `The engine is new. It is in the server since ${SITE_SERVER_ENGINE_VERSION}. Mail from Gmail and Outlook has reached it and passed every check, and its tests cover signing, retries, bounces and complaints. How much of the mail it sends lands in the inbox, from an address with a history, is not proven yet. Start with a small volume of mail that people expect.`,
        ),
        docsText(
          `The ${PRODUCT_ENGINE_NAME} is a mail server inside your server, and what a new server starts with. It is the engine of ${APP_NAME}, the open source package \`${DOCS_HOSTING_ENGINE}\`. It signs each email, finds the mail server of the recipient and hands the email over itself. No sending service stands in between, so there is no key to enter and no price for an email. Its source, and what is proven about it, is in <engineSource>its repository</engineSource>.`,
        ),
        docsText(
          'This is for a server of your own. <selfHosting>Self-hosting</selfHosting> says how to start one, and <selfHostingChoose>Choose how it sends</selfHostingChoose> sets the engine beside the services a server can send through.',
        ),
      ],
    },
    {
      id: DOCS_WAY_SECTIONS.SETUP,
      title: 'Set it up',
      blocks: [
        docsSteps(
          'Check that port 25 is open, with the line below. If nothing answers, ask your host to open it, in both directions.',
          'Publish the records of the name of your server. The `PTR` record is set at your host, and the others at your DNS provider.',
          'Choose the engine on the setup page or under Settings, Server, and save.',
          'Add your domain in the dashboard and publish the records it shows. It can send once its signing record is found.',
        ),
        docsCode(DOCS_BASH, DOCS_HOSTING_ENGINE_PORT, 'On your server'),
      ],
    },
    {
      id: DOCS_WAY_SECTIONS.SERVER_RECORDS,
      title: 'The records of your server',
      blocks: [
        docsTable(
          DOCS_HOSTING_ENGINE_NAME_RECORDS,
          ['Type', 'Name', 'Value', 'What it is for'],
          [
            ['`A`', '`mail.example.com`', '`203.0.113.10`', 'Leads from the name to the address'],
            [
              '`PTR`',
              '`203.0.113.10`',
              '`mail.example.com`',
              'Leads back from the address to the name. Gmail, Yahoo and Outlook ask every sender for it',
            ],
            [
              '`TXT`',
              '`mail.example.com`',
              '`v=spf1 a -all`',
              'Says that this address may send for the name, where bounces go until a domain has a return path of its own',
            ],
          ],
        ),
      ],
    },
    {
      id: DOCS_WAY_SECTIONS.RECORDS,
      title: 'The records of a domain',
      blocks: [
        docsText(
          'Each domain has five records. The hosts are below the domain, and `@` is the domain itself.',
        ),
        docsTable(
          DOCS_HOSTING_ENGINE_DOMAIN_RECORDS,
          ['Type', 'Host', 'Value', 'What it is for'],
          [
            [
              '`TXT`',
              '`enga1b2c3d4._domainkey`',
              '`v=DKIM1; k=rsa; p=...`',
              'Signs the mail of the domain. The only record it needs to send',
            ],
            [
              '`MX`',
              '`bounce`',
              '`mail.example.com`',
              'Brings bounces back to your own domain, so SPF matches it too',
            ],
            [
              '`TXT`',
              '`bounce`',
              '`v=spf1 a:mail.example.com ~all`',
              'Goes with the record above it',
            ],
            [
              '`TXT`',
              '`_dmarc`',
              '`v=DMARC1; p=none`',
              'Says what to do with mail that fails the checks. A policy you have counts',
            ],
            ['`MX`', '`@`', '`mail.example.com`', 'Only to receive mail at the domain'],
          ],
        ),
      ],
    },
    {
      id: DOCS_WAY_SECTIONS.DELIVERY,
      title: 'What happens to an email',
      blocks: [
        docsText(
          'The engine sends after your request was answered, so an email starts as queued. What the other mail server says then becomes its status, with the words of that server beside it, and an event for your webhooks.',
        ),
        docsTable(
          DOCS_HOSTING_ENGINE_ANSWERS,
          ['Answer', 'What it says', 'What happens', 'Event'],
          [
            [
              '`2xx`',
              'It took the email',
              'The email is delivered',
              `\`${DASHBOARD_WEBHOOK_EVENTS.EMAIL_DELIVERED}\``,
            ],
            [
              '`4xx`, or no answer',
              'Not now',
              'The engine tries again after 5, 10, 20 and 40 minutes, then after 1, 2, 4 and 4 hours, then every 6 hours, for up to 72 hours. After that the email bounces',
              `\`${DASHBOARD_WEBHOOK_EVENTS.EMAIL_DELAYED}\``,
            ],
            [
              '`5xx`, no such mailbox or domain',
              'The address is wrong',
              'The email bounces, and the address goes on the suppression list',
              `\`${DASHBOARD_WEBHOOK_EVENTS.EMAIL_BOUNCED}\``,
            ],
            [
              '`5xx`, any other reason',
              'A full mailbox, a message that is too large, a rule against the sender',
              'The email bounces. The address stays off the list, so your next email to it goes out',
              `\`${DASHBOARD_WEBHOOK_EVENTS.EMAIL_BOUNCED}\``,
            ],
            [
              'A complaint, later',
              'Somebody marked the email as spam',
              'The address goes on the suppression list',
              `\`${DASHBOARD_WEBHOOK_EVENTS.EMAIL_COMPLAINED}\``,
            ],
          ],
        ),
        docsText(
          'Complaints reach you only where a mailbox provider sends them. Yahoo and Microsoft do, once you sign up there with `fbl@` at the name of your server, such as `fbl@mail.example.com`. Gmail does not.',
        ),
      ],
    },
    {
      id: DOCS_WAY_SECTIONS.DIFFERENCES,
      title: 'How it is with the engine',
      blocks: [
        docsTable(
          'How it is with the engine',
          ['What', 'How it is'],
          [
            [
              'Volume',
              'Whatever the mailbox providers take from your address. A new address starts with a hundred or so emails a day and sends a little more each day, which nothing does for you',
            ],
            [
              'Speed',
              '20 deliveries run at once, 2 of them to one recipient domain. Domains take turns, so a slow one holds up no other, and a broadcast waits for single emails such as sign-in codes and receipts',
            ],
            [
              'Several workspaces',
              'Each has domains and a suppression list of its own. All of them send from the one address of the server and share its reputation',
            ],
            [
              'Opens and clicks',
              'Counted, with links at the address of your server. A new domain starts with opens on and clicks off, and a broadcast has two switches of its own, both on',
            ],
            [
              'Mail that arrives',
              'Comes in on port 25, for each domain whose `MX` record names your server, and is under Received. <receiving>Receiving email</receiving> explains the rest',
            ],
            [
              'Answers',
              `An answer stays in its thread in your <inboxes>inbox</inboxes>. ${docsServerFrom(SITE_SERVER_ENGINE_JOINS_VERSION)}, it also names the email it answers, so the mail app of the reader keeps it in the same conversation. Before that it may show there as an email of its own`,
            ],
            [
              'Suppressions',
              'The engine keeps the list and sends nothing to an address on it. An address that bounced for good stays on it. One that complained can be taken off',
            ],
            [
              'Statistics',
              `${docsServerFrom(SITE_SERVER_EVEN_WAYS_VERSION)}, your server counts them itself and keeps them, so they reach back a year. An older one shows what the engine counted, for as long as the engine keeps it`,
            ],
            [
              'What it keeps',
              'Sent and received messages and their events, for 30 days, in the `engine` folder of the data folder. Back it up with the rest: it holds the signing keys of your domains',
            ],
            [
              'What it does not do yet',
              'It warms no address up, sends from one address only, does not pause when many emails bounce, and enforces neither MTA-STS nor DANE',
            ],
          ],
        ),
      ],
    },
    {
      id: DOCS_WAY_SECTIONS.SETTINGS,
      title: 'The settings of the engine',
      blocks: [
        docsText(
          'The engine has settings of its own. None of them has to be set, and each has a default that fits most servers.',
        ),
        docsTable(
          'The settings of the engine',
          ['Setting', 'Default', 'What it does'],
          [
            [
              '`ENGINE_DELIVERY`',
              '`direct`',
              '`relay` hands every email to one other mail server, for a host that keeps port 25 closed',
            ],
            [
              '`ENGINE_RELAY_URL`',
              'None',
              'That server, with its user and password, as `smtp://` or `smtps://`',
            ],
            [
              '`ENGINE_SPF_INCLUDE`',
              'None',
              'The SPF host of that server. The records of your domains then include it',
            ],
            ['`ENGINE_CONCURRENCY`', '`20`', 'How many deliveries run at once'],
            [
              '`ENGINE_DOMAIN_CONCURRENCY`',
              '`2`',
              'How many of them go to one recipient domain',
            ],
            [
              '`ENGINE_IPV6`',
              '`off`',
              '`on` also delivers over IPv6. That address needs a `PTR` record too',
            ],
            [
              '`ENGINE_DNS_SERVERS`',
              'Those of the system',
              'The DNS resolvers to ask, as addresses separated by commas',
            ],
            [
              '`ENGINE_RETENTION_DAYS`',
              '`30`',
              'How many days the engine keeps messages and events',
            ],
          ],
        ),
        docsText(
          `Without Docker they go in the settings file of the server, and \`${DOCS_HOSTING_COMMAND} restart\` takes them. With Docker, \`compose.yaml\` hands on only the settings it names, and these are not among them: put them in a file \`compose.override.yaml\` beside it, which Docker Compose reads by itself and an update leaves alone, then run \`${DOCS_HOSTING_COMMAND} start\`.`,
        ),
      ],
    },
    {
      id: DOCS_WAY_SECTIONS.RELAY,
      title: 'Send through another mail server',
      blocks: [
        docsText(
          'A host that keeps port 25 closed is no obstacle when you have another mail server to send through. These three settings hand every email to it, and its SPF host goes into the records of your domains.',
        ),
        docsCode(DOCS_BASH, DOCS_HOSTING_ENGINE_RELAY, 'Without Docker: server.env'),
        docsCode(DOCS_YAML, DOCS_HOSTING_ENGINE_COMPOSE, 'With Docker: compose.override.yaml'),
        docsNote(
          'A server that sends through another mail server sends from the address of that server. Its reputation is the one that counts then, and so is its `PTR` record.',
        ),
      ],
    },
  ],
}
