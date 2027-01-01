import { BLOG_AUTHOR_IDS } from '@/constants/blog-author-ids'
import { BLOG_COVER_SCENES } from '@/constants/blog-cover-scenes'
import { BLOG_COVER_STICKER_MCP } from '@/constants/blog-cover-stickers'
import { BLOG_LINKS } from '@/constants/blog-links'
import { BLOG_SLUGS } from '@/constants/blog-slugs'
import { BLOG_TAG_IDS } from '@/constants/blog-tag-ids'
import { BLOG_TOPIC_IDS } from '@/constants/blog-topic-ids'
import { DOCS_JSON, docsCode, docsList, docsNote, docsText } from '@/constants/docs'
import { DOCS_CLI_BIN, DOCS_MCP_CONFIG, DOCS_MCP_URL } from '@/constants/docs-snippets'
import type { BlogPost } from '@/types/interfaces/blog'
import { ChatCircleDots, Code, Plugs, Robot, TerminalWindow } from '@phosphor-icons/react'
import { DASHBOARD_MCP_VERSIONS } from '@repo/api/constants/dashboard'
import { PRODUCT_MCP_REGISTRY_NAME, PRODUCT_NAME } from '@repo/api/constants/product-config'
import { FEATURE_TONES } from '@repo/ui/constants/tones'

