import {
  DOCS_BASH,
  DOCS_JSON,
  DOCS_KEY_ENV,
  DOCS_TEXT,
  DOCS_URL_ENV,
  DOCS_YAML,
  docsCode,
  docsList,
  docsNote,
  docsTable,
  docsText,
  docsView,
  docsWalkthrough,
} from '@/constants/docs'
import { DOCS_VIEWS } from '@/constants/docs-views'
import { DOCS_HEADS } from '@/constants/docs-heads'
import { DOCS_FACTS } from '@/constants/docs-facts.generated'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import { DOCS_RESOURCES } from '@/constants/docs-resources.generated'
import { DOCS_SCENE_MARKS, DOCS_SCENES } from '@/constants/docs-scenes'
import { DOCS_CLI_BIN, DOCS_CLI_RELEASE_FILE } from '@/constants/docs-snippets'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import type { DocsPage } from '@/types/interfaces/docs'
import { API_PATHS } from '@repo/api/constants/api-paths'
import { PRODUCT_MCP_REGISTRY_NAME, PRODUCT_NAME } from '@repo/api/constants/product-config'
import { siteNpmRelease } from '@/constants/site-changelog-npm'
import { SITE_CHANGELOG_TRACKS } from '@/constants/site-changelog-sets'
import { DOCS_SAMPLE_DOMAINS_REMOVE } from '@/constants/docs-samples/domains.generated'
import {
  DOCS_SAMPLE_EMAILS_GET,
  DOCS_SAMPLE_EMAILS_SEND,
} from '@/constants/docs-samples/emails.generated'
import { DOCS_SAMPLE_RUNS_GET } from '@/constants/docs-samples/runs.generated'
import type { DocsBlock } from '@/types/types/docs'

export const DOCS_CLI_CONFIG_PATH: string = `~/${DOCS_FACTS.cli.configFolder}/${DOCS_FACTS.cli.bin}/${DOCS_FACTS.cli.configName}`

export const DOCS_CLI_FIRST: string = [
  `${DOCS_CLI_BIN} login`,
  `${DOCS_CLI_BIN} whoami`,
  `${DOCS_CLI_BIN} domains list`,
  DOCS_SAMPLE_EMAILS_SEND.example.cli ?? '',
].join('\n')

export const DOCS_CLI_COMPLETION: string = [
  `source <(${DOCS_CLI_BIN} completion bash)`,
  `source <(${DOCS_CLI_BIN} completion zsh)`,
  `${DOCS_CLI_BIN} completion fish > ~/.config/fish/completions/${DOCS_CLI_BIN}.fish`,
].join('\n')

export const DOCS_CLI_PIPED_LOGIN: string = `printf '%s' "$${DOCS_KEY_ENV}" | ${DOCS_CLI_BIN} login --with-token`

export const DOCS_CLI_BROWSER_LOGIN: string = [
  `${DOCS_CLI_BIN} login`,
  `${DOCS_CLI_BIN} login --no-browser`,
  `${DOCS_CLI_BIN} login --with-token`,
].join('\n')

export const DOCS_CLI_OWN_SERVER: string = `${DOCS_CLI_BIN} login --api-url https://mail.example.com`

export const DOCS_CLI_PROFILES: string = [
  `${DOCS_CLI_BIN} login --profile staging`,
  `${DOCS_CLI_BIN} profile list`,
  `${DOCS_CLI_BIN} profile use default`,
  `${DOCS_CLI_BIN} domains list --profile staging`,
].join('\n')

export const DOCS_CLI_LOGOUT: string = [
  `${DOCS_CLI_BIN} logout`,
  `${DOCS_CLI_BIN} logout --profile staging`,
  `${DOCS_CLI_BIN} logout --all`,
].join('\n')

export const DOCS_CLI_INPUT: string = [
  `${DOCS_CLI_BIN} emails send --input @receipt.json --to ada@example.com`,
  `cat receipt.json | ${DOCS_CLI_BIN} emails send --input -`,
].join('\n')

export const DOCS_CLI_RAW: string = `${DOCS_CLI_BIN} api GET ${API_PATHS.DASHBOARD_DOMAINS} --input '{"limit":5}'`

export const DOCS_CLI_PAGES_EXAMPLE: string = `${DOCS_CLI_BIN} emails list --all --max 500 | jq '.data | length'`

