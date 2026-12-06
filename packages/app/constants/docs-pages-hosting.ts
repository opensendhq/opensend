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
} from '@/constants/docs'
import { SITE_SERVER_MEASURE, SITE_SERVER_SIZES, siteGigabytesPerMillion } from '@/constants/site-server-size'
import { docsCliNotOut } from '@/constants/docs-pages-cli'
import type { DocsPage } from '@/types/interfaces/docs'
import { APP_NAME, APP_SLUG } from '@repo/api/constants/app-config'
import {
  PRODUCT_CLASS,
  PRODUCT_KEY_PREFIX,
  PRODUCT_NAME,
  PRODUCT_PACKAGE,
  PRODUCT_SERVER_COMMAND,
  PRODUCT_SERVER_PACKAGE,
  PRODUCT_SLUG,
} from '@repo/api/constants/product-config'

export const DOCS_HOSTING_COMMAND: string = PRODUCT_SERVER_COMMAND

export const DOCS_HOSTING_PACKAGE: string = PRODUCT_SERVER_PACKAGE

export const DOCS_HOSTING_ENGINE: string = `@${APP_SLUG}/engine`

export const DOCS_HOSTING_PLATFORM_KEY: string = `${APP_SLUG.toUpperCase()}_API_KEY`

export const DOCS_HOSTING_INSTALL: string =
  'sudo bash install.sh https://mail.example.com you@example.com'

export const DOCS_HOSTING_FIRST_BOOT: string = `hcloud server create --name mail --type <type> --image <image> --ssh-key <key> --user-data-from-file cloud-init.sh
doctl compute droplet create mail --image <image> --size <size> --ssh-keys <key> --user-data-file cloud-init.sh`

export const DOCS_HOSTING_OWNER: string = `ssh -t root@<server> ${DOCS_HOSTING_COMMAND} owner you@example.com`

export const DOCS_HOSTING_CONTAINERS: string = `cd apps/server/deploy
echo SERVER_NAME=mail.example.com > .env
docker compose up -d --build
docker compose exec ${PRODUCT_SLUG} ${DOCS_HOSTING_COMMAND} owner you@example.com`

