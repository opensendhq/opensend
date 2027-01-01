import { DOCS_CONNECTIONS_SLUG } from '@/constants/docs-connections'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { siteServices } from '@/constants/site-services'
import type { DocsHeads } from '@/types/interfaces/docs'

export const DOCS_HEADS: DocsHeads = {
  START: {
    slug: '',
    title: 'Getting started',
    lede: 'Send your first email with a key, a domain and one request.',
    meta: {
      description: `Send your first email with ${PRODUCT_NAME}: make an API key, verify a domain and send one request, over REST, with an SDK or from the command line.`,
    },
  },
  QUICKSTARTS: {
    slug: 'quickstarts',
    title: 'Quickstarts',
    lede: 'Pick the language, the framework or the platform you build with. Each page goes from an empty project to a sent email and a checked webhook, and every file on it was run before it was printed.',
    meta: {
      title: 'Quickstarts by language and framework',
      description:
        'Send your first email with the language or framework you build with: Node.js, Next.js, Python, Django, Ruby on Rails, Go, PHP, Laravel and more.',
    },
  },
  AUTHENTICATION: {
    slug: 'authentication',
    title: 'Authentication',
    lede: 'Every request carries an API key. The key decides what the request may do.',
    meta: {
      title: 'API authentication',
      description:
        'Every request carries an API key in the Authorization header. How full and sending access, scopes, roles and two-factor authentication work.',
    },
  },
  SANDBOX: {
    slug: 'sandbox',
    title: 'Sandbox',
    lede: 'The sandbox lets you try the API without sending real email. A test key simulates everything it sends, and a test address ends the way its name says.',
    meta: { title: 'Email sandbox' },
  },
  SENDING: {
    slug: 'sending',
    title: 'Sending email',
    lede: 'One request sends an email. The same request takes attachments, a template, a time to send at and a key that makes a retry safe.',
  },
  RECEIVING: {
    slug: 'receiving',
    title: 'Receiving email',
    lede: 'Mail sent to an address on one of your domains is kept, and your code can be told the moment it arrives.',
  },
  INBOXES: {
    slug: 'inboxes',
    title: 'Inboxes',
    lede: 'An inbox turns an address on your domain into threads that your team and your code answer together.',
    meta: {
      title: 'Shared inboxes for teams and agents',
      description:
        'Turn an address on your domain into a shared inbox: threads, drafts, labels, notes and an agent that sorts and drafts, in the dashboard and over the API.',
    },
  },
  DOMAINS: {
    slug: 'domains',
    title: 'Domains',
    lede: 'A domain is where your mail comes from. It can send once its DNS records are published and checked.',
    meta: {
      title: 'Sending domains',
      description:
        'A domain is where your mail comes from. Add one, publish its SPF, DKIM and DMARC records and have them checked before the first email goes out.',
    },
  },
  DNS: {
    slug: 'dns',
    title: 'DNS records for email',
    lede: 'Find out who runs your DNS, open the guide of that provider, and publish SPF, DKIM, DMARC and MX without the usual mistakes.',
    meta: {
      title: 'DNS records for email: SPF, DKIM, DMARC, MX',
      description:
        'Add SPF, DKIM, DMARC and MX records at GoDaddy, Namecheap, Cloudflare and other DNS providers: what to type as the name, and why one is not found.',
    },
  },
  TEMPLATES: {
    slug: 'templates',
    title: 'Templates',
    lede: 'A template is an email you keep and reuse. It has variables, and it is sent in the version you published.',
    meta: { title: 'Email templates' },
  },
  BROADCASTS: {
    slug: 'broadcasts',
    title: 'Broadcasts and audiences',
    lede: 'A broadcast is one email for a whole audience. Each person gets their own copy, with their name, what you know about them and their own unsubscribe link.',
  },
  AUTOMATIONS: {
    slug: 'automations',
    title: 'Automations',
    lede: 'An automation walks each person through a flow of emails, waits and conditions. Something starts it, such as an event from your app, and from there it runs by itself.',
    meta: {
      title: 'Email automations',
      description:
        'Automations walk each person through a flow of emails, waits and conditions. Start one with an event from your app, publish it and follow each run.',
    },
  },
  SUPPRESSIONS: {
    slug: 'suppressions',
    title: 'Suppressions',
    lede: 'The suppression list holds the addresses nothing is sent to. It protects the people on it, and your reputation as a sender.',
  },
  WEBHOOKS: {
    slug: 'webhooks',
    title: 'Webhooks',
    lede: 'A webhook is an address of yours that gets a signed request when something happens to an email, a contact, a topic, a domain, the suppression list or a run.',
    meta: { title: 'Email webhooks' },
  },
  CONNECTIONS: {
    slug: DOCS_CONNECTIONS_SLUG,
    title: 'Connect other tools',
    lede: 'Use the API from n8n, Make or Zapier, send the sign-in emails of your database, and fill a data warehouse.',
  },
  MIGRATE: {
    slug: 'migrate',
    label: 'Migrate',
    title: 'Move from another service',
    lede: 'What to bring, in which order, and how to switch without losing an email or writing to somebody who said no. Resend, SendGrid, Mailgun, Postmark, Mailchimp and Customer.io each have a guide of their own.',
    meta: {
      description:
        'Move to a new email service step by step: the domain, the suppression list, people, templates, webhooks and the switch, with a script for any CSV file.',
    },
  },
  RESEND: {
    slug: 'resend',
    label: 'Resend',
    mark: 'resend',
    title: 'Coming from Resend',
    lede: 'Keep the code and the keys you have. Point the Resend SDK at this API, bring the account over with one request, and move each domain when you are ready.',
  },
  HOSTING: {
    slug: 'self-hosting',
    title: 'Self-hosting',
    lede: `Run ${PRODUCT_NAME} on a server of your own: the dashboard, this API and the database in one program. It sends with its built-in engine, or through ${siteServices()}.`,
    meta: {
      description: `Run ${PRODUCT_NAME} on a server of your own: the dashboard, the API and the database in one program. It sends with its built-in engine or a service you choose.`,
    },
  },
  SDK: {
    slug: 'sdk',
    title: 'SDK',
    lede: 'The API as a client in TypeScript, Python, Ruby, Go, PHP, Java, .NET and Rust: one call for every method a key may call, with the same input.',
    meta: { title: 'SDKs for TypeScript, Python, Go and more' },
  },
  CLI: {
    slug: 'cli',
    title: 'Command line',
    lede: 'Every tool of the API as a command, for a terminal, a script or an agent.',
    meta: {
      title: 'Command line (CLI)',
      description:
        'Every tool of the API as a command, for a terminal, a script or an agent. Install it from npm, sign in from the browser and send an email.',
    },
  },
  CLI_PROFILES: {
    slug: 'profiles',
    title: 'Sign in and profiles',
    lede: 'Save a key once, keep one for each workspace, and switch between them.',
    meta: {
      title: 'CLI sign-in and profiles',
      description:
        'Save an API key once, keep one for each workspace and switch between them. Sign in from the browser, or set two variables in a CI job.',
    },
  },
  CLI_COMMANDS: {
    slug: 'commands',
    title: 'Commands and input',
    lede: 'How a method becomes a command, and how to give it its input.',
    meta: {
      title: 'CLI commands and input',
      description:
        'How a method of the API becomes a command: its ids, its flags, the whole input as JSON, help for people and programs, and requests of your own.',
    },
  },
  CLI_SCRIPTING: {
    slug: 'scripting',
    title: 'Output and scripts',
    lede: 'Tables for people, JSON for programs, and exit codes a script can trust.',
    meta: {
      title: 'CLI output and scripts',
      description:
        'Tables for people, JSON for programs, and exit codes a script can trust. Read every page of a list, dry run a request and use it in a CI job.',
    },
  },
  MCP: {
    slug: 'mcp',
    title: 'MCP',
    lede: 'An agent can use the API as tools, one for each method apart from the few named below, and the key decides what the agent may do.',
    meta: { title: 'MCP server' },
  },
  API: {
    slug: 'api',
    title: 'API reference',
    lede: 'Every method of the API, with its parameters, its answer and an example that was run before it was printed.',
  },
  ERRORS: {
    slug: 'errors',
    title: 'Errors',
    lede: 'A request that fails says so with an HTTP status and a code your program can branch on.',
    meta: {
      title: 'API errors',
      description:
        'A request that fails answers with an HTTP status and a code your program can branch on. Every error code, and which requests to try again.',
    },
  },
  LIMITS: {
    slug: 'limits',
    title: 'Limits',
    lede: 'How large a request can be, what a plan allows, and how long things are kept.',
    meta: {
      title: 'API limits',
      description:
        'How large a request can be, how many requests a workspace may make, what each plan allows, and how long emails, logs and deliveries are kept.',
    },
  },
}