export const DOCS_CLI_DRY_RUN: string = `${DOCS_CLI_BIN} emails send --to ada@example.com --subject Hi --text Hello --dry-run`

export const DOCS_CLI_CI: string = [
  `export ${DOCS_KEY_ENV}=...`,
  `${DOCS_CLI_BIN} emails send --input @release-mail.json --no-input`,
].join('\n')

const commandCount = (): number =>
  DOCS_RESOURCES.flatMap((resource) => resource.methods).filter((method) => method.command)
    .length

const plainHow = (how: string): string => (how.endsWith(':') ? how.slice(0, -1) : how)

const cursorSetup = (): string =>
  DOCS_FACTS.cli.clients.find((client) => client.id === 'cursor')?.config ?? ''

const cliInstall = (): DocsBlock[] => {
  const release = siteNpmRelease(SITE_CHANGELOG_TRACKS.CLI)
  return release
    ? [
        docsCode(DOCS_BASH, `npm install --global ${DOCS_FACTS.cli.package}`),
        docsText(
          `Or run it once without installing it: \`npx ${DOCS_FACTS.cli.package}@${release.version} --help\`. It runs on Node.js ${DOCS_FACTS.sdk.node} or newer.`,
        ),
      ]
    : [
        docsNote(
          `The command line is not on npm yet. It will install as \`${DOCS_FACTS.cli.package}\` and run on Node.js ${DOCS_FACTS.sdk.node} or newer, and <changelogCli>its changelog</changelogCli> says when it is out.`,
        ),
      ]
}

export const DOCS_PAGE_CLI: DocsPage = {
  ...DOCS_HEADS.CLI,
  sections: [
    {
      id: 'install',
      title: 'Get it',
      blocks: [
        ...cliInstall(),
      ],
    },
    {
      id: 'start',
      title: 'First commands',
      blocks: [
        docsCode(DOCS_BASH, DOCS_CLI_FIRST),
        docsText(
          '`login` opens the dashboard in your browser. Once you allow it there, a key is made for the command line and saved as a profile. <profiles>Sign in and profiles</profiles> covers the rest.',
        ),
      ],
    },
    {
      id: 'covers',
      title: 'What it covers',
      blocks: [
        docsText(
          `A command is a tool of the MCP server: the same ${commandCount()} methods, with the same names, scopes and limits, and the key decides what each may do. What stays out of MCP stays out here too: making and closing a workspace, changing the plan of one that pays, your own account (its name, picture, sign-in address and notices, and deleting it), the settings of a server of your own, the two-factor rule of a workspace, finishing a DNS connection, having a model write an email with \`drafts.write\` and the kept chats of the assistant. One command goes beyond the tools: \`ask\` puts a question to the assistant.`,
        ),
        docsList(
          'It keeps a profile for each workspace and server, and switches between them.',
          'It prints tables in a terminal and JSON to a pipe, and ends with an exit code a script can trust.',
          'It reads every page of a list with `--all`, and asks before it removes anything.',
          'It serves the tools to an agent, and completes commands in your shell.',
          'It asks the assistant, prints what a change it proposes would do, and runs it only after you say yes, or with `--yes`.',
        ),
      ],
    },
    {
      id: 'usage',
      title: 'Every command and flag',
      blocks: [docsCode(DOCS_TEXT, DOCS_FACTS.cli.usage)],
    },
    {
      id: 'agents',
      title: 'Agents',
      blocks: [
        docsText(
          `\`${DOCS_FACTS.cli.mcpServe}\` serves the same tools to an agent over standard input and output, with the key of your active profile, so the settings of the agent hold no key. \`${DOCS_CLI_BIN} mcp config <client>\` prints the setup of a client, and with \`--profile <name>\` the setup names that profile, so the agent keeps it whichever profile is active. The command line is listed in the MCP Registry as \`${PRODUCT_MCP_REGISTRY_NAME}\`, so a client that reads the Registry finds it by that name.`,
        ),
        docsTable(
          'The clients it knows',
          ['Client', 'Command', 'Where the setup goes'],
          DOCS_FACTS.cli.clients.map((client) => [
            client.name,
            `\`${DOCS_CLI_BIN} mcp config ${client.typed}\``,
            plainHow(client.how),
          ]),
        ),
        docsCode(DOCS_JSON, cursorSetup(), '~/.cursor/mcp.json'),
        docsNote(
          `The setup names the \`${DOCS_CLI_BIN}\` command when it is installed, and \`npx -y ${DOCS_FACTS.cli.package}\` when you ran it with npx or bunx. From anywhere else it names the program and the script by their full paths, which change when either is upgraded. Claude Desktop does not look in the folders your shell does, so once the command line is installed, its setup names Node.js and the command line by their full paths: print it again after you upgrade either.`,
        ),
      ],
    },
    {
      id: 'completion',
      title: 'Shell completion',
      blocks: [
        docsCode(DOCS_BASH, DOCS_CLI_COMPLETION),
        docsText(
          'Put the line for your shell in its startup file, or run the one for fish once. It completes the groups, the actions and the flags of each command.',
        ),
      ],
    },
  ],
}

