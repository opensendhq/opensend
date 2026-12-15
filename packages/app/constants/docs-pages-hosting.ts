import {
  DOCS_BASH,
  DOCS_KEY_ENV,
  DOCS_TS,
  DOCS_URL_ENV,
  docsCode,
  docsList,
  docsNote,
  docsSteps,
  docsTable,
  docsText,
  docsWalkthrough,
} from '@/constants/docs'
import { DOCS_SCENE_MARKS, DOCS_SCENES } from '@/constants/docs-scenes'
import {
  DASHBOARD_SERVER_CLOUDFLARE_NAME,
  DASHBOARD_SERVER_LIMITS_SAVE,
  DASHBOARD_SERVER_SIGN_UPS_LABEL,
} from '@/constants/dashboard-server'
import { SITE_SERVER_MEASURE, SITE_SERVER_SIZES, siteGigabytesPerMillion } from '@/constants/site-server-size'
import { docsCliNotOut } from '@/constants/docs-pages-cli'
import { siteNpmRelease, siteServerHas, siteServerOut } from '@/constants/site-changelog-npm'
import {
  SITE_SERVER_ENGINE_VERSION,
  SITE_SERVER_FIRST_VERSION,
  SITE_SERVER_OPEN_EMAIL_VERSION,
} from '@/constants/site-changelog-server'
import { SITE_CHANGELOG_TRACKS } from '@/constants/site-changelog-sets'
import type { DocsPage } from '@/types/interfaces/docs'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import { DASHBOARD_EMAIL_HEADERS_MAX, DASHBOARD_ATTACHMENTS_MAX_BYTES } from '@repo/api/constants/dashboard-emails'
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
import { APP_NAME, APP_SLUG } from '@repo/api/constants/app-config'
import { DASHBOARD_PLATFORM_KEY_SCOPES } from '@repo/api/constants/dashboard-platform'
import { DASHBOARD_WEBHOOK_EVENTS } from '@repo/api/constants/dashboard-sets'
import {
  OPEN_EMAIL_API_ORIGIN,
  OPEN_EMAIL_KEY_PREFIX,
  OPEN_EMAIL_NAME,
  OPEN_EMAIL_ROOM_RESERVE_SHARE,
  OPEN_EMAIL_SENDER_LOCAL,
} from '@repo/api/constants/open-email'
import {
  PRODUCT_CLASS,
  PRODUCT_ENV_PREFIX,
  PRODUCT_IMAGE,
  PRODUCT_KEY_PREFIX,
  PRODUCT_NAME,
  PRODUCT_PACKAGE,
  PRODUCT_SERVER_COMMAND,
  PRODUCT_SERVER_PACKAGE,
  PRODUCT_SITE_URL,
  PRODUCT_SLUG,
} from '@repo/api/constants/product-config'
import { APP_PATHS } from '@repo/api/constants/app-paths'

const serverOnNpm = (): boolean => siteNpmRelease(SITE_CHANGELOG_TRACKS.SERVER) !== null

const openEmailOut = (): boolean => siteServerHas(SITE_SERVER_OPEN_EMAIL_VERSION)

const engineOut = (): boolean => siteServerHas(SITE_SERVER_ENGINE_VERSION)

export const DOCS_HOSTING_COMMAND: string = PRODUCT_SERVER_COMMAND

export const DOCS_HOSTING_PACKAGE: string = PRODUCT_SERVER_PACKAGE

export const DOCS_HOSTING_ENGINE: string = `@${APP_SLUG}/engine`

export const DOCS_HOSTING_PLATFORM_KEY: string = `${APP_SLUG.toUpperCase()}_API_KEY`

export const DOCS_HOSTING_PLATFORM_TENANCY: string = 'PLATFORM_TENANCY'

export const DOCS_HOSTING_OPEN_EMAIL_KEY: string = 'OPENEMAIL_API_KEY'

export const DOCS_HOSTING_OPEN_EMAIL_URL: string = 'OPENEMAIL_API_URL'

export const DOCS_HOSTING_OPEN_EMAIL_SECTION: string = 'openemail'

export const DOCS_HOSTING_CHOOSE_SECTION: string = 'choose'

export const DOCS_HOSTING_PLATFORM_SECTION: string = APP_SLUG

export const DOCS_HOSTING_PLATFORM_SCOPES: string = DASHBOARD_PLATFORM_KEY_SCOPES.map(
  (scope) => `\`${scope}\``,
).join(', ')

export const DOCS_HOSTING_PERCENT: number = 100

export const DOCS_HOSTING_INSTALL: string = 'sudo bash install.sh https://mail.example.com'

export const DOCS_HOSTING_SETUP_PAGE: string = 'https://mail.example.com/setup'

export const DOCS_HOSTING_FIRST_BOOT: string = `hcloud server create --name mail --type <type> --image <image> --ssh-key <key> --user-data-from-file cloud-init-docker.sh
doctl compute droplet create mail --image <image> --size <size> --ssh-keys <key> --user-data-file cloud-init-docker.sh`

export const DOCS_HOSTING_OWNER: string = `ssh root@<server> ${DOCS_HOSTING_COMMAND} owner`

export const DOCS_HOSTING_OWNER_BY_COMMAND: string = `${DOCS_HOSTING_COMMAND} owner you@example.com`

export const DOCS_HOSTING_ONE_LINE: string = `curl -fsSL ${PRODUCT_SITE_URL}${APP_PATHS.SELF_HOST_INSTALLER} | sudo bash`

export const DOCS_HOSTING_DOCKER_INSTALL: string = `${DOCS_HOSTING_ONE_LINE} -s mail.example.com`

export const DOCS_HOSTING_DOCKER_COMMANDS: string = `${DOCS_HOSTING_COMMAND} status
${DOCS_HOSTING_COMMAND} logs
${DOCS_HOSTING_COMMAND} upgrade
${DOCS_HOSTING_COMMAND} password someone@example.com`

export const DOCS_HOSTING_CONTAINERS: string = `echo SERVER_NAME=mail.example.com > .env
docker compose up -d
docker compose exec ${PRODUCT_SLUG} ${DOCS_HOSTING_COMMAND} owner`

export const DOCS_HOSTING_RUN_IMAGE: string = `docker run -d --name ${PRODUCT_SLUG} -p 3000:3000 -v ${PRODUCT_SLUG}-data:/data \\
  -e SERVER_URL=https://mail.example.com ${PRODUCT_IMAGE}`

export const DOCS_HOSTING_IMAGE_VERSION: string = `${PRODUCT_ENV_PREFIX}_VERSION`

export const DOCS_HOSTING_BY_HAND: string = `bun add ${DOCS_HOSTING_PACKAGE}

export SERVER_URL=https://mail.example.com
export AUTH_SECRET="$(openssl rand -hex 32)"

bunx -p ${DOCS_HOSTING_PACKAGE} ${DOCS_HOSTING_COMMAND} start`

