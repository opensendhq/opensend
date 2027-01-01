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
import { docsServerNext } from '@/constants/docs-server-release'
import {
  SITE_SERVER_AMAZON_SES_VERSION,
  SITE_SERVER_CLOUDFLARE_VERSION,
  SITE_SERVER_INBOXES_VERSION,
} from '@/constants/site-server-versions'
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
  DASHBOARD_DOCS_INBOX_BLOCKING,
  DASHBOARD_DOCS_INBOX_FORWARDING,
} from '@repo/api/constants/dashboard-docs-inboxes'
import { DASHBOARD_ATTACHMENTS_MAX } from '@repo/api/constants/dashboard-emails'
import { DASHBOARD_SENDER_CHECKS } from '@repo/api/constants/dashboard-inbound'
import {
  DASHBOARD_AGENT_SENDER_SHARE,
  DASHBOARD_AGENT_UNSURE_SHARE,
  DASHBOARD_WRITING_EMAIL_CHARS,
  DASHBOARD_WRITING_EMAILS,
  DASHBOARD_WRITING_PROMPT_MAX,
  DASHBOARD_WRITING_THREAD_CHARS,
} from '@repo/api/constants/dashboard-inbox-agent'
import {
  DASHBOARD_BLOCKED_MAX,
  DASHBOARD_INBOX_ACTIONS,
  DASHBOARD_INBOX_FOLDERS,
  DASHBOARD_INBOX_INSTRUCTIONS_MAX,
  DASHBOARD_INBOX_NAME_MAX,
  DASHBOARD_INBOX_TONES,
  DASHBOARD_INBOXES_MAX,
  DASHBOARD_LABELS_MAX,
  DASHBOARD_NOTE_MAX,
  DASHBOARD_NOTES_MAX,
  DASHBOARD_THREAD_DRAFTS_MAX,
  DASHBOARD_THREAD_DRAFTS_SHOWN,
  DASHBOARD_THREAD_EMAILS_MAX,
  DASHBOARD_THREAD_EXCERPT_MAX,
  DASHBOARD_THREAD_QUERY_MAX,
  DASHBOARD_THREAD_QUERY_WORDS,
  DASHBOARD_TRASH_DAYS,
} from '@repo/api/constants/dashboard-inboxes'
import {
  DASHBOARD_FREE_AI_PER_DAY,
  DASHBOARD_MOST_AI_PER_DAY,
} from '@repo/api/constants/dashboard-plans'
import { FEATURE_TONES } from '@repo/ui/constants/tones'

const coded = (value: string): string => `\`${value}\``

export const DOCS_INBOX_EVENT_START: string = 'inbox.'

export const DOCS_INBOX_EVENT_SHOWN: string = 'inbox.email.received'

export const DOCS_INBOX_SDK_VERSION: string = '1.8.0'

export const DOCS_INBOX_CLI_VERSION: string = '1.6.0'

