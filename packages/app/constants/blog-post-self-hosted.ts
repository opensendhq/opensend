import { BLOG_AUTHOR_IDS } from '@/constants/blog-author-ids'
import { BLOG_COVER_SCENES } from '@/constants/blog-cover-scenes'
import { BLOG_COVER_STICKER_SELF_HOSTED } from '@/constants/blog-cover-stickers'
import { BLOG_LINKS } from '@/constants/blog-links'
import { BLOG_SLUGS } from '@/constants/blog-slugs'
import { BLOG_TAG_IDS } from '@/constants/blog-tag-ids'
import { BLOG_TOPIC_IDS } from '@/constants/blog-topic-ids'
import {
  DOCS_HOSTING_COMMANDS,
  DOCS_HOSTING_DOCKER_INSTALL,
  DOCS_HOSTING_INSTALL,
  DOCS_HOSTING_OWNER,
  DOCS_HOSTING_PLATFORM_KEY,
} from '@/constants/docs-hosting'
import {
  SITE_SERVER_AMAZON_SES_VERSION,
  SITE_SERVER_CLOUDFLARE_VERSION,
  SITE_SERVER_ENGINE_VERSION,
  SITE_SERVER_OPEN_EMAIL_VERSION,
} from '@/constants/site-server-versions'
import { SITE_SERVER_SIZES } from '@/constants/site-server-size'
import {
  DOCS_BASH,
  docsCode,
  docsList,
  docsNote,
  docsSteps,
  docsTable,
  docsText,
} from '@/constants/docs'
import type { BlogPost } from '@/types/interfaces/blog'
import { Database, HardDrives, PaperPlaneTilt } from '@phosphor-icons/react'
import { AMAZON_SES_NAME } from '@repo/api/constants/amazon-ses-names'
import { APP_NAME } from '@repo/api/constants/app-config'
import { docsServerSince } from '@/constants/docs-server-release'
import { CLOUDFLARE_EMAIL_NAME, CLOUDFLARE_NAME } from '@repo/api/constants/cloudflare-names'
import { siteServices } from '@/constants/site-services'
import { OPEN_EMAIL_NAME } from '@repo/api/constants/open-email'
import { PRODUCT_ENGINE_NAME, PRODUCT_NAME } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'
import { FEATURE_TONES } from '@repo/ui/constants/tones'