export const DOCS_PAGE_CLI_PROFILES: DocsPage = {
  ...DOCS_HEADS.CLI_PROFILES,
  sections: [
    {
      id: 'login',
      title: 'Sign in',
      blocks: [
        docsText(
          `\`${DOCS_CLI_BIN} login\` opens the dashboard in your browser. You choose the workspace and whether the command line may do everything or only send, then allow it. A key is made for it, named after this computer, and saved as the profile \`${DOCS_FACTS.cli.defaultProfile}\`. The key is on the API keys page like any other, and revoking it signs the command line out. It is signed out too when you leave the workspace, when your role there can no longer make keys, or when you delete your account.`,
        ),
        docsCode(DOCS_BASH, DOCS_CLI_BROWSER_LOGIN),
        docsWalkthrough(
          'Allow the command line in the browser',
          FEATURE_TONES.AMBER,
          {
            id: 'access',
            title: 'Choose what it may do',
            text: 'The browser opens on a page that names the command line. Choose whether it may do everything or only send.',
            scene: DOCS_SCENES.AUTHORIZE_CLI,
            mark: DOCS_SCENE_MARKS.AUTHORIZE_ACCESS,
          },
          {
            id: 'allow',
            title: 'Allow it',
            text: 'Press Allow or Enter. A key is made for the command line, and you can close the tab and go back to the terminal.',
            scene: DOCS_SCENES.AUTHORIZE_CLI,
            mark: DOCS_SCENE_MARKS.AUTHORIZE_ALLOW,
          },
        ),
        docsList(
          '`--no-browser` prints the address instead of opening it. Open it in a browser on the same computer, because the answer comes back to it.',
          '`--with-token` takes a key you made yourself: it asks for it without showing it, or reads it from standard input.',
        ),
        docsNote(
          'If your profile page asks programs for your two-factor code, the browser asks for it before you allow the command line, and the key lasts one hour. After that a command says so, and `login` signs it in again.',
        ),
        docsText('On a machine without a browser, pipe the key in:'),
        docsCode(DOCS_BASH, DOCS_CLI_PIPED_LOGIN),
      ],
    },
    {
      id: 'server',
      title: 'A server of your own',
      blocks: [
        docsText(
          `Give the address of its API with \`--api-url\`. The profile keeps it, so every command with that profile goes there. The address starts with \`https://\`, or with \`http://\` on this computer only.`,
        ),
        docsCode(DOCS_BASH, DOCS_CLI_OWN_SERVER),
      ],
    },
    {
      id: 'profiles',
      title: 'Profiles',
      blocks: [
        docsText(
          'A profile is a key, the address of its API and the name of its workspace. `--profile` names the one `login` saves, and the one saved last is the one commands use.',
        ),
        docsCode(DOCS_BASH, DOCS_CLI_PROFILES),
        docsList(
          '`profile list` shows them all and marks the active one.',
          '`profile use` makes another one active.',
          '`--profile` on any command uses that profile for that command only.',
        ),
      ],
    },
    {
      id: 'order',
      title: 'Which key a command uses',
      blocks: [
        docsList(
          'The profile `--profile` names, when the command has it.',
          `\`${DOCS_KEY_ENV}\`, with \`${DOCS_URL_ENV}\` when it is set.`,
          'The active profile.',
        ),
        docsText(
          'So a CI job sets the two variables and never depends on what a machine has saved.',
        ),
      ],
    },
    {
      id: 'file',
      title: 'Where it is kept',
      blocks: [
        docsText(
          `Profiles are saved in \`${DOCS_CLI_CONFIG_PATH}\`, or under \`$${DOCS_FACTS.cli.configHomeEnv}\` when that is set. The file is replaced whole on each change, and only you can read it.`,
        ),
      ],
    },
    {
      id: 'check',
      title: 'Check it',
      blocks: [
        docsCode(DOCS_BASH, `${DOCS_CLI_BIN} whoami`),
        docsText(
          'It prints the profile, where the key came from, the address of the API and the workspace the key belongs to.',
        ),
      ],
    },
    {
      id: 'logout',
      title: 'Sign out',
      blocks: [
        docsCode(DOCS_BASH, DOCS_CLI_LOGOUT),
        docsNote(
          'Signing out forgets the key on this machine. The key itself keeps working until you revoke it on the API keys page. When the active profile is removed and others remain, the first of them becomes active, and the command says which.',
        ),
      ],
    },
  ],
}

