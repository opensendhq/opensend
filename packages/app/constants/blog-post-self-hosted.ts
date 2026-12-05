import { BLOG_AUTHOR_IDS } from '@/constants/blog-author-ids'
import { BLOG_COVER_SCENES } from '@/constants/blog-cover-scenes'
import { BLOG_COVER_STICKER_SELF_HOSTED } from '@/constants/blog-cover-stickers'
import { BLOG_LINKS } from '@/constants/blog-links'
import { BLOG_SLUGS } from '@/constants/blog-slugs'
import {
  DOCS_BASH,
  docsCode,
  docsList,
  docsNote,
  docsSteps,
  docsTable,
  docsText,
} from '@/constants/docs'
import {
  DOCS_HOSTING_COMMANDS,
  DOCS_HOSTING_INSTALL,
  DOCS_HOSTING_OWNER,
  DOCS_HOSTING_PLATFORM_KEY,
} from '@/constants/docs-pages-hosting'
import type { BlogPost } from '@/types/interfaces/blog'
import { Database, HardDrives, PaperPlaneTilt } from '@phosphor-icons/react'
import { APP_NAME } from '@repo/api/constants/app-config'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'
import { FEATURE_TONES } from '@repo/ui/constants/tones'

export const BLOG_POST_SELF_HOSTED: BlogPost = {
  slug: BLOG_SLUGS.SELF_HOSTED,
  title: () => 'A self-hosted email API: what it takes to run your own',
  description: () =>
    `What you need to run an email API on your own server: the machine, the DNS, the ports and a way to deliver. ${PRODUCT_NAME} does it as one program.`,
  published: '2026-12-05',
  author: BLOG_AUTHOR_IDS.BENJAMIN,
  topic: () => m['blog.topics.guides'](),
  cover: {
    tone: FEATURE_TONES.NEUTRAL,
    scene: BLOG_COVER_SCENES.STACK,
    icons: [PaperPlaneTilt, Database, HardDrives],
    words: [
      () => PRODUCT_NAME,
      () => m['blog.covers.storage'](),
      () => m['blog.covers.yourServer'](),
    ],
    stickers: [BLOG_COVER_STICKER_SELF_HOSTED],
  },
  links: BLOG_LINKS,
  tldr: () => [
    'Running the API and the dashboard yourself is the easy half. Delivering the mail is the hard half.',
    `${PRODUCT_NAME} on a server of your own is one program and one folder: the dashboard, the API, the MCP server and a SQLite database.`,
    `Today such a server sends through ${APP_NAME}, with a key of your own account. The sending engine for your own server is written and not released.`,
    'The installer is written for Debian and Ubuntu. It is not published yet, and this post says plainly what is ready.',
  ],
  sections: () => [
    {
      id: 'two-halves',
      title: 'The two halves of an email service',
      blocks: [
        docsText(
          'An email API is two things, and they are not equally hard to host.',
        ),
        docsList(
          '<b>The application.</b> It takes requests, keeps emails, contacts and keys, draws the dashboard and runs the schedule. It is a web service like any other.',
          '<b>The delivery.</b> It signs each email, hands it to the mail server of the recipient and listens for what comes back. Whether that works depends on the reputation of the address it sends from, which takes time to earn.',
        ),
        docsText(
          'Most projects that call themselves a self-hosted email API host the first half and rent the second. That is a fair design, and it is worth knowing which half you are getting.',
        ),
      ],
    },
    {
      id: 'what-you-run',
      title: 'What you run',
      blocks: [
        docsText(
          `One program serves the dashboard, the API, the docs and the MCP server from one address. It keeps everything in one folder: a SQLite database and the files of your emails. It also runs the schedule that sends broadcasts and moves automations along, once a minute.`,
        ),
        docsText(
          'It is the same code as our cloud, so every page of the docs holds on your server too.',
        ),
      ],
    },
    {
      id: 'what-you-need',
      title: 'What you need',
      blocks: [
        docsList(
          'A server with Debian or Ubuntu and root access.',
          'A name that points at it with an A record, such as `mail.example.com`. People open the dashboard there, and programs call the API there.',
          'Ports 80 and 443 open, for the certificate and for `https`.',
          'One secret of at least 32 characters, made once. It signs every session and seals what the database stores.',
        ),
        docsText(
          'To deliver from the server itself you also need port 25 open in both directions and a PTR record that names the server. Many hosting companies keep port 25 closed on a new account until you ask.',
        ),
      ],
    },
    {
      id: 'install',
      title: 'Installing it',
      blocks: [
        docsText(
          'The installer takes the address people will open and the email of the first account:',
        ),
        docsCode(DOCS_BASH, DOCS_HOSTING_INSTALL),
        docsSteps(
          'It installs Caddy, which serves `https` and renews the certificate, and Bun, which runs the server.',
          'It makes a user for the server to run as, and its folders.',
          'It writes the settings with a new secret, and a service that starts with the machine.',
          'It asks for the password of the first account, then starts everything.',
        ),
        docsText(
          'On a host that takes user data, such as Hetzner or DigitalOcean, the same installer runs by itself when the server starts for the first time. A first boot cannot ask for a password, so one command afterwards makes your account:',
        ),
        docsCode(DOCS_BASH, DOCS_HOSTING_OWNER),
        docsNote(
          'Not released yet. The server is not published as a package, and the installer has only run on a development machine. <hosting>The self-hosting guide</hosting> is the place to check what is ready.',
        ),
      ],
    },
    {
      id: 'how-mail-leaves',
      title: 'How the mail leaves',
      blocks: [
        docsTable(
          'The two ways to send from your own server',
          ['Way', 'What sends', 'What it costs', 'Ready'],
          [
            [
              `With ${APP_NAME}`,
              `${APP_NAME} sends with a key of your account there, and your server keeps the data`,
              `What ${APP_NAME} charges for the mail you send`,
              'Yes',
            ],
            [
              'Your own engine',
              'The sending engine runs inside the server, signs with DKIM, delivers from your address and receives on port 25',
              'Nothing beyond the server',
              'Written, not released',
            ],
          ],
        ),
        docsText(
          `The first way is one setting, \`${DOCS_HOSTING_PLATFORM_KEY}\`. Without it, and without the engine, the console says sending is not connected and nothing is sent. Nothing is faked to look complete. <postPlatform>What ${APP_NAME} is</postPlatform> has its own post.`,
        ),
      ],
    },
    {
      id: 'who-gets-in',
      title: 'Who gets in',
      blocks: [
        docsList(
          'The account made at install owns the server. It signs in with an email and a password, because a new server cannot email a code yet.',
          'Sign-ups are closed. People come in by invitation, and while the server sends no mail you copy the link of an invitation and send it yourself.',
          'A workspace has the limits you set for the server and none where you set none.',
        ),
      ],
    },
    {
      id: 'upkeep',
      title: 'Upkeep',
      blocks: [
        docsCode(DOCS_BASH, DOCS_HOSTING_COMMANDS),
        docsList(
          'To back it up, stop the service and copy the one folder.',
          'To upgrade, run one command. A new version applies its own changes to the database when it starts.',
          'For a forgotten password there is a command on the server. Nothing is recovered by email until the server sends email.',
        ),
      ],
    },
    {
      id: 'should-you',
      title: 'Should you host it yourself?',
      blocks: [
        docsList(
          'Yes, if your data has to stay on machines you control, or if a server costs you less than a subscription and someone on the team looks after servers anyway.',
          'No, if nobody wants to be woken by a full disk. Our cloud runs the same code.',
        ),
        docsText(
          'And if you deliver from your own address one day: a new address has no reputation with the large mail providers, so start with small volumes and let it grow.',
        ),
        docsText('The <selfHost>self-hosting page</selfHost> has every setting a server reads.'),
      ],
    },
  ],
  references: [
    { title: 'cloud-init documentation', url: 'https://cloudinit.readthedocs.io/', publisher: 'cloud-init' },
    { title: 'Caddy', url: 'https://caddyserver.com/', publisher: 'Caddy' },
    { title: 'Bun', url: 'https://bun.sh/', publisher: 'Bun' },
    { title: 'SQLite', url: 'https://www.sqlite.org/', publisher: 'SQLite' },
  ],
}
