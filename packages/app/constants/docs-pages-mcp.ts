import {
  AGENT_INSTALL_CHATGPT_SECTION,
  AGENT_INSTALL_CHATGPT_URL,
  AGENT_INSTALL_CLAUDE_SECTION,
  AGENT_INSTALL_CLAUDE_URL,
} from '@/constants/agent-installs'
import {
  DOCS_API_URL,
  DOCS_BASH,
  DOCS_JSON,
  docsCode,
  docsList,
  docsNote,
  docsNumber,
  docsSteps,
  docsTable,
  docsText,
  docsView,
  docsWalkthrough,
} from '@/constants/docs'
import { DOCS_VIEWS } from '@/constants/docs-views'
import { docsAnswer, docsExample } from '@/constants/docs-examples'
import { DOCS_HEADS } from '@/constants/docs-heads'
import { DOCS_SCENE_MARKS, DOCS_SCENES } from '@/constants/docs-scenes'
import {
  DOCS_MCP_CHATGPT_URL,
  DOCS_MCP_CONFIG,
  DOCS_MCP_URL,
  DOCS_SERVER_BEFORE_CHATGPT,
} from '@/constants/docs-snippets'
import { SITE_SKILL_INSTALL } from '@/constants/site-agent-files'
import { DASHBOARD_ASK_DISMISS, DASHBOARD_ASK_TITLE } from '@/constants/dashboard-ask'
import { CheckCircle, Paperclip } from '@phosphor-icons/react'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import {
  DASHBOARD_MCP_BATCH_MAX,
  DASHBOARD_MCP_BATCH_VERSIONS,
  DASHBOARD_MCP_CHECK_KEY,
  DASHBOARD_MCP_DOCS_KEY,
  DASHBOARD_MCP_EFFECT_KEY,
  DASHBOARD_MCP_HTTP_KEY,
  DASHBOARD_MCP_METHOD_KEY,
  DASHBOARD_MCP_VERSIONS,
} from '@repo/api/constants/dashboard'
import {
  DASHBOARD_ASK_BATCH_MAX,
  DASHBOARD_ASK_FILE_SHOWN_MAX,
  DASHBOARD_ASK_FILES_MAX,
  DASHBOARD_ASK_FILES_MEGABYTES,
  DASHBOARD_ASK_DOCUMENT_FILE_MEGABYTES,
  DASHBOARD_ASK_IMAGE_FILE_MEGABYTES,
  DASHBOARD_ASK_TEXT_FILE_MEGABYTES,
} from '@repo/api/constants/dashboard-ask-files'
import {
  PRODUCT_MCP_REGISTRY_NAME,
  PRODUCT_NAME,
  PRODUCT_SITE_URL,
  PRODUCT_SLUG,
} from '@repo/api/constants/product-config'
import { fillPath } from '@repo/api/constants/paths'
import { DASHBOARD_HTTP_METHODS } from '@repo/api/constants/dashboard-sets'
import { DOCS_FACTS } from '@/constants/docs-facts.generated'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import { API_PATHS } from '@repo/api/constants/api-paths'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import type { DocsPage } from '@/types/interfaces/docs'
import { docsCliNotOut } from '@/constants/docs-cli-release'
import { DOCS_SAMPLE_ASK_SEND } from '@/constants/docs-samples/ask.generated'

export const DOCS_MCP_SIGN_IN_COMMAND: string = `claude mcp add --transport http ${DOCS_FACTS.cli.bin} ${DOCS_MCP_URL}`

export const DOCS_MCP_SIGN_IN_CONFIG: string = JSON.stringify(
  { mcpServers: { [DOCS_FACTS.cli.bin]: { url: `${DOCS_MCP_URL}` } } },
  null,
  2,
)