export const DOCS_PAGE_CLI_COMMANDS: DocsPage = {
  ...DOCS_HEADS.CLI_COMMANDS,
  sections: [
    {
      id: 'shape',
      title: 'A command',
      blocks: [
        docsText(
          `A command is \`${DOCS_CLI_BIN} <group> <action>\`, then the ids its path needs, in order, then the input as flags. A flag is the name of the field with dashes: \`scheduledAt\` is \`--scheduled-at\`.`,
        ),
        docsCode(DOCS_BASH, DOCS_INDEX.snippets.cliCommands),
      ],
    },
    {
      id: 'ids',
      title: 'Ids',
      blocks: [
        docsText('Ids come first, in the order of the path. A run is named by its automation, then by itself:'),
        docsCode(DOCS_BASH, DOCS_SAMPLE_RUNS_GET.example.cli ?? ''),
        docsText('A flag can give an id as well, and the words then fill the ids no flag gave.'),
      ],
    },
    {
      id: 'flags',
      title: 'Flags',
      blocks: [
        docsTable(
          'How a flag takes its value',
          ['Field', 'Flag'],
          [
            ['Text or a number', '`--subject "Your receipt"`, `--limit 20`'],
            ['A switch', '`--click-tracking` for yes, `--click-tracking=false` for no'],
            ['A list', '`--to a@example.com,b@example.com`, or the flag once for each value. A comma inside quotes or angle brackets stays in its value'],
            ['An object', '`--tags \'{"category":"receipt"}\'`, as JSON'],
          ],
        ),
        docsList(
          'A switch never takes the next word, so `--click-tracking false` is an error and not a no.',
          '`--` ends the flags: every word after it is an id, even one that starts with a dash.',
        ),
      ],
    },
    {
      id: 'input',
      title: 'The whole input at once',
      blocks: [
        docsText(
          '`--input` takes the whole input as one JSON object: as text, as `@file`, or as `-` to read it from standard input. A flag beside it wins over the same field in it.',
        ),
        docsCode(DOCS_BASH, DOCS_CLI_INPUT),
      ],
    },
    {
      id: 'help',
      title: 'Help',
      blocks: [
        docsList(
          `\`${DOCS_CLI_BIN} <group>\` lists the actions of a group.`,
          '`--help` after a command lists its flags, marks the ones it needs, says what each is for, and names the request it sends and its page in these docs.',
          '`--help --json` prints the same as JSON, with `request` and `docs`, for a program or an agent that builds commands.',
          `\`${DOCS_CLI_BIN} commands\` lists every command.`,
        ),
      ],
    },
    {
      id: 'api',
      title: 'A request of your own',
      blocks: [
        docsText(
          '`api` sends any request to the API with your key, for a path the commands do not cover. Its input goes in the query of a `GET` or a `DELETE`, merged with any query in the path, and in the body of the others. A `DELETE` asks first, as a removal does.',
        ),
        docsCode(DOCS_BASH, DOCS_CLI_RAW),
      ],
    },
    {
      id: 'every',
      title: 'Every command',
      blocks: [docsView(DOCS_VIEWS.COMMANDS)],
    },
  ],
}

