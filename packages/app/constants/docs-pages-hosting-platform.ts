import { docsNote, docsSteps, docsTable, docsText } from '@/constants/docs'
import {
  DOCS_HOSTING_PLATFORM_SCOPES,
  DOCS_HOSTING_PLATFORM_TENANCY,
  DOCS_WAY_SECTIONS,
} from '@/constants/docs-hosting'
import { docsServerFrom } from '@/constants/docs-server-release'
import { DOCS_WAY_HEADS } from '@/constants/docs-way-heads'
import {
  SITE_SERVER_EVEN_WAYS_VERSION,
  SITE_SERVER_FIRST_VERSION,
  SITE_SERVER_OPEN_EMAIL_VERSION,
} from '@/constants/site-server-versions'
import type { DocsPage } from '@/types/interfaces/docs'
import { APP_NAME } from '@repo/api/constants/app-config'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'

export const DOCS_PAGE_PLATFORM: DocsPage = {
  ...DOCS_WAY_HEADS.PLATFORM,
  sections: [
    {
      id: DOCS_WAY_SECTIONS.WHAT,
      title: 'How it works',
      blocks: [
        docsText(
          `${APP_NAME} is the email infrastructure the team behind ${PRODUCT_NAME} builds and runs, and one of the ways the server sends. The server asks ${APP_NAME} whether the key is good before it keeps it, sealed, and it never shows the key again.`,
        ),
        docsText(
          'This is for a server of your own, and our cloud sends this way by itself. <selfHosting>Self-hosting</selfHosting> says how to start a server, and <selfHostingChoose>Choose how it sends</selfHostingChoose> sets this way beside the others.',
        ),
      ],
    },
    {
      id: DOCS_WAY_SECTIONS.SETUP,
      title: 'Set it up',
      blocks: [
        docsSteps(
          `Make an API key in your ${APP_NAME} account. A key with full access is the simple choice. A narrower one needs these scopes: ${DOCS_HOSTING_PLATFORM_SCOPES}. The image of version ${SITE_SERVER_FIRST_VERSION} also asks for \`account:read\` before it keeps a key. Its package and version ${SITE_SERVER_OPEN_EMAIL_VERSION} do not. Give the key no expiry and no allowlist.`,
          `Choose ${APP_NAME} on the setup page or under Settings, Server, enter the key and save.`,
          'Add your domain in the dashboard and publish the records it shows. <domains>Domains</domains> explains each one.',
          'Check the domain. It is verified once the records are found, and sending is on.',
        ),
      ],
    },
    {
      id: DOCS_WAY_SECTIONS.WORKSPACES,
      title: 'One account for every workspace',
      blocks: [
        docsText(
          `Every workspace of the server then sends through the ${APP_NAME} workspace the key belongs to, so any plan of yours works, and only webhooks, domains and routes are made in your account: a webhook for each workspace of the server, which subscribes your API to its events, and a route for each domain, which brings its mail back to your server. The free Starter plan of ${APP_NAME} holds 10 webhooks, so on it a server gets the events of 10 workspaces at most.`,
        ),
      ],
    },
    {
      id: DOCS_WAY_SECTIONS.DIFFERENCES,
      title: `How it is with ${APP_NAME}`,
      blocks: [
        docsTable(
          `How it is with ${APP_NAME}`,
          ['What', 'How it is'],
          [
            [
              'Limits and cost',
              `Those of your ${APP_NAME} plan. You pay ${APP_NAME} for what you send, and nothing to us`,
            ],
            [
              'Several workspaces',
              `They share the ${APP_NAME} workspace of the key: one suppression list, one set of limits and one reputation. That is made for a server with one team. \`${DOCS_HOSTING_PLATFORM_TENANCY}=own\` gives each workspace a ${APP_NAME} profile of its own inside that workspace, which needs a key that may also make profiles and keys`,
            ],
            [
              'A domain',
              'Belongs to one workspace of the server while the workspaces share the key. A second workspace that adds the same name is refused, since it would send from a domain it never proved. A domain your account has already can be added only by you, the owner of the server, and in a workspace you own by its admins and API keys. With open sign-ups, add the domains of your company here before anybody else can',
            ],
            [
              'Opens and clicks',
              `${APP_NAME} counts them. A new domain starts with opens on and clicks off, and a broadcast has two switches of its own, both on`,
            ],
            [
              'Scheduled emails',
              `${APP_NAME} keeps them until their time. An email on a topic is kept on your server, which looks at who still wants it when the time comes`,
            ],
            [
              'Mail that arrives',
              'Once the records of the domain are published, mail for it comes to your server, under Received. <receiving>Receiving email</receiving> explains the rest',
            ],
            [
              'Suppressions',
              `${APP_NAME} keeps the list and refuses a send to an address on it. The dashboard and the API read and change that one list`,
            ],
            [
              'Statistics',
              `Your server counts them itself. When each workspace has a ${APP_NAME} profile of its own, they are what ${APP_NAME} measured`,
            ],
            [
              'DNS records',
              `You publish them at your DNS provider. In a workspace you own, a DNS connection can write them for you, as <domains>Domains</domains> explains. It belongs to the key, which every workspace shares, so the other workspaces have none, unless each has a ${APP_NAME} profile of its own`,
            ],
          ],
        ),
        docsNote(
          `${docsServerFrom(SITE_SERVER_EVEN_WAYS_VERSION)}, a server whose workspaces share the key has statistics, and DNS connections in the workspaces you own. An older one has both only with a profile for each workspace.`,
        ),
      ],
    },
    {
      id: DOCS_WAY_SECTIONS.REACH,
      title: 'What has to be reachable',
      blocks: [
        docsNote(
          `${APP_NAME} tells your server what became of each email, and hands it the mail that arrives, at the address people open your dashboard at. So that address has to be a public \`https\` one, as the installers set it up. On a server without one an email is still sent, and it stays queued in your dashboard, since nothing reports what became of it.`,
        ),
      ],
    },
  ],
}