export const DOCS_HOSTING_BY_HAND: string = `bun add ${DOCS_HOSTING_PACKAGE} ${DOCS_HOSTING_ENGINE}

export SERVER_URL=https://mail.example.com
export AUTH_SECRET="$(openssl rand -hex 32)"

bunx -p ${DOCS_HOSTING_PACKAGE} ${DOCS_HOSTING_COMMAND} owner you@example.com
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

export const DOCS_PAGE_HOSTING: DocsPage = {
  slug: 'self-hosting',
  title: 'Self-hosting',
  lede: `Run ${PRODUCT_NAME} on a server of your own: the dashboard, this API and the database in one program, with a sending engine underneath or ${APP_NAME} behind it.`,
  sections: [
    {
      id: 'what',
      title: 'What you run',
      blocks: [
        docsNote(
          'Not released yet. The server and the engine are not published as packages, and the installer has only run on test servers of our own, with Ubuntu 24.04 and Debian 12. Read this page as a preview of what is built.',
        ),
        docsText(
          `One program, \`${DOCS_HOSTING_COMMAND}\`, serves the dashboard, this API and these docs from one address. It keeps everything in one folder: a SQLite database, the files of your emails and what the engine stores. It also runs the schedule that sends broadcasts and moves automations along, once a minute.`,
        ),
        docsTable(
          'The two ways to send from your own server',
          ['Way', 'What sends', 'What it costs'],
          [
            [
              'Your own engine',
              `The engine in \`${DOCS_HOSTING_ENGINE}\` starts inside the server. It signs with DKIM, delivers from your address and receives on port 25`,
              'Nothing beyond the server',
            ],
            [
              `With ${APP_NAME}`,
              `${APP_NAME} sends with a key of your account there, and your server keeps the data`,
              `What ${APP_NAME} charges for the mail you send`,
            ],
          ],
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
          'A server with Debian or Ubuntu and root access. The installer is written for those two.',
          'A name that points at it with an A record, such as `mail.example.com`. People open the dashboard there, and programs call the API there.',
          'Ports 80 and 443 open, for the certificate and for `https`.',
          'For your own engine: port 25 open in both directions, and a PTR record that names the server for its address. Many hosting companies keep port 25 closed on a new account until you ask them.',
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
          `Nothing is deleted by itself, so the disk grows with what you send: about ${siteGigabytesPerMillion(SITE_SERVER_MEASURE.emailBytes)} GB for every million emails, which counts each email, its events and the request that sent it, and ${siteGigabytesPerMillion(SITE_SERVER_MEASURE.contactBytes)} GB for every million contacts, plus the attachments and the images you keep. All of it is in the one folder, so watch its size and back it up.`,
        ),
        docsNote(
          'The sending engine is not in these numbers. It needs port 25 and memory of its own, and this page will say how much once it is released.',
        ),
      ],
    },
    {
      id: 'install',
      title: 'Install it',
      blocks: [
        docsText(
          'The installer takes the address people will open and the email of the first account.',
        ),
        docsCode(DOCS_BASH, DOCS_HOSTING_INSTALL),
        docsSteps(
          'It installs Caddy, which serves `https` and renews the certificate, and Bun, which runs the server.',
          `It makes a user named \`${PRODUCT_SLUG}\` for the server to run as, and its folders.`,
          'It installs the server and the engine.',
          'It writes the settings with a new secret, a service that starts with the machine, and the proxy entry.',
          'It asks for the password of the first account, then starts everything.',
        ),
        docsText(
          'Open the address and sign in with that email and password. On any other machine with Bun, the same can be done by hand: two settings are required, and the server then listens on `127.0.0.1:3000` behind a proxy of your choice.',
        ),
        docsCode(DOCS_BASH, DOCS_HOSTING_BY_HAND),
      ],
    },
    {
      id: 'cloud',
      title: 'On a cloud server',
      blocks: [
        docsText(
          'A host that takes user data, such as Hetzner or DigitalOcean, can run the installer by itself when the server starts for the first time. `cloud-init.sh` is the same installer with your address on its third line, so it takes no arguments.',
        ),
        docsSteps(
          'Change the address on line 3 of `cloud-init.sh`.',
          'Create the server with that file as its user data, in the form of the host or with its tool.',
          'Point the name at the server. The certificate arrives by itself once the name resolves.',
          'Make the first account from a terminal. A first boot cannot ask for a password, so this one step is yours.',
        ),
        docsCode(DOCS_BASH, DOCS_HOSTING_FIRST_BOOT),
        docsCode(DOCS_BASH, DOCS_HOSTING_OWNER),
        docsText(
          'What happened at the first boot is in `/var/log/cloud-init-output.log` on the server. The server needs an IPv4 address, because the runtime is downloaded from a host that has no IPv6.',
        ),
      ],
    },
    {
      id: 'containers',
      title: 'With Docker',
      blocks: [
        docsText(
          'The source holds an image and a group of three containers: the server, Caddy for `https`, and one that hands the certificate to the mail port. The group needs one value, the name people open.',
        ),
        docsCode(DOCS_BASH, DOCS_HOSTING_CONTAINERS),
        docsSteps(
          'The third line builds the image from the source, which takes a few minutes the first time, and starts the containers.',
          'The server makes its secret at the first start and keeps it with the data, in a volume.',
          'The last line makes the first account. It asks for a password twice.',
        ),
        docsText(
          `The image holds the server alone, so it sends through ${APP_NAME} once you set \`${DOCS_HOSTING_PLATFORM_KEY}\`. The engine joins the image when it is released. To upgrade, fetch the newer source and run the third line again: the data stays in its volume.`,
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
              'Installs the newest server and engine, writes the service files of that version, then restarts',
            ],
            ['`owner`', 'Says who owns the server'],
            [
              '`owner <email>`',
              'Makes the account that owns the server. For an account that exists, it hands the server to that account',
            ],
            [
              '`password <email>`',
              'Gives an account a new password and signs it out everywhere',
            ],
          ],
        ),
        docsText(
          `Everything the server stores is under \`SERVER_DATA_DIR\`, which the installer sets to the \`${PRODUCT_SLUG}\` folder in \`/var/lib\`. Stop the service and copy that folder to back it up. The migrations of a new version run by themselves when it starts.`,
        ),
      ],
    },
    {
      id: 'settings',
      title: 'Settings',
      blocks: [
        docsText(
          `The settings are environment variables. The installer keeps them in \`server.env\`, in the \`${PRODUCT_SLUG}\` folder of \`/etc\`, where only root reads them. Restart after a change.`,
        ),
        docsTable(
          'Settings',
          ['Name', 'Default', 'What it is'],
          [
            ['`SERVER_URL`', 'Required', 'The address people open'],
            ['`AUTH_SECRET`', 'Required', 'At least 32 characters, made once and never changed. It signs every session'],
            ['`SERVER_HOST`, `SERVER_PORT`', '`127.0.0.1`, `3000`', 'Where it listens, behind the proxy'],
            ['`SERVER_DATA_DIR`', '`data`', 'The folder for the database, the files and the engine'],
            ['`SERVER_ENGINE`', '`on`', '`off` never starts the engine'],
            [
              `\`${DOCS_HOSTING_PLATFORM_KEY}\``,
              'None',
              `A key of your ${APP_NAME} account. With it the server sends through ${APP_NAME} and the engine stays off`,
            ],
            [
              '`MAIL_FROM`',
              'None',
              'The sender of the server\'s own mail: sign-in codes and invitations',
            ],
            [
              '`SUPPORT_EMAIL`',
              'None',
              'Where an answer to the server\'s own mail goes, and where the contact form of the site sends a message',
            ],
            [
              '`TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`',
              'None',
              'The two keys of a Cloudflare Turnstile widget made for your address. With both set, asking for a sign-in code needs a passed check',
            ],
            ['`SERVER_SIGN_UPS`', '`closed`', 'What a new server starts with: `open` or `closed`'],
            [
              '`SERVER_PLAN_LIMITS`',
              'None',
              'The limits a new server starts with, as `name=number` pairs such as `members=10, domains=5`',
            ],
          ],
        ),
        docsText(
          'The last two only give a new server its first values. Once the owner changes them in the dashboard, the dashboard holds them, and the server says in its log at every start that the file no longer applies.',
        ),
      ],
    },
    {
      id: 'people',
      title: 'Who gets in',
      blocks: [
        docsText(
          'The account made at install owns the server. It signs in with its email and password, because a new server cannot email a code yet.',
        ),
        docsList(
          'Sign-ups are closed, so people come in by invitation. Invite someone under Settings, Team.',
          'While the server sends no mail, copy the link beside the invitation and send it yourself. The person opens it, chooses a password and joins. A link works once and for seven days, sending the invitation again replaces it, and only the owner of the server is shown it.',
          'To let anybody make an account, switch on Open sign-ups under Settings, Server. A new person signs in with an emailed code, so the server has to send mail first.',
          `Everyone changes their own password on their profile page. For a forgotten one, run \`${DOCS_HOSTING_COMMAND} password <email>\` on the server.`,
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
            ['`transactional`', 'Emails sent in a month through the API and automations', 'Sending is refused'],
            ['`marketing`', 'Emails sent in a month as broadcasts', 'Broadcasts wait for the next month'],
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
          'Give the address of the server a PTR record that names it, and check that port 25 is open both ways.',
          'Send a first email from the dashboard or the API, and watch it arrive.',
          'Set `MAIL_FROM` to an address on that domain and restart. From then on the server emails sign-in codes and invitations by itself.',
        ),
        docsCode(DOCS_BASH, DOCS_HOSTING_MAIL_FROM),
        docsText(
          `To send through ${APP_NAME} instead, set \`${DOCS_HOSTING_PLATFORM_KEY}\` and add the domain the same way. The records are then the ones ${APP_NAME} asks for.`,
        ),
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
          'An account made at install, or through an invitation link, signs in with a password. The hosted product has no passwords.',
          'Delivery is yours to earn: a new address has no reputation with the large mail providers, so start with small volumes.',
        ),
      ],
    },
  ],
}