export const DOCS_HOSTING_COMMANDS: string = `${DOCS_HOSTING_COMMAND} status
${DOCS_HOSTING_COMMAND} logs
${DOCS_HOSTING_COMMAND} restart
${DOCS_HOSTING_COMMAND} upgrade`

export const DOCS_HOSTING_MAIL_FROM: string = `MAIL_FROM="Acme <hello@mail.example.com>"`

export const DOCS_HOSTING_ADDRESS: string = 'https://mail.example.com'

export const DOCS_HOSTING_SDK: string = `import { ${PRODUCT_CLASS} } from '${PRODUCT_PACKAGE}'

const ${PRODUCT_SLUG} = new ${PRODUCT_CLASS}(process.env.${DOCS_KEY_ENV}, { baseUrl: '${DOCS_HOSTING_ADDRESS}' })`

export const DOCS_HOSTING_CLIENTS_ENV: string = `export ${DOCS_KEY_ENV}=${PRODUCT_KEY_PREFIX}...
export ${DOCS_URL_ENV}=${DOCS_HOSTING_ADDRESS}`

export const DOCS_HOSTING_CLI_LOGIN: string = `${PRODUCT_SLUG} login --api-url ${DOCS_HOSTING_ADDRESS}`

export const DOCS_HOSTING_SMTP_SECTION: string = 'smtp'

export const DOCS_HOSTING_SMTP_ENV: string = `SERVER_SMTP_PORT=${DASHBOARD_SMTP_PORT}`

export const DOCS_HOSTING_SMTP_CLIENT: string = `import nodemailer from 'nodemailer'

const transport = nodemailer.createTransport({
  host: 'mail.example.com',
  port: ${DASHBOARD_SMTP_PORT},
  secure: true,
  auth: { user: '${DASHBOARD_SMTP_USER}', pass: process.env.${DOCS_KEY_ENV} },
})

const sent = await transport.sendMail({
  from: 'Acme <hello@mail.example.com>',
  to: 'ada@example.com',
  subject: 'Your receipt for November',
  text: 'Thanks for your order.',
  headers: { '${DASHBOARD_SMTP_IDEMPOTENCY_HEADER}': 'receipt-1042' },
})

console.log(sent.response)`

export const DOCS_HOSTING_SMTP_RELAY: string = `SERVER_SMTP_API_URL=${DOCS_HOSTING_ADDRESS} SERVER_SMTP_PLAIN_PORT=${DASHBOARD_SMTP_PLAIN_PORT} ${DOCS_HOSTING_COMMAND} relay`