export const BLOG_POST_AGENTS: BlogPost = {
  slug: BLOG_SLUGS.AGENTS,
  title: () => 'An email API for AI agents: MCP tools and scoped keys',
  searchTitle: () => 'Email API for AI agents: MCP tools, scoped keys',
  description: () =>
    'What an agent needs from an email API: nearly every method as a tool, a key that limits it, a way to check a call before it runs, and a log of what it did.',
  published: '2026-12-05',
  updated: '2026-12-28',
  author: BLOG_AUTHOR_IDS.BENJAMIN,
  topics: [BLOG_TOPIC_IDS.GUIDES],
  tags: [
    BLOG_TAG_IDS.AI_AGENTS,
    BLOG_TAG_IDS.SECURITY,
    BLOG_TAG_IDS.EMAIL_API,
    BLOG_TAG_IDS.TESTING,
  ],
  cover: {
    tone: FEATURE_TONES.VIOLET,
    scene: BLOG_COVER_SCENES.HUB,
    icons: [Plugs, Robot, TerminalWindow, ChatCircleDots, Code],
    words: [],
    stickers: [BLOG_COVER_STICKER_MCP],
  },
  links: BLOG_LINKS,
  tldr: () => [
    `${PRODUCT_NAME} has an MCP server built in, at \`${DOCS_MCP_URL}\`. Nearly every method of the API is one tool.`,
    'The key is the credential and the limit: an agent is offered the tools its key may use, and no others.',
    'A call can be sent as a check first. The key and the input are tested, and nothing runs.',
    'Every tool call is in the logs, with the name of the tool and its error.',
    'The assistant in the console uses the same tools, and a change waits for you to confirm it.',
  ],
  sections: () => [
    {
      id: 'why',
      title: 'Why an agent needs more than a REST API',
      blocks: [
        docsText(
          'An agent can set up email for a person: add the domain, write the template, send the test, read why it bounced. It can call a REST API, and it will guess at it the way a person would without the docs.',
        ),
        docsText(
          'What it needs is what the Model Context Protocol gives it: a list of the tools it may use, the input each one takes, and whether a tool only reads or changes something. And you need three things from the API in return: a limit on what the agent may do, a way to try before it acts, and a record afterwards.',
        ),
      ],
    },
    {
      id: 'connect',
      title: 'Connecting a client',
      blocks: [
        docsText(
          `The MCP server is at \`${DOCS_MCP_URL}\`. It speaks MCP over HTTP and takes the key in the \`Authorization\` header, like every other request. A client that supports MCP sign-in can also get its key by signing in from your browser. Most clients need the address and that header, and nothing else:`,
        ),
        docsCode(DOCS_JSON, DOCS_MCP_CONFIG),
        docsText(
          `The command line serves the same tools over standard input and output with \`${DOCS_CLI_BIN} mcp serve\`, using the key of its active profile, so the settings of the agent hold no key. The MCP Registry lists the server as \`${PRODUCT_MCP_REGISTRY_NAME}\`.`,
        ),
        docsText(
          '<agents>The agents page</agents> has the exact entry for each client, from Claude Code and Grok Build to the ones that run in their own cloud.',
        ),
      ],
    },
    {
      id: 'tools',
      title: 'One tool for nearly every method',
      blocks: [
        docsText(
          'A tool is named after its method: `emails.send` is `emails_send`, and `apiKeys.create` is `api_keys_create`. Its input is the input of the method. Nobody wrote the tools by hand, so they cannot fall behind the API: a method is declared once, and that one declaration is its REST endpoint and, for nearly every method, its SDK method and its tool.',
        ),
        docsList(
          'Each tool says whether it only reads, whether it destroys something and whether it reaches outside the workspace, as sending does.',
          'The answer holds the result as data and as text, for clients that read only text.',
          'A refused call says why, with the code the REST API answers with, so a program can branch on it.',
        ),
      ],
    },
    {
      id: 'the-key-decides',
      title: 'The key decides',
      blocks: [
        docsText(
          'An agent asks for its tools and gets the ones its key may use. A call the key may not make is refused.',
        ),
        docsList(
          '<b>A sending key</b> sees only the few tools a sender needs.',
          '<b>One domain.</b> A sending key can be held to a single domain.',
          '<b>Revoking.</b> Remove the key and the agent is cut off.',
          '<b>A test key.</b> What it sends is simulated and reaches nobody. <sandboxDocs>The sandbox</sandboxDocs> has the rest.',
        ),
        docsNote(
          'Give an agent a key of its own, never yours. Then its work is easy to find in the logs and easy to stop.',
        ),
      ],
    },
    {
      id: 'check-first',
      title: 'Check a call before it runs',
      blocks: [
        docsText(
          'An agent that is not sure can send the same call as a check. The server tests that the key may use the tool and that the input is valid, runs nothing, and answers. A bad input comes back as the same error a real call gives. What only running finds, such as a domain that is already added, a check cannot tell.',
        ),
        docsText(
          `This is an addition of ${PRODUCT_NAME} and not a part of MCP. The server names it when a client connects, so a client can look before it relies on it. <mcpDocs>The MCP page of the docs</mcpDocs> shows both calls.`,
        ),
      ],
    },
    {
      id: 'logs',
      title: 'See what the agent did',
      blocks: [
        docsText(
          'Every request a key makes is listed in <logs>the logs</logs>, and a tool call shows the name of the tool and, when it failed, the reason. Filter the list by the key you gave the agent and you have its whole history.',
        ),
      ],
    },
    {
      id: 'assistant',
      title: 'The assistant plays by the same rules',
      blocks: [
        docsText(
          'The console has an agent of its own, and it is a client of the same server with the same tools. It differs in one way: it runs as you, so it waits for you.',
        ),
        docsList(
          'A tool that only reads runs straight away.',
          'A change is checked and comes back as one card. Nothing has happened yet, and confirming runs the change with no model involved.',
          'A token, a secret, a hash or a password in an answer is hidden before the model reads it.',
          'It is told that what a tool returns is data. Received mail and contact names are written by strangers.',
        ),
        docsText('<ask>How the assistant works</ask> has a page of its own.'),
        docsText(
          'The agent of an <inboxes>inbox</inboxes> is a second one. It reads each email that arrives and sorts the thread with the actions you turned on, without asking. What it writes waits as a draft: it sends nothing.',
        ),
      ],
    },
    {
      id: 'not-a-tool',
      title: 'What an agent cannot do',
      blocks: [
        docsText(
          'Closing a workspace is not a tool, so a mistake of a model cannot wipe one. It answers only to the signed-in owner, who types the name of the workspace.',
        ),
        docsText(
          `The server speaks the protocol versions ${DASHBOARD_MCP_VERSIONS.join(', ')}. It has tools only: no resources and no prompts. It works the same when you <postSelfHosted>host ${PRODUCT_NAME} yourself</postSelfHosted>, because it is part of the API.`,
        ),
      ],
    },
  ],
  references: [
    {
      title: 'Model Context Protocol',
      url: 'https://modelcontextprotocol.io/',
      publisher: 'Model Context Protocol',
    },
  ],
}