export const DOCS_INBOX_SERVER_VERSION: string = SITE_SERVER_INBOXES_VERSION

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
        docsList(
          'On a server of your own that sends through OpenEmail, a domain you add only sends until you turn receiving on for it at OpenEmail. <selfHostingOpenEmail>Self-hosting</selfHostingOpenEmail> says how.',
          `On a server of your own that sends through Cloudflare Email, there is no record to publish: press Turn on receiving on the page of the domain. <selfHostingCloudflare>Self-hosting</selfHostingCloudflare> says more.${docsServerNext(SITE_SERVER_CLOUDFLARE_VERSION)}`,
          `On a server of your own that sends through Amazon SES, mail arrives only where Amazon receives it in the Region you chose, and in another Region an inbox is refused with \`inbox_domain\`. <selfHostingAmazonSes>Self-hosting</selfHostingAmazonSes> says more.${docsServerNext(SITE_SERVER_AMAZON_SES_VERSION)}`,
        ),
        docsNote(
          'An MX record brings the mail of every address on its host here. When people already get mail at `example.com`, leave that record alone. Forward one mailbox, as the next section says, or give the inbox a subdomain, as in `support@mail.example.com`.',
        ),
        docsExample(DOCS_SAMPLE_INBOXES_CREATE),
        docsAnswer(DOCS_SAMPLE_INBOXES_CREATE),
        docsList(
          'Wherever a call takes the id of an inbox, it takes its address too.',
          'Before the @ an address takes letters, digits and `. _ % -`. Mail to `support+orders@` arrives in the inbox `support@` too.',
          'One address has one inbox, and a second is refused with `inbox_taken`. The address of an inbox stays as it is. For another address, make another inbox.',
          'An inbox starts with the next email. What came to the address before is not brought in and stays where <receiving>received email</receiving> is listed.',
          '`receiving` says whether mail to the address arrives here, which follows the MX record of its domain or, with forwarding, the first email that comes through.',
          '`fromName` is the name people see beside the address. An address written into it has to be on a verified domain of yours.',
          'When its domain is removed, the inbox stays with its threads. It gets no mail and cannot send until the domain is back.',
        ),
        docsText(
          `Deleting an inbox deletes its threads, labels, notes and drafts for good, and the files that were sent from it. Every email stays under Emails, and mail to the address is still received. On a server of your own that sends through <selfHostingCloudflare>Cloudflare Email</selfHostingCloudflare>, mail to an address on a subdomain is turned away from then on, and on a main domain with a rule of your own for every address, that rule takes it.${docsServerNext(SITE_SERVER_CLOUDFLARE_VERSION)}`,
        ),
        docsExample(DOCS_SAMPLE_INBOXES_REMOVE),
      ],
    },
    {
      id: 'forwarding',
      title: 'Forward a mailbox you have',
      blocks: [
        docsText(
          'The mailbox of your team can stay at Google, Microsoft or wherever it is. Make the inbox with `forwarding`, and it gets an address to forward to. Your domain then needs no MX record here. It only has to be verified for sending, so that answers can leave from your own address.',
        ),
        docsCode(DOCS_JSON, JSON.stringify(DASHBOARD_DOCS_INBOX_FORWARDING, null, 2)),
        docsText(
          'Send that to `inboxes.create`. The answer has the address in `receivingAddress`. Set it as the forwarding address of your mailbox, once.',
        ),
        docsList(
          'Google sends a link to the new address before it forwards anything. That email arrives in the inbox as a thread: open it and follow the link.',
          'Microsoft 365 forwards to other organisations only where the administrator allows it, and in a new organisation it is off.',
          '`receiving` turns to `true` with the first email that comes through.',
          'People go on writing to the address they know, and answers leave from it. The address you forward to shows on no email and in no thread.',
          'What you still send from the old mailbox is not in the thread here.',
          'A forwarded email has `null` or `unknown` as its `senderCheck`, since your mailbox passes it on with a server of its own. It joins a thread by the emails it names and never by its subject alone.',
        ),
        docsText(
          '`forwarding` in `inboxes.update` turns it on for an inbox you have, and off. In the dashboard it is in the settings of the inbox. Off closes the address for good, and on again makes a new one.',
        ),
        docsNote(
          'The address has to be on a domain that receives. When there is none for it, you get `forwarding_off`. Then add a domain, such as `in.example.com`, and set it up to receive mail here. Nobody has to know about it. Where the service your own server sends through receives no mail at all, no domain can, and the answer says so.',
        ),
      ],
    },
    {
      id: 'threads',
      title: 'How emails become threads',
      blocks: [
        docsText(
          'An email joins the thread it answers. A mail program writes into an answer which emails it follows, and that decides. When an answer names none that the inbox knows, it joins the newest thread with the same subject and the same person, as long as `senderCheck` is `verified`. Anything else starts a thread of its own.',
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
              'What was judged to be spam when it arrived, mail from a sender you blocked, and what you report. More mail in such a thread stays there',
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
          `\`threads.get\` answers the thread itself, with the notes of your team and the ${DASHBOARD_THREAD_DRAFTS_SHOWN} newest drafts that wait in it. \`drafts\` counts all of them.`,
          'A file that was not kept has no link, and `reason` says why. When a virus is found in an email, none of its files are kept.',
          'Reading over the API leaves a thread unread. Set `read` with `threads.update` when it is dealt with. Opening a thread in the dashboard marks it as read, for your whole team.',
          'When the emails of a page are too long to answer together, the older ones come without their text, and `bodyReason` says so. Read such an email by itself, or ask for fewer at a time.',
        ),
      ],
    },
    {
      id: 'sender',
      title: 'Who wrote an email',
      blocks: [
        docsText(
          'Anybody can write any address into the From line of an email. So each email that arrives says in `senderCheck` whether that address really sent it.',
        ),
        docsTable(
          'What senderCheck says',
          ['Value', 'What it means'],
          [
            [
              coded(DASHBOARD_SENDER_CHECKS.VERIFIED),
              'The domain of the address vouches for the email, by DMARC or by SPF',
            ],
            [
              coded(DASHBOARD_SENDER_CHECKS.FAILED),
              'The email breaks the rules of that domain. Somebody else may have written it',
            ],
            [
              coded(DASHBOARD_SENDER_CHECKS.UNKNOWN),
              'The domain says neither, or a mailing list or a forwarder changed the email on its way',
            ],
            ['`null`', 'Nobody checked, as for a forwarded email. An email you sent has `null` too'],
          ],
        ),
        docsList(
          '`newcomer` is `true` when the sender was not in the thread before. Whoever gets an email of a thread can write into it, so it may be a colleague of your customer, or somebody the email was passed on to.',
          '`replyTo` can name another address than `from`, and an answer goes there. Look at it before you write something that only one person should read.',
          'A sender name that holds an email address is left out, so that a name never looks like somebody else\'s address.',
          'The dashboard marks an email that is not verified and one from somebody new in the thread, puts a warning above one that failed, and names the address an answer goes to when it is another one.',
        ),
        docsText(
          '<receiving>Received email</receiving> has the same field, whether its address has an inbox or not.',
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
        docsText(
          'The email you forward was written by somebody else and leaves in your name. So its scripts, style sheets and forms are left out, and whatever could cover your own words. A designed email can look plainer than it did.',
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
          `Up to ${DASHBOARD_THREAD_DRAFTS_MAX} drafts can wait in one thread. Send or delete one to make another.`,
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
      id: 'block',
      title: 'Block a sender',
      blocks: [
        docsText(
          'New mail from a sender you block goes to spam. It counts as unread nowhere, and the agent leaves it alone. Block an address, or a whole domain with an @ before it. Send this to `inboxes.update`:',
        ),
        docsCode(DOCS_JSON, JSON.stringify(DASHBOARD_DOCS_INBOX_BLOCKING, null, 2)),
        docsList(
          '`unblock` takes the same and lets a sender in again. `inboxes.get` lists who is blocked, in `blocked`.',
          'An address covers its tagged forms, so `offers@spam.example` blocks `offers+new@spam.example` too. A domain covers the ones below it.',
          'What is there already stays where it is. In the dashboard, Block sender is behind the three dots of a thread and moves that thread to spam as well. The settings of the inbox have the whole list.',
          'The email is received like any other: it is listed under Emails, its event is sent, and it counts toward your plan.',
          'It goes by the address in `from`, which anybody can make up. So it keeps a nuisance away, and stops nobody who tries hard.',
        ),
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
          'It writes no answer to an address that takes none, such as `noreply@`, to mail a machine sent by itself, to a sender whose check `failed`, or to somebody who comes into a thread that others began. Those wait for a person.',
          `It looks at up to ${DASHBOARD_MOST_AI_PER_DAY} emails a day for a workspace, and at ${DASHBOARD_FREE_AI_PER_DAY} on the free plan, counted from midnight in UTC. What comes after that waits for a person, and \`agent.pausedUntil\` in \`inboxes.get\` says when it goes on.`,
          `So that no stranger uses up your day, one address gets ${DASHBOARD_AGENT_SENDER_SHARE.said} of it at most, and all senders together whose check is \`failed\` or \`unknown\` get ${DASHBOARD_AGENT_UNSURE_SHARE.said}. Verified mail from a domain of your workspace, as from your own contact form, is held to neither.`,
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
            ['Blocked senders of an inbox', docsNumber(DASHBOARD_BLOCKED_MAX)],
            ['The name of an inbox or a label', `${DASHBOARD_INBOX_NAME_MAX} characters`],
            [
              'Instructions of an agent',
              `${docsNumber(DASHBOARD_INBOX_INSTRUCTIONS_MAX)} characters`,
            ],
            [
              'Emails the agents of a workspace look at',
              `Up to ${DASHBOARD_MOST_AI_PER_DAY} a day, ${DASHBOARD_FREE_AI_PER_DAY} on the free plan, ${DASHBOARD_AGENT_SENDER_SHARE.said} of them from one address`,
            ],
            [
              'Texts a workspace has written with `drafts.write`',
              `Up to ${DASHBOARD_MOST_AI_PER_DAY} a day, ${DASHBOARD_FREE_AI_PER_DAY} on the free plan, each asked for in ${docsNumber(DASHBOARD_WRITING_PROMPT_MAX)} characters`,
            ],
            [
              'Notes on a thread',
              `${DASHBOARD_NOTES_MAX}, of ${docsNumber(DASHBOARD_NOTE_MAX)} characters each`,
            ],
            ['Drafts that wait in a thread', `${DASHBOARD_THREAD_DRAFTS_MAX}`],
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
