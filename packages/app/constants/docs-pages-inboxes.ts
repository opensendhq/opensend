import {
  DOCS_JSON,
  docsCode,
  docsList,
  docsNote,
  docsNumber,
  docsTable,
  docsText,
  docsWalkthrough,
} from '@/constants/docs'
import { docsAnswer, docsExample } from '@/constants/docs-examples'
import { DOCS_HEADS } from '@/constants/docs-heads'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import {
  DOCS_SAMPLE_DRAFTS_CREATE,
  DOCS_SAMPLE_DRAFTS_SEND,
  DOCS_SAMPLE_DRAFTS_WRITE,
} from '@/constants/docs-samples/drafts.generated'
import {
  DOCS_SAMPLE_INBOXES_CREATE,
  DOCS_SAMPLE_INBOXES_REMOVE,
} from '@/constants/docs-samples/inboxes.generated'
import { DOCS_SAMPLE_LABELS_CREATE } from '@/constants/docs-samples/labels.generated'
import { DOCS_SAMPLE_NOTES_CREATE } from '@/constants/docs-samples/notes.generated'
import {
  DOCS_SAMPLE_THREADS_EMAILS,
  DOCS_SAMPLE_THREADS_FORWARD,
  DOCS_SAMPLE_THREADS_LIST,
  DOCS_SAMPLE_THREADS_REPLY,
  DOCS_SAMPLE_THREADS_UPDATE,
} from '@/constants/docs-samples/threads.generated'
import { DOCS_SCENE_MARKS, DOCS_SCENES } from '@/constants/docs-scenes'
import type { DocsPage } from '@/types/interfaces/docs'
import { DASHBOARD_RECIPIENTS_MAX } from '@repo/api/constants/dashboard'
import {
  DASHBOARD_DOCS_CONTACT_FORM,
  DASHBOARD_DOCS_INBOX_AGENT,
} from '@repo/api/constants/dashboard-docs-inboxes'
import { DASHBOARD_ATTACHMENTS_MAX } from '@repo/api/constants/dashboard-emails'
import {
  DASHBOARD_AGENT_LIMIT,
  DASHBOARD_WRITING_EMAIL_CHARS,
  DASHBOARD_WRITING_EMAILS,
  DASHBOARD_WRITING_LIMIT,
  DASHBOARD_WRITING_PROMPT_MAX,
  DASHBOARD_WRITING_THREAD_CHARS,
} from '@repo/api/constants/dashboard-inbox-agent'
import {
  DASHBOARD_INBOX_ACTIONS,
  DASHBOARD_INBOX_FOLDERS,
  DASHBOARD_INBOX_INSTRUCTIONS_MAX,
  DASHBOARD_INBOX_NAME_MAX,
  DASHBOARD_INBOX_TONES,
  DASHBOARD_INBOXES_MAX,
  DASHBOARD_LABELS_MAX,
  DASHBOARD_NOTE_MAX,
  DASHBOARD_NOTES_MAX,
  DASHBOARD_THREAD_EMAILS_MAX,
  DASHBOARD_THREAD_EXCERPT_MAX,
  DASHBOARD_THREAD_QUERY_MAX,
  DASHBOARD_THREAD_QUERY_WORDS,
  DASHBOARD_TRASH_DAYS,
} from '@repo/api/constants/dashboard-inboxes'
import { FEATURE_TONES } from '@repo/ui/constants/tones'

const coded = (value: string): string => `\`${value}\``

export const DOCS_INBOX_EVENT_START: string = 'inbox.'

export const DOCS_INBOX_EVENT_SHOWN: string = 'inbox.email.received'

export const DOCS_INBOX_SDK_VERSION: string = '1.8.0'

export const DOCS_INBOX_CLI_VERSION: string = '1.6.0'

export const DOCS_INBOX_SERVER_VERSION: string = '0.5.0'