export const BLOG_POST_SELF_HOSTED: BlogPost = {
  slug: BLOG_SLUGS.SELF_HOSTED,
  title: () => 'A self-hosted email API: what it takes to run your own',
  searchTitle: () => 'Self-hosted email API: what it takes to run one',
  description: () =>
    `What you need to run an email API on your own server: the machine, the DNS, the ports and a way to deliver. ${PRODUCT_NAME} does it as one program.`,
  published: '2026-12-05',
  updated: '2027-01-01',
  author: BLOG_AUTHOR_IDS.BENJAMIN,
  topics: [BLOG_TOPIC_IDS.GUIDES, BLOG_TOPIC_IDS.OPEN_SOURCE],
  tags: [BLOG_TAG_IDS.SELF_HOSTING, BLOG_TAG_IDS.DNS, BLOG_TAG_IDS.DELIVERABILITY],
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
    `You choose how such a server sends: through ${siteServices()} with a key of your own account there, or with its own sending engine, which it carries since version ${SITE_SERVER_ENGINE_VERSION}.`,
    'One line installs it, with Docker or without.',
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
          'Ask of any self-hosted email API which half you host.',
        ),
      ],
    },
    {
      id: 'what-you-run',
      title: 'What you run',
      blocks: [
        docsText(
          `One program serves the dashboard, the API and the MCP server from one address, and the docs stay on our site. It keeps everything in one folder: a SQLite database and the files of your emails. It also runs the schedule that sends broadcasts and moves automations along, once a minute.`,
        ),
        docsText(
          'It is the same code as our cloud, so the docs hold on your server too, apart from plans and billing, and from what your way of sending does differently.',
        ),
      ],
    },
    {
      id: 'what-you-need',
      title: 'What you need',
      blocks: [
        docsList(
          `A Linux server with root access and at least ${SITE_SERVER_SIZES.SMALLEST.cpus} vCPU, ${SITE_SERVER_SIZES.SMALLEST.memoryGb} GB of memory and ${SITE_SERVER_SIZES.SMALLEST.diskGb} GB of disk. The installer with Docker runs where Docker's own install script does, and the one without Docker is written for Debian and Ubuntu.`,
          'A name that points at it with an A record, such as `mail.example.com`. People open the dashboard there, and programs call the API there.',
          'Ports 80 and 443 open, for the certificate and for `https`.',
          'An IPv4 address. The installers fetch what they need over IPv4.',
          'One secret of at least 32 characters, made once, which signs every session and seals what the database stores. You never make it: the installer or the server does.',
        ),
        docsText(
          'To deliver from the server itself you also need port 25 open in both directions and a PTR record that names the server. Ask your host whether port 25 is open.',
        ),
      ],
    },
    {
      id: 'install',
      title: 'Installing it',
      blocks: [
        docsText(
          'With Docker it is one line, run as root on a new Linux server. It takes the name people will open:',
        ),
        docsCode(DOCS_BASH, DOCS_HOSTING_DOCKER_INSTALL),
        docsSteps(
          'It installs Docker with Docker\'s own script when the server has none.',
          'It starts the server with Caddy in front of it, which serves `https` and renews the certificate.',
          'It ends with the address of the setup page and a setup code. The server makes its secret at its first start and keeps it with its data.',
        ),
        docsText('Without Docker, on Debian or Ubuntu, the other installer takes the address:'),
        docsCode(DOCS_BASH, DOCS_HOSTING_INSTALL),
        docsText(
          'It installs Caddy and Bun, makes a user for the server to run as, writes the settings with a new secret and a service that starts with the machine, and ends the same way.',
        ),
        docsText(
          'Open the address, and the setup page asks for that code, makes the account that owns the server and asks how it sends. On a host that takes user data, such as Hetzner or DigitalOcean, either installer can run by itself at the first boot. Put the address and a setup code of your own at the top of `cloud-init-docker.sh` first, and nothing needs a terminal. Leave it out, and this prints the code the server made:',
        ),
        docsCode(DOCS_BASH, DOCS_HOSTING_OWNER),
        docsNote(
          '<hosting>The self-hosting guide</hosting> has both installers, every setting they write and what each way of sending needs.',
        ),
      ],
    },
    {
      id: 'how-mail-leaves',
      title: 'How the mail leaves',
      blocks: [
        docsTable(
          'The ways to send from your own server',
          ['Way', 'What sends', 'What it costs', 'Ready'],
          [
            [
              `With the ${PRODUCT_ENGINE_NAME}`,
              'What a new server starts with. The engine runs inside the server, signs with DKIM, delivers from your address and receives on port 25',
              'Nothing beyond the server',
              docsServerSince(SITE_SERVER_ENGINE_VERSION),
            ],
            [
              `With ${APP_NAME}`,
              `${APP_NAME} sends with a key of your account there, and your server keeps the data`,
              `What ${APP_NAME} charges for the mail you send`,
              'Yes',
            ],
            [
              `With ${OPEN_EMAIL_NAME}`,
              `${OPEN_EMAIL_NAME} sends with an account API key of yours there, through a mailbox it keeps for each domain, and your server keeps the data`,
              `What ${OPEN_EMAIL_NAME} charges for the mail you send`,
              docsServerSince(SITE_SERVER_OPEN_EMAIL_VERSION),
            ],
            [
              `With ${CLOUDFLARE_EMAIL_NAME}`,
              `${CLOUDFLARE_NAME} sends and receives with an API token of your account there, for transactional email only, and your server keeps the data`,
              `The Workers Paid plan, and what ${CLOUDFLARE_NAME} charges for the mail you send`,
              docsServerSince(SITE_SERVER_CLOUDFLARE_VERSION),
            ],
            [
              `With ${AMAZON_SES_NAME}`,
              'Amazon sends and receives with an access key of your AWS account, broadcasts included, and your server keeps the data',
              'What Amazon charges for the mail you send and receive',
              docsServerSince(SITE_SERVER_AMAZON_SES_VERSION),
            ],
          ],
        ),
        docsText(
          `A server with the engine has nothing to connect: where port 25 is open, you add a domain with its DNS records, and it sends. ${APP_NAME} takes one step: on the setup page, or later under Settings, Server, give the server an API key of your ${APP_NAME} account, or \`${DOCS_HOSTING_PLATFORM_KEY}\` in its settings file. Every workspace on the server then sends through the ${APP_NAME} workspace that key belongs to, so any plan there works. Without a key, and without the engine, the console says sending is not connected and nothing is sent. <postPlatform>What ${APP_NAME} is</postPlatform> has its own post.`,
        ),
        docsText(
          `Before you choose ${AMAZON_SES_NAME}, read <postSesSandbox>how to get out of its sandbox</postSesSandbox>, because Amazon has to approve a new account first. ${CLOUDFLARE_EMAIL_NAME} needs the paid Workers plan and takes no newsletters: <postCloudflareEmail>what it costs and where it stops</postCloudflareEmail>.`,
        ),
      ],
    },
    {
      id: 'who-gets-in',
      title: 'Who gets in',
      blocks: [
        docsList(
          'The account made on the setup page owns the server. It signs in with an email and a password, because a new server cannot email a code yet.',
          'Sign-ups start closed, and the owner can open them under Settings, Server. Until then people come in by invitation, and while the server sends no mail you copy the link of an invitation and send it yourself.',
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
          'To back it up, stop the server and copy its one folder, which is a volume when it runs with Docker. Without Docker, keep the settings file with it, since it holds the secret.',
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
          'And if you deliver from your own address: a new address has no reputation with the large mail providers, so start with small volumes and let it grow.',
        ),
        docsText('<hosting>The self-hosting guide</hosting> lists every setting a server reads.'),
      ],
    },
  ],
  references: [
    { title: 'cloud-init documentation', url: 'https://docs.cloud-init.io/', publisher: 'cloud-init' },
    { title: 'Caddy', url: 'https://caddyserver.com/', publisher: 'Caddy' },
    { title: 'Bun', url: 'https://bun.sh/', publisher: 'Bun' },
    { title: 'SQLite', url: 'https://www.sqlite.org/', publisher: 'SQLite' },
  ],
}
