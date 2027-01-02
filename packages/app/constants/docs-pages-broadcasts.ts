import {
  DOCS_JSON,
  DOCS_TS,
  docsCode,
  docsList,
  docsTable,
  docsText,
  docsWalkthrough,
} from '@/constants/docs'
import { docsExample } from '@/constants/docs-examples'
import { DOCS_HEADS } from '@/constants/docs-heads'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import { DOCS_SCENE_MARKS, DOCS_SCENES } from '@/constants/docs-scenes'
import { docsServerFrom, docsServerNext } from '@/constants/docs-server-release'
import {
  SITE_SERVER_CLOUDFLARE_VERSION,
  SITE_SERVER_WAITS_VERSION,
} from '@/constants/site-server-versions'
import { DASHBOARD_EMAIL_SEND_TITLE } from '@/constants/dashboard-mail-copy'
import type { DocsPage } from '@/types/interfaces/docs'
import {
  DASHBOARD_PREFERENCES_ALL,
  DASHBOARD_PREFERENCES_SAVE,
  DASHBOARD_UNSUBSCRIBE_LABEL,
  DASHBOARD_UNSUBSCRIBE_REASON_SEND,
} from '@repo/api/constants/dashboard-broadcasts'
import { DASHBOARD_UNSUBSCRIBE_PAGE } from '@repo/api/constants/dashboard-defaults'
import {
  DASHBOARD_CONTACT_AUDIENCES_MAX,
  DASHBOARD_UNSUBSCRIBE_REASONS,
} from '@repo/api/constants/dashboard-people'
import { valuesOf } from '@repo/api/constants/sets'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import {
  DOCS_SAMPLE_AUDIENCES_CREATE,
  DOCS_SAMPLE_AUDIENCES_JOIN,
} from '@/constants/docs-samples/audiences.generated'
import {
  DOCS_SAMPLE_BROADCASTS_CREATE,
  DOCS_SAMPLE_BROADCASTS_DUPLICATE,
  DOCS_SAMPLE_BROADCASTS_EDIT,
  DOCS_SAMPLE_BROADCASTS_SEND,
  DOCS_SAMPLE_BROADCASTS_TEST,
  DOCS_SAMPLE_BROADCASTS_UPDATE,
} from '@/constants/docs-samples/broadcasts.generated'
import {
  DOCS_SAMPLE_CONTACT_PROPERTIES_CREATE,
} from '@/constants/docs-samples/contact-properties.generated'
import {
  DOCS_SAMPLE_CONTACTS_CREATE,
  DOCS_SAMPLE_CONTACTS_GET,
  DOCS_SAMPLE_CONTACTS_UPDATE,
} from '@/constants/docs-samples/contacts.generated'
import { DOCS_SAMPLE_TOPICS_CREATE } from '@/constants/docs-samples/topics.generated'
import { DOCS_SAMPLE_WORKSPACE_UPDATE } from '@/constants/docs-samples/workspace.generated'

export const DOCS_UNSUBSCRIBE_PAGE_BODY: string = JSON.stringify(
  {
    unsubscribePage: {
      title: 'You are off the Acme list',
      message: 'You will get no more news from us.',
      button: 'Take me back',
      accent: '#111111',
      askReason: true,
      showLogo: true,
    },
  },
  null,
  2,
)

export const DOCS_UNSUBSCRIBE_REASONS: string = valuesOf(DASHBOARD_UNSUBSCRIBE_REASONS)
  .map((reason) => `\`${reason}\``)
  .join(', ')