export const DOCS_PAGE_CLI_SCRIPTING: DocsPage = {
  ...DOCS_HEADS.CLI_SCRIPTING,
  sections: [
    {
      id: 'output',
      title: 'What it prints',
      blocks: [
        docsText(
          'In a terminal, a list is a table and one item is a list of its fields. Anywhere else, such as a pipe, a file or a CI job, a command prints the answer of the API as JSON, as it came. `--json` asks for JSON in a terminal too.',
        ),
        docsCode(DOCS_BASH, `${DOCS_SAMPLE_EMAILS_GET.example.cli ?? ''} | jq -r .status`),
        docsText(
          'Notes meant for a person, such as one that says there are more pages, go to the error stream, so they never mix with the JSON.',
        ),
      ],
    },
    {
      id: 'pages',
      title: 'Every page of a list',
      blocks: [
        docsText(
          'A list answers one page at a time. `--all` reads every page and prints them as one list, and `--max` stops after that many items, with or without `--all`. A read the API answers with 429, 502, 503 or 504 is tried up to three times in all, after the wait it asks for.',
        ),
        docsCode(DOCS_BASH, DOCS_CLI_PAGES_EXAMPLE),
      ],
    },
    {
      id: 'dry-run',
      title: 'See the request first',
      blocks: [
        docsText(
          '`--dry-run` prints the request a command would send, its verb, address and body, and sends nothing. It works before you sign in. Only the commands of the API and `api` take it: `login`, `whoami`, `mcp serve` and the other built-in commands refuse it.',
        ),
        docsCode(DOCS_BASH, DOCS_CLI_DRY_RUN),
      ],
    },
    {
      id: 'removing',
      title: 'Removing things',
      blocks: [
        docsText(
          'A command that deletes something asks first when it runs in a terminal: every command the reference marks as removing, and `api` with `DELETE`. Anywhere else it refuses unless it has `--yes`, and `--no-input` makes it refuse instead of asking, even in a terminal. Ctrl+C at the question stops it with code 130.',
        ),
        docsCode(DOCS_BASH, DOCS_SAMPLE_DOMAINS_REMOVE.example.cli ?? ''),
      ],
    },
    {
      id: 'errors',
      title: 'Errors',
      blocks: [
        docsText(
          'An error goes to the error stream: its message, then, when the API answered, its code, the HTTP status and the request id. With `--json` it is one JSON object, `{ "error": { ... } }`, with the same four fields. The code is the API\'s own when the API answered, `network_error` or `timeout` when it could not be reached (exit 6), and the one in this table when the command stopped by itself.',
        ),
        docsTable(
          'What each exit code means',
          ['Exit', 'Code', 'Meaning'],
          DOCS_FACTS.cli.exits.map((exit) => [
            `\`${exit.code}\``,
            exit.error === null ? '' : `\`${exit.error}\``,
            exit.meaning,
          ]),
        ),
      ],
    },
    {
      id: 'versions',
      title: 'Versions',
      blocks: [
        docsText(
          'The command line follows semantic versioning. A minor version adds commands and flags. A major version is the only one that removes or changes one, changes an exit code or raises the lowest version of Node.js.',
        ),
        docsText(
          `An installed command line still reaches what the API adds after it: \`${DOCS_CLI_BIN} api\` sends any request, and \`${DOCS_CLI_BIN} mcp serve\` passes on the tools the server lists. \`${DOCS_CLI_BIN} --version\` prints yours, and <changelogCli>the CLI changelog</changelogCli> lists every version.`,
        ),
      ],
    },
    {
      id: 'ci',
      title: 'In a CI job',
      blocks: [
        docsCode(DOCS_BASH, DOCS_CLI_CI),
        docsText(
          `Keep the key in a secret of the job, never in the command itself. \`--no-input\` makes sure nothing waits for an answer, and the exit code tells the job whether ${PRODUCT_NAME} took the request.`,
        ),
        docsText(
          'This is the same in GitHub Actions: it tells your team about each release. Nothing has to be installed first, since the machines of GitHub have Node.js. The name of the release is in the idempotency key, so a job that runs twice within a day sends one email.',
        ),
        docsCode(DOCS_YAML, DOCS_INDEX.snippets.cliRelease, DOCS_CLI_RELEASE_FILE),
      ],
    },
  ],
}