export const DOCS_PAGE_HOSTING: DocsPage = {
  slug: 'self-hosting',
  title: 'Self-hosting',
  lede: `Run ${PRODUCT_NAME} on a server of your own: the dashboard, this API and the database in one program, with a sending engine underneath, or ${APP_NAME} or ${OPEN_EMAIL_NAME} behind it.`,
  sections: [
    {
      id: 'what',
      title: 'What you run',
      blocks: [
        docsNote(
          `Version ${siteServerOut()} is out as an image, and the installer with Docker installs it. ${engineOut() ? `It sends with its own engine, through ${APP_NAME} or through ${OPEN_EMAIL_NAME}, as its owner chooses.` : `It sends through ${openEmailOut() ? `${APP_NAME} or ${OPEN_EMAIL_NAME}` : `${APP_NAME} for now`}: the engine joins the server in a later version.`} ${serverOnNpm() ? `It is also on npm as \`${DOCS_HOSTING_PACKAGE}\`, which the installer without Docker installs.` : 'The server is not on npm yet, so the installer without Docker and `cloud-init.sh` cannot finish until it is.'} The installers have run on test servers of our own, with Ubuntu 24.04 and Debian 12. <changelogServer>The changelog of the server</changelogServer> lists every version.`,
        ),
        docsText(
          `One program, \`${DOCS_HOSTING_COMMAND}\`, serves the dashboard and this API from one address. These docs stay on our site, and a link to them from your dashboard opens them there. It keeps everything in one folder: a SQLite database, the files of your emails and what the engine stores. It also runs the schedule that sends broadcasts and moves automations along, once a minute.`,
        ),
        docsTable(
          'The ways to send from your own server',
          ['Way', 'What sends', 'What it costs'],
          [
            [
              'Your own engine',
              `${engineOut() ? `Since ${SITE_SERVER_ENGINE_VERSION}, the server starts the engine in \`${DOCS_HOSTING_ENGINE}\` inside it` : `Not in the server yet. A later version starts the engine in \`${DOCS_HOSTING_ENGINE}\` inside the server`}: it signs with DKIM, delivers from your address and receives on port 25`,
              'Nothing beyond the server',
            ],
            [
              `With ${APP_NAME}`,
              `${APP_NAME} sends with a key of your account there, and your server keeps the data`,
              `What ${APP_NAME} charges for the mail you send`,
            ],
            [
              `With ${OPEN_EMAIL_NAME}`,
              `${openEmailOut() ? '' : `Not in the server yet: it comes with ${SITE_SERVER_OPEN_EMAIL_VERSION}. `}${OPEN_EMAIL_NAME} sends with an account API key of yours there, through a mailbox it keeps for each domain, and your server keeps the data`,
              `What ${OPEN_EMAIL_NAME} charges for the mail you send`,
            ],
            [
              `With ${DASHBOARD_SERVER_CLOUDFLARE_NAME}`,
              'Coming soon, and not built yet. It will send with your own Cloudflare account',
              'What Cloudflare charges for the mail you send',
            ],
          ],
        ),
        docsText(
          '<selfHostingChoose>Choose how it sends</selfHostingChoose> sets the ways side by side.',
        ),
        docsText(
          'The code is the same whoever hosts it, so every page of these docs holds on your server too. What differs is listed at the end of this page.',
        ),
      ],
    },
    {
      id: 'needs',
      title: 'What you need',
      blocks: [
        docsList(
          'A Linux server with root access. The installer with Docker runs where Docker\'s own install script does, such as Debian, Ubuntu and Fedora. The one without Docker is written for Debian and Ubuntu.',
          'A name that points at it with an A record, such as `mail.example.com`. People open the dashboard there, and programs call the API there.',
          'Ports 80 and 443 open and free, for the certificate and for `https`. The installer with Docker stops when another program holds them, and its containers also take ports 25 and 465.',
          'An IPv4 address. The registry the image comes from, and the host the runtime of the installer without Docker comes from, have no IPv6.',
          'For your own engine: port 25 open in both directions, and a PTR record that names the server for its address. Many hosting companies keep port 25 closed on a new account until you ask them.',
          `For SMTP: the port you give it open to the programs that send, usually \`${DASHBOARD_SMTP_PORT}\`.`,
        ),
      ],
    },
    {
      id: 'size',
      title: 'Server size',
      blocks: [
        docsTable(
          'What the server needs',
          ['', 'To start', 'With room to grow'],
          [
            ['CPU', `${SITE_SERVER_SIZES.SMALLEST.cpus} vCPU`, `${SITE_SERVER_SIZES.RECOMMENDED.cpus} vCPU`],
            ['Memory', `${SITE_SERVER_SIZES.SMALLEST.memoryGb} GB`, `${SITE_SERVER_SIZES.RECOMMENDED.memoryGb} GB`],
            ['Disk', `${SITE_SERVER_SIZES.SMALLEST.diskGb} GB SSD`, `${SITE_SERVER_SIZES.RECOMMENDED.diskGb} GB SSD`],
          ],
        ),
        docsText(
          `The smallest plan of most hosts is enough to start. Measured on ${SITE_SERVER_MEASURE.day} with test emails, the server held about ${SITE_SERVER_MEASURE.idleMb} MB of memory at rest and ${SITE_SERVER_MEASURE.peakMb} MB while it answered ${SITE_SERVER_MEASURE.parallel} requests at a time, and one core took about ${SITE_SERVER_MEASURE.emailsPerSecond} emails a second. Sending through ${APP_NAME} waits on the network far more than on the server.`,
        ),
        docsText(
          `Nothing is deleted by itself, so the disk grows with what you send: about ${siteGigabytesPerMillion(SITE_SERVER_MEASURE.emailBytes)} GB for every million emails, which counts each email, its events and the request that sent it, and ${siteGigabytesPerMillion(SITE_SERVER_MEASURE.contactBytes)} GB for every million contacts, plus the files of the mail you receive and the images you keep. Logs are kept forever too: webhook deliveries and the events your app sends add to it. All of it is in the one folder, so watch its size and back it up.`,
        ),
        docsNote(
          engineOut()
            ? 'The sending engine is not in these numbers. It needs port 25 and memory of its own.'
            : 'The sending engine is not in these numbers. It needs port 25 and memory of its own, and this page will say how much once the server carries it.',
        ),
      ],
    },
    {
      id: 'containers',
      title: 'Install it with Docker',
      blocks: [
        docsText(
          `The image \`${PRODUCT_IMAGE}\` holds the server, for \`amd64\` and \`arm64\` machines. On a new Linux server, one line fetches the installer from this site and runs it as root. It takes the name people will open, and asks for it when you give none:`,
        ),
        docsCode(DOCS_BASH, DOCS_HOSTING_DOCKER_INSTALL),
        docsSteps(
          'It installs Docker with Docker\'s own script when the server has none.',
          `It writes a group of three containers to the \`${PRODUCT_SLUG}\` folder in \`/opt\`: the server, Caddy, which serves \`https\` and renews the certificate, and one that hands the certificate to the mail port.`,
          'It fetches the image, starts the containers and waits until the server answers.',
          'It ends with the address of the setup page and the setup code. The server makes its secret at the first start and keeps it with its data, in a volume.',
        ),
        docsText(
          'Run it again to upgrade: it keeps your settings and starts the newest image. It also leaves a command for the rest, which hands every other word to the server in its container:',
        ),
        docsCode(DOCS_BASH, DOCS_HOSTING_DOCKER_COMMANDS),
        docsText(
          'With Docker Compose by hand, `compose.yaml` is the same group. Put the name in a `.env` file beside it, start it, and print the setup page:',
        ),
        docsCode(DOCS_BASH, DOCS_HOSTING_CONTAINERS),
        docsText(
          `To choose the setup code yourself, put \`SETUP_CODE\` beside \`SERVER_NAME\` before the first start. \`${DOCS_HOSTING_IMAGE_VERSION}\` holds the server to one version instead of the newest.`,
        ),
        docsText(
          `To take mail over SMTP, put \`SMTP_PORT=${DASHBOARD_SMTP_PORT}\` beside \`SERVER_NAME\` once \`docker compose exec ${PRODUCT_SLUG} ls /tls\` lists \`cert.pem\` and \`key.pem\`, then run \`docker compose up -d\` again.`,
        ),
        docsText(
          `The image holds the server alone, so it sends through ${APP_NAME} once you give it an API key, on the setup page or under Settings, Server. \`install-docker.sh\`, which this site serves at \`${APP_PATHS.SELF_HOST_INSTALLER}\`, \`cloud-init-docker.sh\`, \`compose.yaml\` and \`coolify.yaml\` are in the source, under \`apps/server/deploy\`.`,
        ),
      ],
    },
    {
      id: 'platforms',
      title: 'On Coolify and other platforms',
      blocks: [
        docsText(
          'Coolify brings its own proxy and certificates, so it runs the server alone. Create a Docker Compose Empty service and paste `coolify.yaml`. Coolify gives the service an address, and the setup code is the `SERVICE_PASSWORD_SETUPCODE` value among its variables. `coolify.yaml` names one version of the image: to upgrade, change that tag in Coolify and deploy again.',
        ),
        docsText(
          'Any other platform that runs a container needs four things: the image, port 3000 or the port it gives in `PORT`, a volume that lasts on `/data`, and `SERVER_URL` set to the address it serves. Behind its proxy, also set `SERVER_TRUSTED_PROXIES` to the range of the proxy, so that limits stay per visitor. The server runs as a user of its own, not as root, so a folder of the host mounted on `/data` has to be writable by it. `/v1/health` answers while the server runs, for the health check of a platform.',
        ),
        docsCode(DOCS_BASH, DOCS_HOSTING_RUN_IMAGE),
        docsText(
          'SMTP and the engine need ports of their own that these platforms do not pass on. Use the installer for them.',
        ),
      ],
    },
    {
      id: 'install',
      title: 'Install it without Docker',
      blocks: [
        docsText(
          'The installer without Docker is `install.sh` in `apps/server/deploy` of the source, not the file this site serves. It takes the address people will open.',
        ),
        docsCode(DOCS_BASH, DOCS_HOSTING_INSTALL),
        docsSteps(
          'It installs Caddy, which serves `https` and renews the certificate, and Bun, which runs the server.',
          `It makes a user named \`${PRODUCT_SLUG}\` for the server to run as, and its folders.`,
          serverOnNpm()
            ? `It installs the server from npm, as \`${DOCS_HOSTING_PACKAGE}\`.`
            : `It installs the server from npm, as \`${DOCS_HOSTING_PACKAGE}\`. The server is not on npm yet, so this installer cannot finish until it is, and until then the image is the way in.`,
          'It writes the settings with a new secret, a service that starts with the machine, and the proxy entry.',
          'It starts everything, and ends with the address of the setup page and the setup code.',
        ),
        docsText(
          `${serverOnNpm() ? 'The same' : 'Once the server is on npm, the same'} can be done by hand on any other machine with Bun: two settings are required, and the server then listens on \`127.0.0.1:3000\` behind a proxy of your choice. It writes the address of its setup page to its output when it starts.`,
        ),
        docsCode(DOCS_BASH, DOCS_HOSTING_BY_HAND),
      ],
    },
    {
      id: 'setup',
      title: 'Set it up',
      blocks: [
        docsText(
          'A new server has no account yet, so its first page is the setup page. Opening the address takes you there.',
        ),
        docsCode(DOCS_BASH, DOCS_HOSTING_SETUP_PAGE),
        docsWalkthrough(
          'Set up a new server in the browser',
          FEATURE_TONES.NEUTRAL,
          {
            id: 'code',
            title: 'Fill in the setup page',
            text: 'Enter the setup code the installer printed, name your company and give the email and the password of the account that owns the server.',
            scene: DOCS_SCENES.SETUP,
            mark: DOCS_SCENE_MARKS.SETUP_FIELDS,
          },
          {
            id: 'account',
            title: 'Make the account',
            text: 'Press Set up or Enter. The account is made, and it signs in with its email and password from then on.',
            scene: DOCS_SCENES.SETUP,
            mark: DOCS_SCENE_MARKS.SETUP_SUBMIT,
          },
          {
            id: 'sending',
            title: 'Choose how it sends',
            text: `${engineOut() ? `Choose the engine, which needs nothing more than port 25, or choose ${APP_NAME} or ${OPEN_EMAIL_NAME} and give an API key of your account there. ${DASHBOARD_SERVER_CLOUDFLARE_NAME} is greyed out, since it is coming.` : `Choose ${APP_NAME} and give an API key of your account there. The engine stays greyed out until a version of the server carries it, and ${OPEN_EMAIL_NAME} is listed from the version that carries it. ${DASHBOARD_SERVER_CLOUDFLARE_NAME} is greyed out too, since it is coming.`} Later skips the step: it is under Settings, Server afterwards.`,
            scene: DOCS_SCENES.SETUP_SENDING,
            mark: DOCS_SCENE_MARKS.SERVER_SENDING,
          },
        ),
        docsText(
          'The setup code is what keeps a stranger who finds the address first from taking the server. It works until the server has its owner, and never again. Where no browser is at hand, the same account is made with a command, which asks for the password twice.',
        ),
        docsCode(DOCS_BASH, DOCS_HOSTING_OWNER_BY_COMMAND),
      ],
    },
    {
      id: 'cloud',
      title: 'On a cloud server',
      blocks: [
        docsText(
          `A host that takes user data, such as Hetzner or DigitalOcean, can run the installer by itself when the server starts for the first time. \`cloud-init-docker.sh\` is the installer with Docker with your address on its third line and a setup code of your own on its fourth, so it takes no arguments. ${serverOnNpm() ? '`cloud-init.sh` is the same for the installer without Docker' : '`cloud-init.sh` is the same for the installer without Docker, which waits for the package of the server'}, and the steps below are the same for both.`,
        ),
        docsSteps(
          'Change the address on line 3 of `cloud-init-docker.sh`.',
          'Write a setup code on line 4: at least 12 letters or digits that only you know. Dashes, dots and underscores may sit between them.',
          'Create the server with that file as its user data, in the form of the host or with its tool.',
          'Point the name at the server. The certificate arrives by itself once the name resolves.',
          'Open the address and set the server up with your code. Nothing needs a terminal.',
        ),
        docsCode(DOCS_BASH, DOCS_HOSTING_FIRST_BOOT),
        docsText(
          'With line 4 left empty the server makes a code itself, and this prints the setup page with it:',
        ),
        docsCode(DOCS_BASH, DOCS_HOSTING_OWNER),
        docsText(
          'What happened at the first boot is in `/var/log/cloud-init-output.log` on the server.',
        ),
      ],
    },
    {
      id: 'commands',
      title: 'Run and upgrade it',
      blocks: [
        docsCode(DOCS_BASH, DOCS_HOSTING_COMMANDS),
        docsTable(
          'Commands',
          ['Command', 'What it does'],
          [
            ['`status`, `logs`', 'Shows whether the service runs, or follows what it writes'],
            ['`start`, `stop`, `restart`', 'Controls the service'],
            [
              '`upgrade`',
              'Without Docker, installs the newest server, and the engine where it is installed, writes the service files of that version, then restarts. With Docker, fetches the newest image and starts it',
            ],
            ['`version`', 'Shows the version of the server'],
            [
              '`owner`',
              'Says who owns the server. While nobody does, it prints the setup page and the setup code',
            ],
            [
              '`owner <email>`',
              'Makes the account that owns the server, with a password asked at the terminal, or read from standard input with `--password-stdin`. For an account that exists, it hands the server to that account',
            ],
            [
              '`password <email>`',
              'Gives an account a new password and signs it out everywhere',
            ],
            [
              '`two-factor <email>`',
              'Turns two-factor authentication off for an account that lost its app and its backup codes, and signs it out everywhere',
            ],
            [
              '`relay`',
              'Runs the SMTP relay alone, with no database and no dashboard, in front of the API at `SERVER_SMTP_API_URL`',
            ],
          ],
        ),
        docsText(
          `Everything the server stores is under \`SERVER_DATA_DIR\`, which the installer without Docker sets to the \`${PRODUCT_SLUG}\` folder in \`/var/lib\`. With Docker it is the volume \`${PRODUCT_SLUG}_data\`, secret included. Stop the server and copy that folder or volume to back it up. Without Docker, keep the settings file with it: its \`AUTH_SECRET\` seals what the database stores, and a copy restored under another secret cannot be read. The migrations of a new version run by themselves when it starts.`,
        ),
      ],
    },
    {
      id: 'settings',
      title: 'Settings',
      blocks: [
        docsText(
          `The settings are environment variables. The installer without Docker keeps them in \`server.env\`, in the \`${PRODUCT_SLUG}\` folder of \`/etc\`, where only root reads them: restart after a change. The installer with Docker keeps them in \`.env\`, in the \`${PRODUCT_SLUG}\` folder of \`/opt\`, and hands the server the settings of the table below, apart from the ones its containers set themselves: the data folder, the address it listens on, the trusted proxies and the certificate paths. Run \`${DOCS_HOSTING_COMMAND} start\` after a change, since \`restart\` keeps the old values. A server installed with an older installer takes them after the install line is run again.`,
        ),
        docsTable(
          'Settings',
          ['Name', 'Default', 'What it is'],
          [
            ['`SERVER_URL`', 'Required', 'The address people open'],
            ['`AUTH_SECRET`', 'Required', 'At least 32 characters, made once and never changed. It signs every session'],
            ['`SERVER_HOST`, `SERVER_PORT`', '`127.0.0.1`, `3000`', 'Where it listens, behind the proxy'],
            ['`SERVER_DATA_DIR`', '`data`', 'The folder for the database, the files and the engine'],
            ['`SERVER_ENGINE`', '`on`', '`off` never starts the engine, as on `localhost`, where it cannot start'],
            [
              `\`${DOCS_HOSTING_PLATFORM_KEY}\``,
              'None',
              `A key of your ${APP_NAME} account, for a server that is set up without the dashboard. With it the server sends through ${APP_NAME} and the engine stays off, until the owner chooses in the dashboard`,
            ],
            [
              `\`${DOCS_HOSTING_PLATFORM_TENANCY}\``,
              '`shared`',
              `With a ${APP_NAME} key, every workspace sends through the ${APP_NAME} workspace the key belongs to, and a domain belongs to the workspace that added it first. They share one suppression list, one set of limits and one reputation. \`own\` gives each workspace one of its own, which needs a ${APP_NAME} plan with room for them and a key that may make workspaces and keys`,
            ],
            [
              `\`${DOCS_HOSTING_OPEN_EMAIL_KEY}\``,
              'None',
              `An account API key of ${OPEN_EMAIL_NAME}, for a server that is set up without the dashboard. It is read only where \`${DOCS_HOSTING_PLATFORM_KEY}\` is not set. With it the server sends through ${OPEN_EMAIL_NAME} and the engine stays off, until the owner chooses in the dashboard`,
            ],
            [
              `\`${DOCS_HOSTING_OPEN_EMAIL_URL}\``,
              `\`${OPEN_EMAIL_API_ORIGIN}\``,
              `The address of the ${OPEN_EMAIL_NAME} API, for a deployment of ${OPEN_EMAIL_NAME} of your own. It has to be an \`https\` address, or the key is not sent to it`,
            ],
            [
              '`SERVER_TRUSTED_PROXIES`',
              'None',
              'Addresses or ranges of a proxy on another machine or in another container, such as `172.16.0.0/12`. The server then reads the visitor\'s address from what that proxy forwards. The group of containers sets it',
            ],
            [
              '`SERVER_SETUP_CODE`',
              'Made by the server',
              'The code the setup page asks for, when you want to choose it: at least 12 letters or digits',
            ],
            [
              '`MAIL_FROM`',
              'None',
              'The sender of the server\'s own mail: sign-in codes and invitations',
            ],
            [
              '`SUPPORT_EMAIL`',
              'None',
              'Where an answer to the server\'s own mail goes',
            ],
            [
              '`TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`',
              'None',
              'The two keys of a Cloudflare Turnstile widget made for your address. With both set, asking for a sign-in code needs a passed check',
            ],
            [
              '`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`',
              'None',
              'An OAuth client of Google. With both set, the sign-in page offers Google',
            ],
            [
              '`GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`',
              'None',
              'The same for GitHub',
            ],
            [
              '`OPEN_ROUTER_API_KEY`',
              'None',
              'A key of OpenRouter, for the assistant and the AI step of automations. Both are off without it',
            ],
            ['`AI_CHAT_MODEL`', 'None', 'Another model for the assistant, by its name at OpenRouter'],
            ['`SERVER_SIGN_UPS`', '`closed`', 'What a new server starts with: `open` or `closed`'],
            [
              '`SERVER_PLAN_LIMITS`',
              'None',
              'The limits a new server starts with, as `name=number` pairs such as `members=10, domains=5`. `storage`, in bytes, is set only here',
            ],
          ],
        ),
        docsText(
          `\`SERVER_SIGN_UPS\`, \`SERVER_PLAN_LIMITS\` and \`${DOCS_HOSTING_PLATFORM_KEY}\` only give a new server its first values. Once the owner changes one of them in the dashboard, the dashboard holds it, and the server says in its log at every start that the file no longer applies.`,
        ),
        docsText(
          'The owner of the server changes them under Settings, Server. Everyone else sees them and changes nothing. Choose a step to see its screen.',
        ),
        docsWalkthrough(
          'Change the settings of a server in the dashboard',
          FEATURE_TONES.NEUTRAL,
          {
            id: 'sign-ups',
            title: 'Open sign-ups',
            get text() {
              return `Open Settings, then Server. Switch on ${DASHBOARD_SERVER_SIGN_UPS_LABEL()} to let anybody who reaches the address make an account, and switch it off to let people in by invitation only.`
            },
            scene: DOCS_SCENES.SERVER_SETTINGS,
            mark: DOCS_SCENE_MARKS.SERVER_SIGN_UPS,
          },
          {
            id: 'sending',
            title: 'Choose how it sends',
            text: `${engineOut() ? `Choose the engine, or choose ${APP_NAME} or ${OPEN_EMAIL_NAME} with an API key of your account there, and press Save. ${DASHBOARD_SERVER_CLOUDFLARE_NAME} is greyed out, since it is coming.` : `Choose ${APP_NAME} with an API key of your account there and press Save. The engine stays greyed out until a version of the server carries it, and ${OPEN_EMAIL_NAME} is listed from the version that carries it. ${DASHBOARD_SERVER_CLOUDFLARE_NAME} is greyed out too, since it is coming.`} The way can change only while the server has no domain.`,
            scene: DOCS_SCENES.SERVER_SETTINGS,
            mark: DOCS_SCENE_MARKS.SERVER_SENDING,
          },
          {
            id: 'limits',
            title: 'Set the limits',
            get text() {
              return `Type a limit for each workspace, or leave a field empty for none, then press ${DASHBOARD_SERVER_LIMITS_SAVE()}. A change holds at once for every workspace on the server.`
            },
            scene: DOCS_SCENES.SERVER_SETTINGS,
            mark: DOCS_SCENE_MARKS.SERVER_LIMITS,
          },
        ),
      ],
    },
    {
      id: 'people',
      title: 'Who gets in',
      blocks: [
        docsText(
          'The account made on the setup page owns the server. It signs in with its email and password, because a new server cannot email a code yet.',
        ),
        docsList(
          'Sign-ups are closed, so people come in by invitation. Invite someone under Settings, Team.',
          'While the server sends no mail, copy the link beside the invitation and send it yourself. The person opens it, chooses a password and joins. A password has 8 to 128 characters, with a lowercase and an uppercase letter, a digit and a special character. A link works once and for seven days, sending the invitation again replaces it, and only the owner of the server is shown it.',
          'To let anybody make an account, switch on Open sign-ups under Settings, Server. A new person signs in with an emailed code, or with Google or GitHub once their keys are set, so the server needs one of them first.',
          `Everyone changes their own password on their profile page. For a forgotten one, the sign-in page emails a link once the server sends its own mail. Before that, run \`${DOCS_HOSTING_COMMAND} password <email>\` on the server.`,
        ),
        docsText(
          'The server settings are read and changed through <refServer>the API</refServer> too. Only the owner changes them, signed in: a key belongs to one workspace, and these settings govern all of them.',
        ),
      ],
    },
    {
      id: 'limits',
      title: 'Limits',
      blocks: [
        docsText(
          'A workspace on your server is on the `self_hosted` plan. It has the limits you set and none where you set none. Set them under Settings, Server. A change applies at once to every workspace, the ones that exist already included.',
        ),
        docsTable(
          'What can be limited',
          ['Limit', 'What it counts', 'At the limit'],
          [
            ['`transactional`', 'Emails sent in a month through the API, and by automations with unsubscribes switched off', 'Sending is refused'],
            ['`marketing`', 'Emails sent in a month as broadcasts, and by automations that respect unsubscribes', 'Broadcasts and those automations wait for the next month'],
            ['`contacts`', 'Contacts held', 'No more can be added'],
            ['`domains`', 'Domains added', 'No more can be added'],
            ['`members`', 'People, waiting invitations included', 'No more can be invited'],
          ],
        ),
        docsText(
          'Received emails and API requests are counted too, and nothing stops at a number for them.',
        ),
      ],
    },
    {
      id: 'mail',
      title: 'Send and receive',
      blocks: [
        docsSteps(
          'Add your domain in the dashboard and publish the DNS records it shows. <domains>Domains</domains> explains each one.',
          `With the engine${engineOut() ? '' : ', once a version of the server carries it'}: give the address of the server a PTR record that names it, and check that port 25 is open both ways.`,
          'Send a first email from the dashboard or the API, and watch it arrive.',
          `Set \`MAIL_FROM\` to an address on that domain, then run \`${DOCS_HOSTING_COMMAND} start\` with Docker, or \`${DOCS_HOSTING_COMMAND} restart\` without it. From then on the server emails sign-in codes and invitations by itself.`,
        ),
        docsCode(DOCS_BASH, DOCS_HOSTING_MAIL_FROM),
        docsText(
          `How the server sends is yours to choose. <selfHostingChoose>Choose how it sends</selfHostingChoose> sets the ways side by side, and <selfHostingPlatform>Sending through ${APP_NAME}</selfHostingPlatform> and <selfHostingOpenEmail>Sending through ${OPEN_EMAIL_NAME}</selfHostingOpenEmail> take you through each.`,
        ),
        docsNote(
          'Choose before you add a domain. A domain is registered with one way of sending and has DNS records of its own, so the way can change only while the server has no domain. To change it later, remove the domains, switch, and add them again. The same holds for a key of another account: a domain belongs to the account that took it.',
        ),
      ],
    },
    {
      id: DOCS_HOSTING_CHOOSE_SECTION,
      title: 'Choose how it sends',
      blocks: [
        docsText(
          `Your server keeps the data and the rules either way: the emails, the contacts, the templates, the automations and the logs. What you choose is the service that hands your mail to other mail servers and tells your server what became of it. ${engineOut() ? `Two take a key, ${APP_NAME} and ${OPEN_EMAIL_NAME}, and the engine sends from the server itself. ${DASHBOARD_SERVER_CLOUDFLARE_NAME} is coming, and the dashboard lists it greyed out until then.` : `Two take a key: ${APP_NAME} today, and ${OPEN_EMAIL_NAME} from the next version of the server. The engine and ${DASHBOARD_SERVER_CLOUDFLARE_NAME} are coming, and the dashboard lists them greyed out until then.`}`,
        ),
        docsTable(
          `${APP_NAME} and ${OPEN_EMAIL_NAME}, side by side`,
          ['', APP_NAME, OPEN_EMAIL_NAME],
          [
            [
              'What it is',
              `An email API, built by the team behind ${PRODUCT_NAME}`,
              'A mail host: mailboxes on your own domain, which also send',
            ],
            [
              'In the server',
              `Since ${SITE_SERVER_FIRST_VERSION}`,
              openEmailOut() ? `Since ${SITE_SERVER_OPEN_EMAIL_VERSION}` : `From ${SITE_SERVER_OPEN_EMAIL_VERSION}, which is not out yet`,
            ],
            [
              'What you give the server',
              'An API key of your account',
              `An account API key with no limits, which starts with \`${OPEN_EMAIL_KEY_PREFIX}\``,
            ],
            [
              'What it costs',
              `What ${APP_NAME} charges for the mail you send`,
              `Your ${OPEN_EMAIL_NAME} plan`,
            ],
            [
              'How much it sends',
              `What your ${APP_NAME} plan allows`,
              'What one mailbox may send, for each domain: 100 emails a day on its Starter plan and 500 on Pro in December 2026',
            ],
            [
              'Records to publish',
              `The ones ${APP_NAME} asks for, which <domains>Domains</domains> explains`,
              'One TXT record that proves the domain is yours, then the return path and two signing records',
            ],
            ['Opens and clicks', 'Counted, for each domain you switch them on for', 'Not counted'],
            [
              'Scheduled emails',
              `Kept at ${APP_NAME} until their time`,
              'Kept on your server until their time',
            ],
            [
              'Mail that arrives',
              'Comes to your server once the records of the domain are published',
              `Stays where the MX record of the domain points. Only a domain that already receives at ${OPEN_EMAIL_NAME} brings mail to your server`,
            ],
            [
              'Suppression list',
              `Kept by ${APP_NAME}, with every bounce and complaint on it`,
              'The do-not-send list of the account and the addresses that complained. A hard bounce is found by searching for it',
            ],
            [
              'Statistics of the service',
              `On the Metrics page, when each workspace has a ${APP_NAME} workspace of its own`,
              'Not offered',
            ],
            [
              'Several workspaces',
              `Share the ${APP_NAME} workspace of the key, unless \`${DOCS_HOSTING_PLATFORM_TENANCY}\` is \`own\``,
              'Share the one account',
            ],
            [
              'A domain',
              'Belongs to one workspace of the server',
              'Belongs to one workspace of the server',
            ],
            [
              'What your server needs',
              'A public `https` address, which both services report back to',
              'The same',
            ],
          ],
        ),
        docsText(
          `${engineOut() ? `${APP_NAME} takes whatever volume your plan there allows.` : `${APP_NAME} is the way that is out, and it takes whatever volume your plan there allows.`} ${OPEN_EMAIL_NAME} suits a server that sends little, or a team that already keeps its mail there. Your own engine ${engineOut() ? 'costs' : 'will cost'} nothing beyond the server and asks the most of you: port 25, a PTR record and a reputation to earn.`,
        ),
      ],
    },
    {
      id: DOCS_HOSTING_PLATFORM_SECTION,
      title: `Sending through ${APP_NAME}`,
      blocks: [
        docsText(
          `${APP_NAME} is the email infrastructure the team behind ${PRODUCT_NAME} builds and runs, and the way the server sends today. The server asks ${APP_NAME} whether the key is good before it keeps it, sealed, and it never shows the key again.`,
        ),
        docsSteps(
          `Make an API key in your ${APP_NAME} account. A key with full access is the simple choice. A narrower one needs these scopes: ${DOCS_HOSTING_PLATFORM_SCOPES}. Version ${SITE_SERVER_FIRST_VERSION} of the server also asks for \`account:read\` before it keeps a key, and ${SITE_SERVER_OPEN_EMAIL_VERSION} does not${openEmailOut() ? '' : ', once it is out'}. Give the key no expiry and no allowlist.`,
          `Choose ${APP_NAME} on the setup page or under Settings, Server, enter the key and save.`,
          'Add your domain in the dashboard and publish the records it shows. <domains>Domains</domains> explains each one.',
          'Check the domain. It is verified once the records are found, and sending is on.',
        ),
        docsText(
          `Every workspace of the server then sends through the ${APP_NAME} workspace the key belongs to, so any plan of yours works and nothing but a webhook and the domains is created in your account. For each workspace the server subscribes your API to its events there, and for each domain it adds a route that brings the mail of the domain back to your server.`,
        ),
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
              `They share the ${APP_NAME} workspace of the key: one suppression list, one set of limits and one reputation. That is made for a server with one team. \`${DOCS_HOSTING_PLATFORM_TENANCY}=own\` gives each workspace a ${APP_NAME} workspace of its own, which needs a plan with room for them and a key that may also make workspaces and keys`,
            ],
            [
              'A domain',
              'Belongs to one workspace of the server while the workspaces share the key. A second workspace that adds the same name is refused, since it would send from a domain it never proved',
            ],
            [
              'Opens and clicks',
              `${APP_NAME} counts them for each domain you switch them on for`,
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
              'Statistics of the service',
              `The Metrics page shows what ${APP_NAME} measured only when each workspace has a ${APP_NAME} workspace of its own. What your server counted itself is always there`,
            ],
            [
              'DNS records',
              'You publish them at your DNS provider yourself',
            ],
          ],
        ),
        docsNote(
          `${APP_NAME} tells your server what became of each email, and hands it the mail that arrives, at the address people open your dashboard at. So that address has to be a public \`https\` one, as the installers set it up. On a server without one an email is still sent, and it stays queued in your dashboard, since nothing reports what became of it.`,
        ),
      ],
    },
    {
      id: DOCS_HOSTING_OPEN_EMAIL_SECTION,
      title: `Sending through ${OPEN_EMAIL_NAME}`,
      blocks: [
        docsNote(
          openEmailOut()
            ? `This way is in the server since ${SITE_SERVER_OPEN_EMAIL_VERSION}.`
            : `This way is in the source and joins the server with ${SITE_SERVER_OPEN_EMAIL_VERSION}. The version that is out, ${siteServerOut()}, does not have it yet.`,
        ),
        docsText(
          `${OPEN_EMAIL_NAME} hosts mailboxes on your own domain and sends for them. Your server can send through it with an account API key of yours there, in place of ${APP_NAME} and of the engine. The server asks ${OPEN_EMAIL_NAME} whether the key is good before it keeps it, sealed, and it never shows the key again.`,
        ),
        docsSteps(
          `Make an API key for your account at ${OPEN_EMAIL_NAME}. It starts with \`${OPEN_EMAIL_KEY_PREFIX}\`, and it has to be limited to no domain and to no right: a key of one mailbox, or a key with limits, is refused.`,
          `Choose ${OPEN_EMAIL_NAME} on the setup page or under Settings, Server, enter the key and save.`,
          `Add your domain in the dashboard. It shows one TXT record first, which proves to ${OPEN_EMAIL_NAME} that the domain is yours. Publish it and check the domain again.`,
          `The page then lists the other records: the return path and the two signing records. Publish them, keep the first record until the domain is verified, and check again. The domain is verified once ${OPEN_EMAIL_NAME} sees them, and sending is on.`,
        ),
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
              `Listed only for a domain that receives at ${OPEN_EMAIL_NAME}`,
            ],
          ],
        ),
        docsText(
          `For each domain the server makes one mailbox at ${OPEN_EMAIL_NAME}, \`${OPEN_EMAIL_SENDER_LOCAL}\` at that domain, and points every address of the domain that has no mailbox of its own at it. That is what lets an email leave from any address of the domain. The mailbox keeps nothing itself. Removing the domain here removes the mailbox and, when nothing else of yours is on it, the domain there. A domain belongs to one workspace of the server.`,
        ),
        docsTable(
          `What is different with ${OPEN_EMAIL_NAME}`,
          ['What', 'How it is'],
          [
            [
              'Limits',
              `The sending limits are those of your ${OPEN_EMAIL_NAME} plan, for the account and for each mailbox, by the hour and by the day, and all mail of a domain leaves through its one mailbox. In December 2026 a mailbox sent 100 emails a day on its Starter plan and 500 on Pro, so this way suits a server that sends little. Nothing is lost at a limit: the API answers that the sending service did not take the email, so the request can be repeated, a scheduled email waits, and a broadcast goes out as fast as the limits allow and leaves ${OPEN_EMAIL_ROOM_RESERVE_SHARE * DOCS_HOSTING_PERCENT} percent of each hour to other mail`,
            ],
            [
              'The sandbox',
              `A new ${OPEN_EMAIL_NAME} account sends only to recipients it has verified, until ${OPEN_EMAIL_NAME} gives it production access. An email to anyone else is refused, and the answer says so. That holds for the mail your server sends for itself too, so ask for production access before you invite people or open sign-ups`,
            ],
            [
              'Opens and clicks',
              `${OPEN_EMAIL_NAME} counts neither. An email ends as delivered, bounced, complained or failed, and the tracking switches of a domain do nothing`,
            ],
            [
              'Mail that arrives',
              `A domain your server adds only sends through ${OPEN_EMAIL_NAME}: its mail keeps arriving where its MX record points, and no MX record is listed. A domain you already receive mail for at ${OPEN_EMAIL_NAME} keeps receiving there, and mail for an address with no mailbox of its own comes to your server, under Received. To receive that way for a domain your server added, turn receiving on for it at ${OPEN_EMAIL_NAME}, publish the MX record the domain page lists then, and check the domain`,
            ],
            ['Scheduled emails', 'Your server keeps them and hands each one over at its time'],
            [
              'Events your webhooks never get',
              `\`${DASHBOARD_WEBHOOK_EVENTS.EMAIL_OPENED}\`, \`${DASHBOARD_WEBHOOK_EVENTS.EMAIL_CLICKED}\` and \`${DASHBOARD_WEBHOOK_EVENTS.EMAIL_DELAYED}\`. The others arrive as they do with any way of sending`,
            ],
            [
              'Headers and files',
              `${OPEN_EMAIL_NAME} writes a few headers itself and takes them from no sender, such as \`Content-ID\` and \`Authentication-Results\`: an email that carries one is refused, and the answer names it. The type of a file goes without its parameters`,
            ],
            [
              'The sandbox and mailboxes',
              `In its sandbox an ${OPEN_EMAIL_NAME} account holds three mailboxes and makes three a day, so three domains fit until it has production access`,
            ],
            [
              'Suppressions',
              `The list is the do-not-send list of your ${OPEN_EMAIL_NAME} account, shared by every workspace of the server, with the addresses that complained. An address that bounced for good is found by searching for it and can be lifted here. A complaint is lifted by ${OPEN_EMAIL_NAME} alone`,
            ],
            [
              'A bounce that comes later',
              'A bounce or a complaint that arrives as mail names the address and not the email, so it is put on the newest email to that address',
            ],
            [
              'Files given by address',
              'Your server fetches them itself before it hands the email over',
            ],
            [
              'An address with a mailbox of its own',
              `An address that has its own mailbox, group or rule at ${OPEN_EMAIL_NAME} sends from there and not from your server: an email from it is refused here, and the answer says so`,
            ],
            [
              'A catch-all of your own',
              `A domain whose catch-all at ${OPEN_EMAIL_NAME} already leads somewhere else is left as it is and cannot send from here. Add a subdomain instead`,
            ],
            [
              'Statistics and DNS connections',
              `The statistics of ${APP_NAME} and the writing of DNS records for you are not offered`,
            ],
          ],
        ),
        docsNote(
          `${OPEN_EMAIL_NAME} tells your server what became of each email, and hands it the mail that arrives, at the address people open your dashboard at. So that address has to be a public \`https\` one, as the installers set it up. On a server without one an email is still sent, and it stays queued in your dashboard, since nothing reports what became of it.`,
        ),
      ],
    },
    {
      id: DOCS_HOSTING_SMTP_SECTION,
      title: 'SMTP',
      blocks: [
        docsText(
          'A program that speaks SMTP and nothing else can send through your server. Each message becomes one email of the <sending>email API</sending>, sent with the API key the program signs in with, so everything that holds for the API holds here too: the scopes of the key, a key limited to one domain, the limits of the plan, the sandbox for a test key and the logs. Our cloud does not offer SMTP yet.',
        ),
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
        docsText(
          'On a server the installer set up, the certificate Caddy got is already copied to where the engine reads it, and the settings file already points `SERVER_SMTP_CERT` and `SERVER_SMTP_KEY` at that copy. So one line turns SMTP on. Without Docker, add it to the settings file, open the port and restart the server. With Docker, add `SMTP_PORT=465` to the `.env` beside `compose.yaml`, open the port and run the `start` command. Wait until the copy is there: with the port set and no certificate, the server does not start. Running the server by hand, set the two certificate settings yourself.',
        ),
        docsCode(DOCS_BASH, DOCS_HOSTING_SMTP_ENV),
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
        docsList(
          'The `From` header is the sender, so its domain has to be verified, as with the API.',
          'The envelope decides who gets the email. An address of `To` or `Cc` that the program did not give with `RCPT TO` is left out, and one it gave that is in neither header is sent as a bcc.',
          'When nobody is left in `To`, the addresses of `Cc` take its place. When `Cc` is empty too, each recipient gets an email of their own, addressed to them alone, so nobody sees anybody else.',
          'The subject, the text, the HTML, `Reply-To` and the attachments are kept. An image that the HTML shows by its content id arrives as an attachment, because the API takes no content id: link images by address instead.',
          `Other headers go along when the API takes them, ${DASHBOARD_EMAIL_HEADERS_MAX} at most. The ones the platform writes itself and the \`Content-\` headers are left out, and so are the names in \`To\` and \`Cc\`.`,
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
        docsTable(
          'Replies',
          ['Reply', 'When'],
          [
            ['`250`', 'The email was accepted'],
            ['`535`', 'The password is not an API key of this server'],
            [
              '`554`',
              'The API refused the email, and the reply carries its sentence: `5.7.1` for what the key may not do, `5.6.0` for what the message holds',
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
        docsText(
          '`relay` runs the same relay alone, in front of an API on another machine, with no database and no dashboard. It sends each message to `SERVER_SMTP_API_URL` and needs one of the two ports.',
        ),
        docsCode(DOCS_BASH, DOCS_HOSTING_SMTP_RELAY),
      ],
    },
    {
      id: 'clients',
      title: 'The SDK and the command line',
      blocks: [
        docsText(
          `Both talk to our cloud unless you name your server. Give them the address people open your dashboard at, your \`SERVER_URL\`, and a key made in your server's dashboard: a key of our cloud does not work there. They add \`/v1\` themselves.`,
        ),
        docsCode(DOCS_TS, DOCS_HOSTING_SDK),
        docsText(
          `Or leave the code alone and set two variables, which the SDK and the command line both read. What you pass in the code wins over them.`,
        ),
        docsCode(DOCS_BASH, DOCS_HOSTING_CLIENTS_ENV),
        docsText('The command line also signs in to your server from the browser:'),
        docsCode(DOCS_BASH, DOCS_HOSTING_CLI_LOGIN),
        ...docsCliNotOut(),
      ],
    },
    {
      id: 'differences',
      title: 'What is different on your server',
      blocks: [
        docsList(
          'There are no plans to buy. Every workspace is on the `self_hosted` plan with the limits its server sets.',
          `The examples in these docs name our cloud. On your server the address is your own \`SERVER_URL\`: set \`${DOCS_URL_ENV}\` to it, or give the client \`baseUrl\`.`,
          'An account made at setup, or through an invitation link, signs in with a password. The hosted product has no passwords.',
          'With the engine, delivery is yours to earn: a new address has no reputation with the large mail providers, so start with small volumes.',
          `What these docs say of sending holds for ${APP_NAME}, which our cloud sends through. With another way of sending a few things differ, such as opens and clicks, mail that arrives and the suppression list: <selfHostingChoose>Choose how it sends</selfHostingChoose> lists them.`,
          'SMTP runs on your server only. Our cloud does not offer it yet.',
        ),
      ],
    },
  ],
}