export const DOCS_PAGE_BROADCASTS: DocsPage = {
  ...DOCS_HEADS.BROADCASTS,
  sections: [
    {
      id: 'dashboard',
      title: 'In the dashboard',
      blocks: [
        docsText('Five steps send a broadcast without code. Choose a step to see its screen.'),
        docsWalkthrough(
          'Send a broadcast in the dashboard',
          FEATURE_TONES.GREEN,
          {
            id: 'audience',
            title: 'Make an audience',
            text: 'Open Audiences in the sidebar, then press New audience or `N` and name it.',
            scene: DOCS_SCENES.AUDIENCES,
            mark: DOCS_SCENE_MARKS.NEW_AUDIENCE,
          },
          {
            id: 'contacts',
            title: 'Add contacts',
            text: 'Open the audience and press Add contact or `N`. To bring many people at once, import a CSV file from the menu beside the button.',
            scene: DOCS_SCENES.AUDIENCE,
            mark: DOCS_SCENE_MARKS.ADD_CONTACT,
          },
          {
            id: 'draft',
            title: 'Start a broadcast',
            text: 'Open Broadcasts and press New broadcast or `N`. Name it, choose the audience, start blank or from a ready-made design, and press Enter.',
            scene: DOCS_SCENES.BROADCAST_NEW,
            mark: DOCS_SCENE_MARKS.NEW_BROADCAST,
          },
          {
            id: 'test',
            title: 'Try it first',
            text: 'Write the message in the editor. Send test mails the draft to addresses you give, with "[Test]" before the subject.',
            scene: DOCS_SCENES.BROADCAST_STUDIO,
            mark: DOCS_SCENE_MARKS.TEST_BROADCAST,
          },
          {
            id: 'send',
            title: 'Send it',
            text: 'Press Send now, or Schedule to pick a time. It goes to everyone who is subscribed when it goes out.',
            scene: DOCS_SCENES.BROADCAST_STUDIO,
            mark: DOCS_SCENE_MARKS.SEND_BROADCAST,
          },
        ),
      ],
    },
    {
      id: 'audience',
      title: 'Make an audience',
      blocks: [
        docsText(
          `An audience is a group of contacts. A broadcast goes to one audience, and a contact can be in up to ${DASHBOARD_CONTACT_AUDIENCES_MAX}.`,
        ),
        docsExample(DOCS_SAMPLE_AUDIENCES_CREATE),
      ],
    },
    {
      id: 'contacts',
      title: 'Add contacts',
      blocks: [
        docsText(
          'A contact is a person of the workspace: an address, with a first and last name when you know them. The workspace holds an address once, so a second contact with it is refused with `contact_taken`. Name the audiences to put a new contact in with `audienceIds`.',
        ),
        docsExample(DOCS_SAMPLE_CONTACTS_CREATE),
        docsText(
          'Someone who is a contact already joins another audience with one call, by id or by address. Taking them out of an audience leaves them a contact.',
        ),
        docsExample(DOCS_SAMPLE_AUDIENCES_JOIN),
        docsText(
          'A contact is `subscribed` or `unsubscribed`, in every audience at once. Only subscribed contacts get a broadcast. A plan allows a number of contacts, counted once each however many audiences they are in, and one more is refused with `contact_limit`.',
        ),
        docsExample(DOCS_SAMPLE_CONTACTS_GET),
      ],
    },
    {
      id: 'properties',
      title: 'What you know about a contact',
      blocks: [
        docsText(
          'A contact holds `properties`: values of your own by name, such as a plan. Give a property a type (`string`, `number` or `boolean`) and a fallback and it is checked from then on: a value of another type is refused, and `{{plan}}` in a broadcast or in the email of an <automations>automation</automations> is filled with the value of each contact, or with the fallback for a contact who has none.',
        ),
        docsExample(DOCS_SAMPLE_CONTACT_PROPERTIES_CREATE),
        docsText('A key you never defined still works: it takes any value and has no fallback.'),
        docsWalkthrough(
          'Define a property in the dashboard',
          FEATURE_TONES.GREEN,
          {
            id: 'open',
            title: 'Open the properties',
            text: 'Open Audiences, then Properties, and press New property.',
            scene: DOCS_SCENES.PROPERTIES,
            mark: DOCS_SCENE_MARKS.NEW_PROPERTY,
          },
          {
            id: 'define',
            title: 'Give it a key and a type',
            text: 'Type the key, choose a type and give a fallback for contacts that hold no value. The key and the type cannot change later.',
            scene: DOCS_SCENES.PROPERTY_NEW,
            mark: DOCS_SCENE_MARKS.CREATE_FIELDS,
          },
          {
            id: 'create',
            title: 'Create it',
            text: 'Press Enter. From then on a broadcast or an automation can fill it in for each contact.',
            scene: DOCS_SCENES.PROPERTY_NEW,
            mark: DOCS_SCENE_MARKS.CREATE_SUBMIT,
          },
        ),
      ],
    },
    {
      id: 'topics',
      title: 'Let readers choose',
      blocks: [
        docsText(
          'A topic is a kind of mail a reader can say yes or no to, such as product news. `defaultSubscription` says what holds for someone who never chose: `opt_in`, they get it, or `opt_out`, they only get it after they say yes. It cannot change later. `visibility` is `public`, shown to every reader on the unsubscribe page, or `private`, shown only to a reader who chose it.',
        ),
        docsExample(DOCS_SAMPLE_TOPICS_CREATE),
        docsWalkthrough(
          'Make a topic and send on it in the dashboard',
          FEATURE_TONES.GREEN,
          {
            id: 'open',
            title: 'Open the topics',
            text: 'Open Audiences, then Topics, and press New topic.',
            scene: DOCS_SCENES.TOPICS,
            mark: DOCS_SCENE_MARKS.NEW_TOPIC,
          },
          {
            id: 'name',
            title: 'Name it',
            text: 'Give it a name readers will know, say what it is about, and choose who gets it before they choose.',
            scene: DOCS_SCENES.TOPIC_NEW,
            mark: DOCS_SCENE_MARKS.CREATE_FIELDS,
          },
          {
            id: 'create',
            title: 'Create it',
            text: 'Press Enter. A broadcast chooses its topic in its editor, and its unsubscribe link then takes a reader out of that topic only.',
            scene: DOCS_SCENES.TOPIC_NEW,
            mark: DOCS_SCENE_MARKS.CREATE_SUBMIT,
          },
          {
            id: 'email',
            title: 'Send an email on it',
            get text() {
              return `In ${DASHBOARD_EMAIL_SEND_TITLE()}, open More options and choose the topic. The email goes only to the people who get it.`
            },
            scene: DOCS_SCENES.EMAIL_SEND_TOPIC,
            mark: DOCS_SCENE_MARKS.EMAIL_TOPIC,
          },
          {
            id: 'sent',
            title: 'See it on the email',
            text: 'The page of the email names its topic. When somebody it was for does not get the topic, its first event says who was left out.',
            scene: DOCS_SCENES.EMAIL_TOPIC,
            mark: DOCS_SCENE_MARKS.EMAIL_FACTS,
          },
          {
            id: 'automation',
            title: 'Use it in an automation',
            text: 'Choose it on the email step of an automation. A person who does not get the topic is skipped at that step, and the run goes on.',
            scene: DOCS_SCENES.AUTOMATION_EMAIL_STEP,
            mark: DOCS_SCENE_MARKS.STEP_TOPIC,
          },
        ),
        docsText(
          'Give a broadcast a `topicId` and it only reaches the subscribed contacts of its audience who get that topic. Its unsubscribe link then takes a reader out of the topic and not out of everything, and the page behind the link lists the topics with a tick each. What one contact chose is `topics` on the contact.',
        ),
        docsExample(DOCS_SAMPLE_CONTACTS_UPDATE),
        docsText(
          'A topic is not for broadcasts alone. <sending>One email</sending> takes `topicId` as well, and so does the email step of an <automations>automation</automations>. Each writes only to the people who get the topic.',
        ),
        docsText(
          'A topic cannot be deleted while something still sends on it: a broadcast that has not been sent yet, an email that waits for its time, or a step of an automation, in the copy you edit or in the published one. The answer is `topic_in_use`.',
        ),
      ],
    },
    {
      id: 'write',
      title: 'Write the broadcast',
      blocks: [
        docsText(
          'A broadcast starts as a draft: a name, an audience, a sender, a subject and a body, and a reply address when replies should not go to the sender. A broadcast with no reply address of its own gets the default of the workspace. Nothing is sent until you send it.',
        ),
        docsExample(DOCS_SAMPLE_BROADCASTS_CREATE),
        docsText('These variables are filled in for each contact.'),
        docsTable(
          'The variables of a broadcast',
          ['Variable', 'Filled with'],
          [
            ['`{{first_name}}`', 'The first name of the contact.'],
            ['`{{last_name}}`', 'The last name of the contact.'],
            ['`{{email}}`', 'The address of the contact.'],
            ['`{{unsubscribe_url}}`', 'The unsubscribe link of this contact.'],
            ['`{{plan}}`', 'A property of the contact, or its fallback.'],
          ],
        ),
        docsText(
          'What a contact wrote is escaped before it goes into the HTML. When the body has no `{{unsubscribe_url}}`, an unsubscribe link is added at the end. Every copy also carries `List-Unsubscribe` and `List-Unsubscribe-Post`, so a mail app can unsubscribe the reader in one click.',
        ),
        docsText(
          'A broadcast counts the opens and the clicks of its messages unless you switch them off: `openTracking` and `clickTracking` on `broadcasts.create` and `broadcasts.update`, or the two switches in its editor. It does not follow the switches of its domain, a test of it follows its own, and its page says what it counts.',
        ),
        docsText(
          'A draft or a scheduled broadcast can still be changed. To stop a scheduled one, delete it with `broadcasts.remove`.',
        ),
        docsExample(DOCS_SAMPLE_BROADCASTS_UPDATE),
      ],
    },
    {
      id: 'design',
      title: 'Build it from blocks',
      blocks: [
        docsText(
          'A broadcast does not have to be written as HTML. Give `design` in place of `html` and `text`, and both are made from it, with markup that mail apps accept. It is the design a template takes: a `body` of blocks, a `style` and `dark` colours for the whole message, its `css`, a `preview` and the `fonts` it loads. <templates>Templates</templates> shows one and lists the blocks.',
        ),
        docsList(
          'The variables of a broadcast stand anywhere in the `text` of a block. In `href` and `src` a variable has to be the whole value.',
          'For an unsubscribe link of your own, give a `Link` or a `Button` the `href` `{{unsubscribe_url}}`. Without one, a link is added at the end of the message.',
          '`html` and `text` belong to the design from then on. Sending one of them to a broadcast built from blocks is refused with `broadcast_designed`. Send `design` again to change it, or `design: null` to turn it into a broadcast written as HTML, which keeps the HTML and the plain text it has.',
          'A design with no blocks is not sent: `broadcasts.send` answers `email_no_body`.',
        ),
        docsText(
          'To change a part of the design, send what to change in place of the whole design. `broadcasts.edit` takes the operations of `templates.edit`, which <templates>Templates</templates> lists, and runs them in order on the design that is saved. Each one names a block by its `id`.',
        ),
        docsExample(DOCS_SAMPLE_BROADCASTS_EDIT),
        docsList(
          'The answer is the broadcast, with the HTML and the plain text made again. Its audience, its recipients and its schedule stay as they are, so a scheduled broadcast goes out at its time with the changed design.',
          'When one operation is refused nothing is saved, and the message names it by its place in the list, such as `operations.1.id`.',
          '`broadcast_written`: the broadcast is written as HTML. Give it a `design` with `broadcasts.update` first.',
          '`broadcast_sent`: it is sending or was sent, so its design cannot change any more.',
        ),
      ],
    },
    {
      id: 'starters',
      title: 'Start from a ready-made design',
      blocks: [
        docsText(
          'A broadcast can begin with one of the ready-made templates that <templates>Templates</templates> lists and shows. Give its id as `starter`, and a `style` when you do not want its default look.',
        ),
        docsCode(DOCS_TS, DOCS_INDEX.snippets.broadcastStarter),
        docsText(
          'The broadcast gets the blocks of the starter, with their colours for dark mode, and its subject unless you give one of your own. A broadcast holds no defaults, so what the starter leaves open is written out when the broadcast is made.',
        ),
        docsList(
          'A variable with a default becomes that default, in the blocks and in the subject.',
          'A variable with no default becomes its label, such as "Your name", for you to replace. A link or a picture with no default gets an example address to replace.',
          'The names a broadcast fills for each contact stay variables: `{{first_name}}`, `{{last_name}}`, `{{email}}`, `{{unsubscribe_url}}` and the keys of your contact properties.',
          '`starter` stands in place of `design`, `html` and `text`, and `style` goes with `starter` only. A request that breaks either rule, or names an id or a style that does not exist, is refused by the name of the field.',
        ),
        docsText(
          'From there it is a broadcast built from blocks like any other: change it in the editor, send a new `design`, or change single blocks with `broadcasts.edit`.',
        ),
      ],
    },
    {
      id: 'test',
      title: 'Try it first',
      blocks: [
        docsText(
          'A test sends the draft to addresses you give, with "[Test]" before the subject, and leaves the broadcast as it is. It is one email to every address you give, filled in for the first: with the name and unsubscribe link of that contact when it is one of the audience, and with the names empty when it is not. The draft needs a sender, a subject and a message.',
        ),
        docsExample(DOCS_SAMPLE_BROADCASTS_TEST),
        docsText(
          'A copy of a broadcast is a new draft with the same audience, sender, subject and message. It works on one that was already sent, which is how you send it again.',
        ),
        docsExample(DOCS_SAMPLE_BROADCASTS_DUPLICATE),
      ],
    },
    {
      id: 'send',
      title: 'Send it',
      blocks: [
        docsText(
          'Send the broadcast now, or give `scheduledAt` to start at a later time. It goes to everyone who is subscribed when it goes out. Someone who joins the audience while a large broadcast is on its way may not get it. The domain of its sender has to be verified in your workspace at that time too. When it is not, the broadcast waits up to a day for it, with `sender` as its `pausedReason`, and then the readers who are left count in `failed`. When the domain is gone, they count there at once.',
        ),
        docsExample(DOCS_SAMPLE_BROADCASTS_SEND),
        docsList(
          'A large broadcast goes out in parts. Its status is `sending` until the last part is out, then `sent`.',
          '`recipients` is how many contacts are subscribed to its audience until it sends, and then how many copies were handed over. `delivered` is how many copies were delivered, and `failed` how many could not be sent. `failedDetail` says why the last of those could not.',
          'A copy the platform does not take is tried again at the end, for up to a day, and holds up nobody else. After that it counts in `failed`.',
          '`email_no_subject` and `email_no_body`: the broadcast has no subject yet, or no message.',
          '`broadcast_empty`: nobody is subscribed to the audience.',
          `\`broadcasts_off\`: a server of your own sends through a service that takes no broadcasts, as <cloudflareEmail>Cloudflare Email</cloudflareEmail> does. A broadcast that was scheduled before waits. The server can change its way only once its domains are removed, and a waiting broadcast whose domain is gone counts every reader in \`failed\`. So copy it before the change, and send the copy once its domain is verified again.${docsServerNext(SITE_SERVER_CLOUDFLARE_VERSION)}`,
          '`broadcast_past`: `scheduledAt` is not in the future.',
          '`email_limit`: the audience is larger than what is left of the month, and sending stops where that ends. On the free plan, and while an invoice for extra emails is not paid, that is the number of the plan. Where a workspace set a <limits>ceiling</limits> for its extra emails, it is the number of the plan and what the ceiling still leaves. Otherwise a paid plan sends on, and the emails past its number are extra ones.',
          'Where sending stops, a broadcast that runs out of emails while it goes out sends what still fits and waits. Its status stays `sending`, and `pausedReason` is `limit`. It goes on by itself when the count of the month starts again, or at once when the workspace moves to a larger plan, pays that invoice or raises that ceiling.',
          `${docsServerFrom(SITE_SERVER_WAITS_VERSION)}, a broadcast waits the same way while <openemail>OpenEmail</openemail> or <amazonSes>Amazon SES</amazonSes> takes nothing from a server of your own, as at the limit of a day or while your account at Amazon is still <amazonSandbox>in the sandbox</amazonSandbox>. \`pausedReason\` is then \`service\`, \`pausedDetail\` holds what the service said, and it goes on by itself.`,
          '`broadcast_sent`: it has already been sent, so it cannot be sent or changed again.',
        ),
      ],
    },
    {
      id: 'unsubscribe',
      title: 'Unsubscribing',
      blocks: [
        docsText(
          'The unsubscribe link opens a page of yours on the API, where the reader confirms. The contact then becomes `unsubscribed` and gets no more broadcasts.',
        ),
        docsText('Choose a step to see what the reader sees.'),
        docsWalkthrough(
          'What a reader sees after the unsubscribe link',
          FEATURE_TONES.GREEN,
          {
            id: 'ask',
            title: 'The page asks first',
            text: `The link opens a page that asks before anything changes, because mail scanners open every link in a message. ${DASHBOARD_UNSUBSCRIBE_LABEL} confirms.`,
            scene: DOCS_SCENES.UNSUBSCRIBE_ASK,
            mark: DOCS_SCENE_MARKS.UNSUBSCRIBE_CONFIRM,
          },
          {
            id: 'done',
            title: 'The reader is out',
            text: 'The contact is unsubscribed and gets no more broadcasts. The page shows the title and the message the workspace set under Settings, Unsubscribe page.',
            scene: DOCS_SCENES.UNSUBSCRIBE_DONE,
            mark: DOCS_SCENE_MARKS.UNSUBSCRIBE_DONE,
          },
          {
            id: 'reason',
            title: 'The page asks why',
            text: `The reader may pick a reason. ${DASHBOARD_UNSUBSCRIBE_REASON_SEND} keeps it on the contact as \`unsubscribeReason\`: ${DOCS_UNSUBSCRIBE_REASONS}. A reader who answers nothing, and one who leaves from a mail app or through the API, has \`null\`.`,
            scene: DOCS_SCENES.UNSUBSCRIBE_DONE,
            mark: DOCS_SCENE_MARKS.UNSUBSCRIBE_REASON,
          },
          {
            id: 'again',
            title: 'And lets the reader come back',
            text: `${DASHBOARD_UNSUBSCRIBE_PAGE.button} subscribes the contact again: an automation that starts on \`contact.subscribed\` runs, and webhooks get \`contact.updated\`. Their topics stay as they were, the reason is cleared, and the page offers ${DASHBOARD_UNSUBSCRIBE_LABEL} once more.`,
            scene: DOCS_SCENES.UNSUBSCRIBE_DONE,
            mark: DOCS_SCENE_MARKS.UNSUBSCRIBE_AGAIN,
          },
          {
            id: 'topics',
            title: 'With topics, the reader chooses',
            text: `Once the workspace has topics, the page lists them instead, each with a tick: the public ones, the one the mail was sent on and the ones the reader chose before. ${DASHBOARD_PREFERENCES_SAVE} keeps what is ticked.`,
            scene: DOCS_SCENES.UNSUBSCRIBE_TOPICS,
            mark: DOCS_SCENE_MARKS.UNSUBSCRIBE_TOPICS,
          },
          {
            id: 'all',
            title: 'Or leaves everything',
            text: `${DASHBOARD_PREFERENCES_ALL} unsubscribes the contact from every broadcast, as the page without topics does.`,
            scene: DOCS_SCENES.UNSUBSCRIBE_TOPICS,
            mark: DOCS_SCENE_MARKS.UNSUBSCRIBE_ALL,
          },
        ),
        docsText(
          'Every page behind the link shows the picture and the name of the workspace at the top while `showLogo` is on, paints its buttons in `accent`, and ends with "Sent by" and the name of the workspace. The page after unsubscribing has the `title` and the `message`, asks for a reason while `askReason` is on, and has a button with the words of `button` unless it is empty. `workspace.get` shows them as `unsubscribePage`, and `workspace.update` changes them.',
        ),
        docsExample(DOCS_SAMPLE_WORKSPACE_UPDATE),
        docsText('To change the page, the body of that request holds every field of it:'),
        docsCode(DOCS_JSON, DOCS_UNSUBSCRIBE_PAGE_BODY),
      ],
    },
  ],
}