export const DOCS_PAGE_MCP: DocsPage = {
  ...DOCS_HEADS.MCP,
  links: {
    claudeAdd: AGENT_INSTALL_CLAUDE_URL,
    chatgptPlugins: AGENT_INSTALL_CHATGPT_URL,
  },
  sections: [
    {
      id: 'connect',
      title: 'Connect a client',
      blocks: [
        docsText(
          `The MCP server is at \`${DOCS_MCP_URL}\`. On a server of your own it is at \`${API_PATHS.DASHBOARD_MCP}\` on that server's address. It speaks MCP over HTTP and takes the key in the \`Authorization\` header, like every other request. Most clients need only the address and that header. This is the entry for Claude Code, in \`.mcp.json\`.`,
        ),
        docsCode(DOCS_JSON, DOCS_MCP_CONFIG),
        docsNote(
          'Give an agent a key of its own. A `sending` key lets it send email and read the method catalog and its account, and revoking the key cuts the agent off.',
        ),
        docsText(
          `A client that starts a program instead of calling an address can run the command line: \`${DOCS_FACTS.cli.mcpServe}\` speaks MCP over standard input and output and passes each message on to this server, with the key of your active profile. The settings of the client then hold no key, and \`${DOCS_FACTS.cli.bin} mcp config <client>\` prints them. <cli>Command line</cli> lists the clients it knows. The server is listed in the MCP Registry as \`${PRODUCT_MCP_REGISTRY_NAME}\`, with both ways in.`,
        ),
        ...docsCliNotOut(),
      ],
    },
    {
      id: AGENT_INSTALL_CLAUDE_SECTION,
      title: 'Add it to Claude',
      blocks: [
        docsText(
          '<claudeAdd>Add to Claude</claudeAdd> opens Claude with the name and the address filled in.',
        ),
        docsSteps(
          `Check that the address is \`${DOCS_MCP_URL}\`, then choose Add.`,
          'Choose Connect. Your browser opens on the dashboard.',
          'Pick the workspace and what Claude may do, then allow it. The page starts on sending only, so choose Everything to have every tool.',
        ),
        docsText(
          'On a Team or Enterprise plan of Claude an owner first adds it for everyone, in the organization settings under Connectors, and each person then connects their own account. A free plan allows one connector of this kind. <agentClaude>The page for Claude</agentClaude> has the same steps by hand, and how to use a key instead.',
        ),
      ],
    },
    {
      id: AGENT_INSTALL_CHATGPT_SECTION,
      title: 'Add it to ChatGPT',
      blocks: [
        docsText(
          `ChatGPT has an address of its own, \`${DOCS_MCP_CHATGPT_URL}\`, and you add it once by hand. ChatGPT decides who may add an MCP server, and in a ChatGPT workspace an admin may have to allow it first.`,
        ),
        docsSteps(
          'Open <chatgptPlugins>Plugins in ChatGPT</chatgptPlugins>, choose the plus button, then Add custom MCP server.',
          `Name it \`${PRODUCT_NAME}\`, and under Connection enter \`${DOCS_MCP_CHATGPT_URL}\`.`,
          'Choose OAuth as the way to sign in, read the warning ChatGPT shows, then choose Create as a plugin.',
          'Your browser opens on the dashboard. Pick the workspace, choose Everything, and allow it.',
          `Start a new chat, type \`@\` and choose ${PRODUCT_NAME}.`,
        ),
        docsText(
          `It is the same server with the same sign-in and fewer tools. Making API keys and webhooks, inviting people, changing the plan, moving from another service and the settings of a server of your own are left out, and stay in the dashboard. On a server of your own the address is \`${API_PATHS.DASHBOARD_MCP_CHATGPT}\` on that server's address, in every version after ${DOCS_SERVER_BEFORE_CHATGPT}.`,
        ),
      ],
    },
    {
      id: 'sign-in',
      title: 'Sign in from the browser',
      blocks: [
        docsText(
          'A client can also connect with the address alone. The server answers that a sign-in is needed, and the client opens the dashboard in your browser. You choose the workspace and whether it may do everything or only send, then allow it. For a client that runs in the cloud, such as Claude or ChatGPT, the page starts on sending only. A key is made for that client, named after it, and handed to it. The key is on the API keys page like any other, and revoking it signs the client out. It is signed out too when you leave the workspace, when your role there can no longer make keys, or when you delete your account.',
        ),
        docsCode(DOCS_BASH, DOCS_MCP_SIGN_IN_COMMAND),
        docsCode(DOCS_JSON, DOCS_MCP_SIGN_IN_CONFIG),
        docsWalkthrough(
          'Allow a client in the browser',
          FEATURE_TONES.VIOLET,
          {
            id: 'access',
            title: 'Choose what it may do',
            text: 'The browser opens on a page that names the client. Choose whether it may do everything or only send.',
            scene: DOCS_SCENES.AUTHORIZE_MCP,
            mark: DOCS_SCENE_MARKS.AUTHORIZE_ACCESS,
          },
          {
            id: 'allow',
            title: 'Allow it',
            text: 'Press Allow or Enter. A key is made for the client and handed to it, and you can close the tab.',
            scene: DOCS_SCENES.AUTHORIZE_MCP,
            mark: DOCS_SCENE_MARKS.AUTHORIZE_ALLOW,
          },
        ),
        docsNote(
          'If your profile page asks programs for your two-factor code, the browser asks for it before you allow the client, and its access lasts one hour. After that the client signs in again by itself, and asks for a new code.',
        ),
        docsTable(
          'Where a client finds the sign-in',
          ['What', 'Address'],
          [
            ['The protected resource', `\`${DOCS_MCP_URL}${API_PATHS.OAUTH_RESOURCE_METADATA}\``],
            ['The authorization server', `\`${DOCS_API_URL}${API_PATHS.OAUTH_SERVER_METADATA}\``],
            ['Registration', `\`${DOCS_API_URL}${API_PATHS.DASHBOARD_OAUTH_REGISTER}\``],
            ['Authorization', `\`${DOCS_API_URL}${API_PATHS.DASHBOARD_OAUTH_AUTHORIZE}\``],
            ['Token', `\`${DOCS_API_URL}${API_PATHS.DASHBOARD_OAUTH_TOKEN}\``],
          ],
        ),
        docsList(
          'It follows the authorization of the MCP spec: a client registers itself, then signs in with an authorization code and PKCE (S256), as a public client with no secret.',
          'The scope is `full` or `sending`, and the person can narrow it on the consent page.',
          'The token is an API key, and there is no refresh token: revoking the key ends it. It does not expire, unless your profile page asks programs for your two-factor code: then the token answer gives its hour in `expires_in`.',
          'A request without a key is answered with 401 and a `WWW-Authenticate` header that names the first address of the table.',
        ),
      ],
    },
    {
      id: 'ask',
      title: 'What to ask',
      blocks: [
        docsText(
          'Write what you want in your own words, and the client picks the tool. Each of these works once the client is connected, with your own domains and names in it.',
        ),
        docsTable(
          'Things to ask and the tool that answers',
          ['Ask', 'Tool'],
          [
            ['Add updates.example.com and tell me which DNS records to publish.', '`domains_create`'],
            ['Send a test email from hello@mail.example.com to me.', '`emails_send`'],
            ['Which emails bounced this week?', '`emails_list`'],
            ['Which threads in support@example.com are unread?', '`threads_list`'],
            ['Draft a broadcast called December product update for the Newsletter audience.', '`broadcasts_create`'],
            ['Show the failed requests from today.', '`logs_list`'],
          ],
        ),
        docsNote(
          'A client that may only send email can do the second one. The others need a key that may do everything.',
        ),
      ],
    },
    {
      id: 'skill',
      title: 'A skill for the agent that writes your code',
      blocks: [
        docsText(
          'The tools above act on your account. An agent that writes the code of your app needs to know the API instead, and there is a skill for that: one file that says how to send an email, how to make a retry safe, how to check a webhook and which mistakes to avoid, with samples that were run.',
        ),
        docsCode(DOCS_BASH, SITE_SKILL_INSTALL),
        docsText(
          `The command asks which of your agents should have it. The same file is at \`${PRODUCT_SITE_URL}${fillPath(APP_PATHS.AGENT_SKILL, { skill: PRODUCT_SLUG })}\`, for an agent that reads an address.`,
        ),
      ],
    },
    {
      id: 'tools',
      title: 'Tools',
      blocks: [
        docsText(
          'A tool is named after its method: `emails.send` is `emails_send`, and `apiKeys.create` is `api_keys_create`. Its input is the input of the method, and its description says what it does. A large shape is written out once: a field that takes the same one elsewhere, such as the `design` of `templates_update`, names the tool that shows it. Each tool also says whether it only reads or changes something, so a client can ask you before a change, and whether it reaches outside the workspace, as sending does.',
        ),
        docsText(
          '`tools/list` gives the tools the key may use and no others: a `sending` key sees the tools that send email, with `methods_list` and `account_get`, and a full key sees them all. `threads_forward` hands on mail that a `sending` key may not read, so that key does not see it. A call the key may not make still gets an answer, an error with the code `forbidden`.',
        ),
        docsText(
          `Each tool carries the name of its method under \`_meta\`, as \`${DASHBOARD_MCP_METHOD_KEY}\`, and its request, as \`${DASHBOARD_MCP_HTTP_KEY}\`, such as \`${DASHBOARD_HTTP_METHODS.POST} ${API_PATHS.DASHBOARD_EMAILS}\`, so a program can tie a tool to the same method in this reference. When the server knows the address of its site, \`${DASHBOARD_MCP_DOCS_KEY}\` holds the address of the tool's page in these docs.`,
        ),
        docsCode(DOCS_BASH, DOCS_INDEX.snippets.mcpCall),
        docsText(
          'The answer holds the result twice: as `structuredContent`, and as text for clients that read only text. A refused call has `isError` set and says why as text. It also carries the error as `structuredContent.error`, with the `type`, `code` and `message` the REST API answers with, so a program can branch on the code.',
        ),
      ],
    },
    {
      id: 'check',
      title: 'Check a call first',
      blocks: [
        docsText(
          `To learn whether a call would be taken without running it, send it with \`${DASHBOARD_MCP_CHECK_KEY}\` set to \`true\` under \`_meta\`, next to \`name\` and \`arguments\`.`,
        ),
        docsCode(DOCS_BASH, DOCS_INDEX.snippets.mcpCheck),
        docsText(
          'The server checks that the key may use the tool and that the input is valid, runs nothing, and answers. An input that would be refused comes back as the same error a real call gives. It cannot tell you what only running can, such as a domain that is already added.',
        ),
        docsText(
          'A tool that sends a broadcast, a draft, a reply or a forward, or that deletes an inbox, a label, a thread, a note or a draft, also answers in `structuredContent.shown` what the call would do, such as who gets the email. When `structuredContent.pinned` is there, put its values into the input of the real call. Then it does what was shown, whatever arrives in between.',
        ),
        docsNote(
          `This is an addition of ${PRODUCT_NAME}, not a part of MCP. The server names it under \`capabilities.experimental\` when it answers \`initialize\`, so a client can look before it relies on it.`,
        ),
      ],
    },
    {
      id: 'protocol',
      title: 'Protocol',
      blocks: [
        docsList(
          `One \`POST\` to \`${DOCS_MCP_URL}\` carries a JSON-RPC 2.0 message, or a list of them, and the answer is plain JSON.`,
          `The server speaks the protocol versions ${DASHBOARD_MCP_VERSIONS.map((version) => `\`${version}\``).join(', ')}. A request whose \`MCP-Protocol-Version\` header names another one is refused with \`400\`.`,
          'Each tool carries hints: `readOnlyHint` when it only reads, `destructiveHint` when it creates, changes, sends or removes something, though not when it only adds something at the address for ChatGPT, `idempotentHint` when repeating it changes nothing more, and `openWorldHint` when it reaches beyond the workspace, such as by sending email or calling another service.',
          `\`_meta\` also names what a tool does to your data, as \`${DASHBOARD_MCP_EFFECT_KEY}\`: \`read\`, \`write\`, \`send\` or \`destroy\`.`,
          `A list of messages in one request, a batch, is taken from a client that names no version or speaks ${DASHBOARD_MCP_BATCH_VERSIONS.map((version) => `\`${version}\``).join(' or ')}, and holds at most ${DASHBOARD_MCP_BATCH_MAX} messages. From \`2025-06-18\` on, MCP has no batches. Every tool call in a batch has its own row in the logs and counts as one request.`,
          'It answers `initialize`, `ping`, `tools/list` and `tools/call`. It has tools only: no resources and no prompts.',
        ),
      ],
    },
    {
      id: 'problems',
      title: 'When something is wrong',
      blocks: [
        docsList(
          `The client gets no answer from the address: check that it is \`${DOCS_MCP_URL}\`, with nothing after it, or \`${DOCS_MCP_CHATGPT_URL}\` for ChatGPT. A client that runs in the cloud, such as Claude on the web, reaches a server of your own only at a public address on https, never at localhost.`,
          'The client asks you to sign in again: its key was revoked, or your profile page asks programs for your two-factor code, which gives access for one hour. Sign in once more.',
          'Only a few tools are listed: the key may only send email. Disconnect the client, connect it again and allow everything.',
          'A call is refused with `forbidden`: the key may not use that tool, or it is limited to one domain. The text of the answer says which.',
          'A call fails for another reason: the answer says what to change, and <errors>Errors</errors> lists every code. The Logs page of the dashboard shows each call with its tool, its key and its error.',
        ),
        docsText(
          'If it still does not work, write to us from <support>the contact page</support> with the time of the call and the name of the tool, never with the key.',
        ),
      ],
    },
    {
      id: 'not-tools',
      title: 'What is not a tool',
      blocks: [
        docsText(
          'No tool overrides an opt-out. A tool cannot switch off `respectUnsubscribes`, add a step that subscribes people again, make an automation that emails people because they unsubscribed, or put everyone who unsubscribed through one. Such a call is refused with `validation_error` and the reason, and what you saved yourself stays as it is. You can still do these in the dashboard, over REST and with the SDKs.',
        ),
        docsText(
          'A few groups of methods are not tools. Making a workspace and closing one are not, so a mistake of a model can neither pile them up nor wipe one. Changing the plan of a workspace that pays is not one, since that charges its card: `billing.checkout` answers with the page where a person does it. Changing the settings of a server of your own is not one either: a key belongs to one workspace, and those settings govern them all. The two-factor rule of a workspace is not one, so neither a leaked key nor an agent can switch it off or learn who has no second step. Your own name, picture, sign-in address and the emails you get belong to a person, and so does deleting your account: a key is not one. Finishing a DNS connection is not one either: only the person who allowed it at the DNS provider, signed in, can. And the assistant and its kept chats are not tools, since the assistant is not one of its own tools. `drafts.write`, which has a model write an email, is none either: the agent that would call it writes by itself.',
        ),
      ],
    },
    {
      id: 'assistant',
      title: 'The assistant',
      blocks: [
        docsText(
          `${PRODUCT_NAME} has an assistant of its own, and it is a client of this same server. It starts a connection, reads \`tools/list\` and calls the tools like any other agent, so a tool that exists here is one the assistant can use, with nothing else to set up. It acts as the person who asks, with their permissions.`,
        ),
        docsText(
          'Ask it a question and it looks the answer up. It never changes anything by itself: it checks a change first, the change comes back as a proposal, and it runs only when you send it back.',
        ),
        docsText(
          'It also reads these docs. Ask how to set something up, what a limit is or how to write code against the API, and it opens the page that says so before it answers. On a server of your own it asks our site for that page, and nothing of your workspace goes with the request. In the dashboard it is told your role, your plan and the page you have open, so "why is this one not verified" is about the domain in front of you.',
        ),
        docsText(
          'An id in a proposal tells nobody much. So when it would send a broadcast, a draft, a reply or a forward, or delete an inbox, a label, a thread, a note or a draft, `proposal.shown` says what stands behind it: who gets the email, its subject, how it begins, or what would be gone. Show that to whoever confirms. In the dashboard the card has it.',
        ),
        docsText(
          `A question can carry up to ${DASHBOARD_ASK_FILES_MAX} files, under \`files\` on the last message: text files in UTF-8 (plain text, CSV, JSON, Markdown, HTML or an email saved as \`.eml\`) of up to ${DASHBOARD_ASK_TEXT_FILE_MEGABYTES} MB each, PNG, JPEG, WebP or GIF images of up to ${DASHBOARD_ASK_IMAGE_FILE_MEGABYTES} MB, and PDFs with text and Excel spreadsheets (\`.xlsx\`) of up to ${DASHBOARD_ASK_DOCUMENT_FILE_MEGABYTES} MB, ${DASHBOARD_ASK_FILES_MEGABYTES} MB together. A PDF is read as the text of its pages and a spreadsheet as each sheet in CSV, so a scanned page with no text is refused. The model is shown the first ${docsNumber(DASHBOARD_ASK_FILE_SHOWN_MAX)} characters of a text file, with what looks like a secret hidden. It is shown an image only when it takes images: otherwise the question is refused with \`ask_image_unseen\` and the model is not asked. A file is read for its question and not kept, and a kept chat holds its name and size.`,
        ),
        docsText(
          `A change it wants from a file is still a proposal. Asked for the same change for many rows of a file, such as a contact for each line of a CSV, it proposes them together, up to ${DASHBOARD_ASK_BATCH_MAX} in one card: \`proposal.batch\` holds every input. Send them back as \`run.batch\` and each runs in turn, and the answer says which were refused.`,
        ),
        docsText('In the dashboard it opens beside every page. Choose a step to see its screen.'),
        docsWalkthrough(
          'Ask the assistant in the dashboard',
          FEATURE_TONES.VIOLET,
          {
            id: 'open',
            title: 'Open it',
            get text() {
              return `Press ${DASHBOARD_ASK_TITLE()} at the foot of any page. It opens beside the page, with a few questions to start from.`
            },
            scene: DOCS_SCENES.ASK,
            mark: DOCS_SCENE_MARKS.ASK,
          },
          {
            id: 'ask',
            title: 'Ask a question',
            text: 'Type a question and press Enter, or press the number of an example. It reads your workspace with the tools of this server, then answers in words and names what it looked at.',
            scene: DOCS_SCENES.ASK_ANSWER,
            mark: DOCS_SCENE_MARKS.ASK_ANSWER,
          },
          {
            id: 'confirm',
            title: 'Confirm a change',
            get text() {
              return `Ask for a change, and the answer is a card that says what would be done, with what. Nothing runs until you press its button, and ${DASHBOARD_ASK_DISMISS()} drops it.`
            },
            scene: DOCS_SCENES.ASK_CHANGE,
            mark: DOCS_SCENE_MARKS.ASK_ANSWER,
            icon: CheckCircle,
          },
          {
            id: 'file',
            title: 'Attach a file',
            text: 'Press the paperclip beside the field and choose a list, an email or a screenshot, then ask. Ask for the same change for every row and the answer is one card for all of them.',
            scene: DOCS_SCENES.ASK_FILE,
            mark: DOCS_SCENE_MARKS.ASK_ANSWER,
            icon: Paperclip,
          },
        ),
        docsExample(DOCS_SAMPLE_ASK_SEND),
        docsAnswer(DOCS_SAMPLE_ASK_SEND),
      ],
    },
    {
      id: 'every',
      title: 'Every tool',
      blocks: [docsView(DOCS_VIEWS.TOOLS)],
    },
  ],
}