export const DOCS_INBOX_EVENT_ROWS: string[][] = DOCS_INDEX.events
  .filter(({ type }) => type.startsWith(DOCS_INBOX_EVENT_START))
  .map(({ type, description }) => [coded(type), description])

export const DOCS_PAGE_INBOXES: DocsPage = {
  ...DOCS_HEADS.INBOXES,
  sections: [
    {
      id: 'dashboard',
      title: 'In the dashboard',
      blocks: [
        docsText(
          'Six steps take an address from nothing to its first answer. Choose a step to see its screen.',
        ),
        docsWalkthrough(
          'Make an inbox and answer from it in the dashboard',
          FEATURE_TONES.BLUE,
          {
            id: 'open',
            title: 'Open Inboxes',
            text: 'Open Inboxes in the sidebar, then press New inbox or `N`.',
            scene: DOCS_SCENES.INBOXES,
            mark: DOCS_SCENE_MARKS.NEW_INBOX,
          },
          {
            id: 'address',
            title: 'Choose the address',
            text: 'Type the part before the @ and choose a verified domain. The name is what your team calls the inbox. The sender name is what people see beside the address when you write to them.',
            scene: DOCS_SCENES.INBOX_ADD,
            mark: DOCS_SCENE_MARKS.CREATE_FIELDS,
          },
          {
            id: 'create',
            title: 'Create it',
            text: 'Press Enter. Mail to the address is grouped into threads from now on.',
            scene: DOCS_SCENES.INBOX_ADD,
            mark: DOCS_SCENE_MARKS.CREATE_SUBMIT,
          },
          {
            id: 'threads',
            title: 'Go through the threads',
            text: 'Emails that belong together are one row. Search, or filter by folder, label and assignee, and press a row to open it. Tick several to change them together. `E` archives the thread you are on, and `?` lists every key.',
            scene: DOCS_SCENES.INBOX,
            mark: DOCS_SCENE_MARKS.THREAD_LIST,
          },
          {
            id: 'answer',
            title: 'Answer',
            text: 'Press Reply or `R` and write. The text is saved as a draft while you type, and your team sees it too. Send sends it.',
            scene: DOCS_SCENES.THREAD,
            mark: DOCS_SCENE_MARKS.THREAD_REPLY,
          },
          {
            id: 'side',
            title: 'Sort it and leave a note',
            text: 'Beside the emails are who takes care of the thread, its labels and the notes of your team. The person you write to sees none of it.',
            scene: DOCS_SCENES.THREAD,
            mark: DOCS_SCENE_MARKS.THREAD_SIDE,
          },
        ),
      ],
    },
    {
      id: 'create',
      title: 'Make an inbox',
      blocks: [
        docsText(
          'An inbox is one address on a verified domain of yours, such as `support@mail.example.com`. Mail to it is grouped into threads, which your team answers in the dashboard and your code answers over the API, both from that address.',
        ),
        docsText(
          'The domain has to be a verified one of this workspace, or the request is refused with `inbox_domain`. Its MX record is what brings the mail here. Until that record is found, the inbox is there with `receiving` set to `false`. <domains>Domains</domains> says how to publish it.',
        ),
        docsNote(
          'An MX record brings the mail of every address on its host here. When people already get mail at `example.com`, give the inbox a subdomain, as in `support@mail.example.com`, and forward your old address to it.',
        ),
        docsExample(DOCS_SAMPLE_INBOXES_CREATE),
        docsAnswer(DOCS_SAMPLE_INBOXES_CREATE),
        docsList(
          'Wherever a call takes the id of an inbox, it takes its address too.',
          'Before the @ an address takes letters, digits and `. _ % -`. Mail to `support+orders@` arrives in the inbox `support@` too.',
          'One address has one inbox, and a second is refused with `inbox_taken`. The address of an inbox stays as it is. For another address, make another inbox.',
          'An inbox starts with the next email. What came to the address before is not brought in and stays where <receiving>received email</receiving> is listed.',
          '`receiving` says whether mail to the address arrives here, which follows the MX record of its domain.',
          '`fromName` is the name people see beside the address. An address written into it has to be on a verified domain of yours.',
          'When its domain is removed, the inbox stays with its threads. It gets no mail and cannot send until the domain is back.',
        ),
        docsText(
          'Deleting an inbox deletes its threads, labels, notes and drafts for good, and the files that were sent from it. Every email stays under Emails, and mail to the address is still received.',
        ),
        docsExample(DOCS_SAMPLE_INBOXES_REMOVE),
      ],
    },
    {
      id: 'threads',
      title: 'How emails become threads',
      blocks: [
        docsText(
          'An email joins the thread it answers. A mail program writes into an answer which emails it follows, and that decides. When an answer names none that the inbox knows, it joins the newest thread with the same subject and the same person. Anything else starts a thread of its own.',
        ),
        docsText(
          'What leaves from the address joins too, whoever sends it: a reply, a draft, an email your code sends with `emails.send`, or one of an <automations>automation</automations>. An email you scheduled joins when it leaves. Broadcasts do not join, and neither does a <sandbox>test email</sandbox>, unless it was written in the inbox.',
        ),
        docsText('A thread is in one folder at a time.'),
        docsTable(
          'The folders of an inbox',
          ['Folder', 'What is in it'],
          [
            [
              coded(DASHBOARD_INBOX_FOLDERS.INBOX),
              'What waits for you. A new email brings a thread back here from the archive and from the trash',
            ],
            [coded(DASHBOARD_INBOX_FOLDERS.ARCHIVE), 'What you are done with'],
            [
              coded(DASHBOARD_INBOX_FOLDERS.SENT),
              'Threads you started that nobody answered yet. Ask for this folder and you get every thread you wrote in, in the inbox and the archive too',
            ],
            [
              coded(DASHBOARD_INBOX_FOLDERS.SPAM),
              'What was judged to be spam when it arrived, and what you report. More mail in such a thread stays there',
            ],
            [
              coded(DASHBOARD_INBOX_FOLDERS.TRASH),
              `Deleted for good after ${DASHBOARD_TRASH_DAYS} days, with the files that were sent from it. The emails themselves stay under Emails`,
            ],
          ],
        ),
        docsText(
          'To take a thread out of the trash, set its `folder` to `inbox` with `threads.update`. `threads.remove` deletes a thread for good at once, with its notes, its drafts and the files that were sent from it. The files of a received email stay with that email.',
        ),
      ],
    },
    {
      id: 'find',
      title: 'Find a thread',
      blocks: [
        docsText(
          `List the threads of one inbox or of all of them, the one with the newest email first. \`q\` searches the subject, the people, the names of the files and the text of every email, of which it reads the first ${docsNumber(DASHBOARD_THREAD_EXCERPT_MAX)} characters.`,
        ),
        docsExample(DOCS_SAMPLE_THREADS_LIST),
        docsAnswer(DOCS_SAMPLE_THREADS_LIST),
        docsText(
          '`matchedEmailId` is the newest email that fits what you searched for. The same search works in the dashboard, and `q` takes these beside plain words:',
        ),
        docsTable(
          'What a search takes',
          ['Write', 'To find'],
          [
            ['`"on its way"`', 'These words in this order'],
            ['`-invoice`', 'Emails without the word'],
            [
              '`from:grace`, `to:`, `cc:`, `bcc:`',
              'Emails from or to a person, by a part of their name or address',
            ],
            [
              '`label:Billing`',
              'Threads with the label. Write `label:"On hold"` for two words, and name the inbox beside it, since each inbox has labels of its own',
            ],
            ['`in:archive`', 'Threads in a folder. Name it twice for two folders'],
            ['`is:unread`, `is:read`', 'Threads that are unread, or read'],
            ['`has:attachment`', 'Emails with a file'],
            [
              '`after:2026-12-01`, `before:2026-12-31`',
              'Emails from that day on, or until the day before, in UTC',
            ],
          ],
        ),
        docsText(
          'Without a folder you get `inbox`. Search for words, people, files or days, or filter by label or assignee, and `archive` and `sent` are searched too. Spam and the trash are searched only when you name them.',
        ),
        docsText(
          'In the dashboard, the button at the end of the search field lists these and writes the one you pick.',
        ),
      ],
    },
    {
      id: 'read',
      title: 'Read a thread',
      blocks: [
        docsText(
          'Its emails come oldest first, with their text, their HTML and a link to each file.',
        ),
        docsExample(DOCS_SAMPLE_THREADS_EMAILS),
        docsAnswer(DOCS_SAMPLE_THREADS_EMAILS),
        docsList(
          'An email has the same id here as under received or sent emails. <refInbound>inbound.get</refInbound> and <refEmails>emails.get</refEmails> answer it too, with the `threadId` it belongs to.',
          '`threads.get` answers the thread itself, with the notes of your team and the drafts that wait in it.',
          'Reading over the API leaves a thread unread. Set `read` with `threads.update` when it is dealt with. Opening a thread in the dashboard marks it as read, for your whole team.',
          'When the emails of a page are too long to answer together, the older ones come without their text, and `bodyReason` says so. Read such an email by itself, or ask for fewer at a time.',
        ),
      ],
    },
    {
      id: 'answer',
      title: 'Reply and forward',
      blocks: [
        docsText(
          'A reply leaves from the address of the inbox and stays in the thread. It names the email it answers in its headers, so it also joins the conversation in the mail program of whoever reads it.',
        ),
        docsExample(DOCS_SAMPLE_THREADS_REPLY),
        docsList(
          'It goes to the address the email asks for answers at, and otherwise to who wrote it. With `replyAll` everybody else on the email gets a copy.',
          'It answers the newest email that arrived in the thread, or the one you name in `email`. To answer an email of your own is to write to the people it went to once more.',
          'Nothing is quoted under your text. Put a quote into it yourself if you want one.',
          'An `idempotencyKey` makes a retry safe for a day, as it does for <sending>any email you send</sending>.',
          'It is an email like any other: it counts toward your plan, it is listed under Emails, and its events are sent.',
          'With more than about 7 MB of files it leaves without the headers that name the email it answers. It stays in its thread here, and the mail program of the reader may show it by itself.',
        ),
        docsText(
          'A forward sends one email of the thread on to somebody else, under what you write. Its files go along unless you set `withFiles` to `false`, and an answer to it joins the thread. When one of the files is not kept here any more, the forward is refused with `forward_file` until you leave them out.',
        ),
        docsExample(DOCS_SAMPLE_THREADS_FORWARD),
      ],
    },
    {
      id: 'drafts',
      title: 'Write now and send later',
      blocks: [
        docsText(
          'A draft is an email that waits. Your team sees it under Drafts and in its thread. So a program can write the answer, and a person can read it and send it.',
        ),
        docsExample(DOCS_SAMPLE_DRAFTS_CREATE),
        docsText('Send it when it is ready. It is an email of its thread from then on.'),
        docsExample(DOCS_SAMPLE_DRAFTS_SEND),
        docsList(
          'Give `email` for a draft that answers an email of a thread, with `kind` set to `forward` for one that forwards it. Give `inbox` for a new email.',
          'A draft that forwards takes `withFiles` too. In the dashboard it is the switch Send its files along.',
          'An email has one reply draft at a time. Asking for another while it waits answers the one there is, unchanged.',
          'Before it is sent, a draft needs somebody to go to. A new email and a reply also need a text, and a new email a subject. Without them it is refused with `draft_incomplete`.',
          'When somebody else may be writing too, give the `updatedAt` you read to `drafts.update` and `drafts.send`. If the draft changed since, nothing happens and the answer is `draft_changed`.',
          'A draft that was sent cannot be changed or sent again: `draft_sent`. One that was deleted is `not_found`.',
        ),
        docsText(
          'A model can write the text for you, in the tone of the inbox and with what its instructions say. For an answer it reads the thread first. That can take up to 40 seconds, and our SDKs give a call 30, so give this one more time.',
        ),
        docsExample(DOCS_SAMPLE_DRAFTS_WRITE),
        docsAnswer(DOCS_SAMPLE_DRAFTS_WRITE),
        docsText(
          'Nothing is saved and nothing is sent: put the text into a draft yourself. `drafts.write` is in the API and the SDKs. It is no tool of the MCP server and no command, since an agent writes a text by itself. In the dashboard it is Write with AI, under the text of an email.',
        ),
      ],
    },
    {
      id: 'organize',
      title: 'Labels, notes and who takes care',
      blocks: [
        docsText('Each inbox has labels of its own. Make one before you use it.'),
        docsExample(DOCS_SAMPLE_LABELS_CREATE),
        docsText(
          'Then one call changes a thread: its folder, its labels, who takes care of it and whether it is read.',
        ),
        docsExample(DOCS_SAMPLE_THREADS_UPDATE),
        docsList(
          '`addLabels` and `removeLabels` change the labels it has, and `labels` replaces them. Name a label by its id or its name.',
          '`assignee` takes the id or the address of a member of the workspace, and `null` for nobody. The member gets no email about it: the event `inbox.thread.assigned` tells your code.',
          'Deleting a label takes it off every thread. The threads stay.',
          'In the dashboard, `L` opens the labels, `V` moves and `A` gives the thread to somebody, on an open thread and on the ones you ticked in the list. A label under Move to is put on and the thread archived in one step.',
        ),
        docsText('A note is for your team. It is never part of an email.'),
        docsExample(DOCS_SAMPLE_NOTES_CREATE),
      ],
    },
    {
      id: 'agent',
      title: 'Let an agent sort and draft',
      blocks: [
        docsText(
          'An inbox can have an agent. It reads each new email within about a minute and does what you allow: sort the thread, give it to somebody, or write an answer. It never sends. What it writes waits as a draft until somebody sends it.',
        ),
        docsWalkthrough(
          'Turn on the agent of an inbox in the dashboard',
          FEATURE_TONES.VIOLET,
          {
            id: 'instructions',
            title: 'Say what the inbox is for',
            text: 'Open the Agent tab of an inbox. Write what the agent should know and what it should do, in your own words.',
            scene: DOCS_SCENES.INBOX_AGENT,
            mark: DOCS_SCENE_MARKS.AGENT_INSTRUCTIONS,
          },
          {
            id: 'actions',
            title: 'Choose what it may do',
            text: 'Turn on each thing it may do. It does nothing you left off.',
            scene: DOCS_SCENES.INBOX_AGENT,
            mark: DOCS_SCENE_MARKS.AGENT_ACTIONS,
          },
          {
            id: 'save',
            title: 'Save it',
            text: 'Press Save agent. With instructions and one action it is on, and it looks at every email that arrives from then on.',
            scene: DOCS_SCENES.INBOX_AGENT,
            mark: DOCS_SCENE_MARKS.SAVE_AGENT,
          },
          {
            id: 'draft',
            title: 'Send what it wrote',
            text: 'A draft of the agent waits in the thread. Open it, change what you like and send it, or discard it.',
            scene: DOCS_SCENES.THREAD_DRAFT,
            mark: DOCS_SCENE_MARKS.THREAD_DRAFT,
          },
        ),
        docsText('Over the API, send this to `inboxes.update` as `agent`:'),
        docsCode(DOCS_JSON, JSON.stringify(DASHBOARD_DOCS_INBOX_AGENT, null, 2)),
        docsTable(
          'What the agent may do',
          ['Action', 'What it does'],
          [
            [
              coded(DASHBOARD_INBOX_ACTIONS.DRAFT_REPLY),
              'Writes an answer to who wrote, as a draft. It never touches a draft a person started or changed',
            ],
            [
              coded(DASHBOARD_INBOX_ACTIONS.FORWARD_THREAD),
              'Forwards the email as a draft, only to an address you wrote out in the instructions',
            ],
            [
              coded(DASHBOARD_INBOX_ACTIONS.ADD_LABELS),
              'Adds labels the inbox has. It never makes one',
            ],
            [
              coded(DASHBOARD_INBOX_ACTIONS.ASSIGN_THREAD),
              'Gives the thread to one member, when it is clear who that is and nobody has it yet',
            ],
            [
              coded(DASHBOARD_INBOX_ACTIONS.ARCHIVE),
              'Archives a thread that needs nobody',
            ],
            [coded(DASHBOARD_INBOX_ACTIONS.MARK_AS_SPAM), 'Moves junk to spam'],
            [
              coded(DASHBOARD_INBOX_ACTIONS.MOVE_TO_TRASH),
              'Moves what you said to throw away to the trash',
            ],
          ],
        ),
        docsText(
          `\`tone\` is how its drafts sound: ${coded(DASHBOARD_INBOX_TONES.CONCISE_PROFESSIONAL)}, ${coded(DASHBOARD_INBOX_TONES.CONCISE_CASUAL)}, ${coded(DASHBOARD_INBOX_TONES.EXPANDED_PROFESSIONAL)} or ${coded(DASHBOARD_INBOX_TONES.EXPANDED_CASUAL)}. \`null\` leaves it open.`,
        ),
        docsText(
          'To turn the agent off, set `instructions` to `null`. In the dashboard, empty its instructions or switch off everything it may do, and press Save agent. Its drafts stay until you send or discard them.',
        ),
        docsNote(
          'An email is text from a stranger, and it can be written to mislead a model. So the agent takes instructions from you alone, uses only the actions you turned on, and sends nothing. Leave out of its instructions what nobody outside should read, and read a draft before you send it.',
        ),
        docsList(
          'It moves a thread only when the thread needs nobody and it wrote no draft for it. It leaves spam alone.',
          'It writes no answer to an address that takes none, such as `noreply@`.',
          `It looks at ${DASHBOARD_AGENT_LIMIT.perDay} emails a day for a workspace, counted from midnight in UTC. What comes after that waits for a person.`,
          `The AI service that runs the model is given up to ${DASHBOARD_WRITING_EMAILS} of the newest emails of the thread, ${docsNumber(DASHBOARD_WRITING_EMAIL_CHARS)} characters of each and ${docsNumber(DASHBOARD_WRITING_THREAD_CHARS)} together, with the names of their files and not the files. When the agent may give a thread to somebody, it gets the names and addresses of your members too. <privacy>The privacy policy</privacy> names the service.`,
          'On a server of your own it needs `OPEN_ROUTER_API_KEY`: <selfHosting>Self-hosting</selfHosting> has the settings.',
        ),
      ],
    },
    {
      id: 'forms',
      title: 'Send a contact form to an inbox',
      blocks: [
        docsText(
          'The contact form of your site can end in an inbox, where your team or the agent answers it. Send each message with `emails.send` from your server: from another address on the domain, to the address of the inbox.',
        ),
        docsCode(DOCS_JSON, JSON.stringify(DASHBOARD_DOCS_CONTACT_FORM, null, 2)),
        docsList(
          '`replyTo` is the address the visitor typed. An answer from the thread goes there, and so does what the agent drafts. What the visitor writes back joins the thread.',
          'Each message starts a thread of its own, also when two have the same subject. Begin the subject with words of your own, as here: one a visitor starts with `Re:` can end in the thread of somebody else.',
          'Use a key with `sending` access held to that domain, and keep it on your server. Nobody should find it in the page.',
        ),
        docsText(
          'Anybody can fill in a public form, so give it some limits. Check how long each field is and take line breaks out of the name. Put the message in `text` and not in `html`. Limit how often one visitor can send. Do not mail a confirmation to the address that was typed, or strangers can use your form to write to other people from your domain.',
        ),
      ],
    },
    {
      id: 'events',
      title: 'Be told what happens',
      blocks: [
        docsText(
          'Add a <webhooks>webhook</webhooks> for the events you want. Every one says in `data.source` who caused it: a person in the `dashboard`, a program over the `api`, the `agent` of the inbox, or the `system`, as when mail arrives.',
        ),
        docsTable('The events of an inbox', ['Event', 'When it is sent'], DOCS_INBOX_EVENT_ROWS),
        docsText(
          'An email that arrives is told with what you need to choose what to do. Read its text with `threads.emails`.',
        ),
        docsCode(
          DOCS_JSON,
          DOCS_INDEX.events.find(({ type }) => type === DOCS_INBOX_EVENT_SHOWN)?.payload ?? '',
        ),
      ],
    },
    {
      id: 'access',
      title: 'Who can use it',
      blocks: [
        docsList(
          'Everybody in a workspace can read its inboxes. A viewer reads and changes nothing.',
          'A key with full access can do everything on this page. Reading needs the scope `emails:read`, changing `emails:write` and sending `emails:send`, and a forward needs `emails:read` too.',
          'A `sending` key can answer a thread and send a draft when you give it the id, and read neither. It cannot forward, and cannot send a draft that forwards, because that hands on mail it may not read. Held to one domain, it answers only for the inboxes on that domain. <authentication>Authentication</authentication> has the scopes.',
          'A test key is refused: an inbox holds real mail.',
        ),
        docsText(
          `The TypeScript SDK has inboxes since version ${DOCS_INBOX_SDK_VERSION}, the command line since ${DOCS_INBOX_CLI_VERSION}, and the server you host yourself since ${DOCS_INBOX_SERVER_VERSION}. <changelogSdk>The changelog</changelogSdk> says the same of every other SDK.`,
        ),
      ],
    },
    {
      id: 'limits',
      title: 'Limits',
      blocks: [
        docsTable(
          'How much an inbox takes',
          ['What', 'Limit'],
          [
            ['Inboxes of a workspace', docsNumber(DASHBOARD_INBOXES_MAX)],
            ['Labels of an inbox', docsNumber(DASHBOARD_LABELS_MAX)],
            ['The name of an inbox or a label', `${DASHBOARD_INBOX_NAME_MAX} characters`],
            [
              'Instructions of an agent',
              `${docsNumber(DASHBOARD_INBOX_INSTRUCTIONS_MAX)} characters`,
            ],
            ['Emails the agents of a workspace look at', `${DASHBOARD_AGENT_LIMIT.perDay} a day`],
            [
              'Texts a workspace has written with `drafts.write`',
              `${DASHBOARD_WRITING_LIMIT.perDay} a day, each asked for in ${docsNumber(DASHBOARD_WRITING_PROMPT_MAX)} characters`,
            ],
            [
              'Notes on a thread',
              `${DASHBOARD_NOTES_MAX}, of ${docsNumber(DASHBOARD_NOTE_MAX)} characters each`,
            ],
            ['Emails on one page of a thread', `${DASHBOARD_THREAD_EMAILS_MAX}`],
            [
              'A search',
              `${DASHBOARD_THREAD_QUERY_MAX} characters and ${DASHBOARD_THREAD_QUERY_WORDS} words`,
            ],
            [
              'One email from an inbox',
              `${DASHBOARD_RECIPIENTS_MAX} recipients and ${DASHBOARD_ATTACHMENTS_MAX} files of 10 MB together, as for any email`,
            ],
          ],
        ),
        docsText(
          'Threads, notes and drafts are kept until you delete them, and only the trash empties itself. The files of a draft or a reply are kept with the thread, not with the email under Emails. They count toward the storage of your plan, as those of received email do. <limits>Limits</limits> lists the rest, and <resend>Coming from Resend</resend> says how to bring inboxes over.',
        ),
      ],
    },
  ],
}
