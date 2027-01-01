import { DOCS_TS, docsCode, docsList, docsNote, docsText, docsWalkthrough } from '@/constants/docs'
import { docsAnswer, docsExample } from '@/constants/docs-examples'
import { DOCS_HEADS } from '@/constants/docs-heads'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import { DOCS_SCENE_MARKS, DOCS_SCENES } from '@/constants/docs-scenes'
import type { DocsPage } from '@/types/interfaces/docs'
import {
  DASHBOARD_DESIGN_FONTS_MAX,
  DASHBOARD_DESIGN_HTML_MAX,
  DASHBOARD_DESIGN_OPERATIONS_MAX,
  DASHBOARD_DESIGN_PHONE_BREAKPOINT,
} from '@repo/api/constants/dashboard-design'
import {
  DASHBOARD_STARTER_STYLE_DESCRIPTIONS,
  DASHBOARD_STARTER_STYLE_ORDER,
} from '@repo/api/constants/dashboard-starter-kit'
import {
  DASHBOARD_HOSTED_FONT_WEIGHTS,
  DASHBOARD_HOSTED_FONTS,
  DASHBOARD_IMAGE_ATTEMPTS_MAX,
  DASHBOARD_IMAGE_MAX_MEGABYTES,
  DASHBOARD_IMAGES_PER_SAVE,
} from '@repo/api/constants/dashboard-images'
import {
  DASHBOARD_STARTER_SOURCE_REACT_OLDER_PACKAGE,
  DASHBOARD_STARTER_SOURCE_REACT_PACKAGE,
} from '@repo/api/constants/dashboard-starter-source'
import { PRODUCT_APP_HOST } from '@repo/api/constants/product-config'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import {
  DOCS_SAMPLE_IMAGES_ADD,
  DOCS_SAMPLE_IMAGES_LIST,
  DOCS_SAMPLE_IMAGES_REMOVE,
  DOCS_SAMPLE_IMAGES_UPLOAD,
} from '@/constants/docs-samples/images.generated'
import {
  DOCS_SAMPLE_TEMPLATES_CREATE,
  DOCS_SAMPLE_TEMPLATES_DUPLICATE,
  DOCS_SAMPLE_TEMPLATES_EDIT,
  DOCS_SAMPLE_TEMPLATES_PUBLISH,
  DOCS_SAMPLE_TEMPLATES_RENDER,
  DOCS_SAMPLE_TEMPLATES_RESTORE,
  DOCS_SAMPLE_TEMPLATES_STARTER,
  DOCS_SAMPLE_TEMPLATES_STARTERS,
  DOCS_SAMPLE_TEMPLATES_TEST,
  DOCS_SAMPLE_TEMPLATES_UPDATE,
  DOCS_SAMPLE_TEMPLATES_VERSION,
  DOCS_SAMPLE_TEMPLATES_VERSIONS,
} from '@/constants/docs-samples/templates.generated'

export const DOCS_STARTER_STYLES: string[] = DASHBOARD_STARTER_STYLE_ORDER.map(
  (style) => `\`${style}\`: ${DASHBOARD_STARTER_STYLE_DESCRIPTIONS[style]}`,
)

export const DOCS_PAGE_TEMPLATES: DocsPage = {
  ...DOCS_HEADS.TEMPLATES,
  sections: [
    {
      id: 'dashboard',
      title: 'In the dashboard',
      blocks: [
        docsText('Three steps make a template without code. Choose a step to see its screen.'),
        docsWalkthrough(
          'Make a template in the dashboard',
          FEATURE_TONES.AMBER,
          {
            id: 'open',
            title: 'Open Templates',
            text: 'Open Templates in the sidebar, then press New template or `N`. Name it, and start blank or from a ready-made design.',
            scene: DOCS_SCENES.TEMPLATES,
            mark: DOCS_SCENE_MARKS.NEW_TEMPLATE,
          },
          {
            id: 'test',
            title: 'Send a test',
            text: 'The template opens in its editor, and what you change is saved as you go. Press Send test to mail it to yourself as it is saved now, with "[Test]" before the subject.',
            scene: DOCS_SCENES.TEMPLATE_STUDIO,
            mark: DOCS_SCENE_MARKS.TEST_TEMPLATE,
          },
          {
            id: 'publish',
            title: 'Publish it',
            text: 'Press Publish. A draft cannot be sent, and emails use the published version until you publish again.',
            scene: DOCS_SCENES.TEMPLATE_STUDIO,
            mark: DOCS_SCENE_MARKS.PUBLISH_TEMPLATE,
          },
        ),
      ],
    },
    {
      id: 'write',
      title: 'Write a template',
      blocks: [
        docsText(
          'A template has a name, a subject and HTML, and can have a plain text version for mail apps that show no HTML. `{{NAME}}` marks a variable in any of the three. A name is letters, digits and `_`, and does not start with a digit.',
        ),
        docsExample(DOCS_SAMPLE_TEMPLATES_CREATE),
        docsText(
          'The answer lists the variables that were found, and an `alias`: a short name of your own to send with in place of the id. Without one it is made from the name.',
        ),
        docsAnswer(DOCS_SAMPLE_TEMPLATES_CREATE),
      ],
    },
    {
      id: 'design',
      title: 'Build it from blocks',
      blocks: [
        docsText(
          'A template does not have to be written as HTML. Give `design` in place of `html`, and the HTML and the plain text are made from it, with markup that mail apps accept. A design has a `body` of blocks, a `style` for the whole message and a `preview`, the line shown beside the subject. The blocks are React Email components, and a component of your own can be rendered with React Email and sent as `html`.',
        ),
        docsText(
          `A design also takes \`dark\`, the colours for a reader in dark mode, and \`css\` of your own, which reaches a block by its \`className\`. A block takes \`dark\` too, and \`phone\`, its style on a screen up to ${DASHBOARD_DESIGN_PHONE_BREAKPOINT} pixels wide.`,
        ),
        docsCode(DOCS_TS, DOCS_INDEX.snippets.templateDesign),
        docsList(
          '`Section`, `Row`, `Column` and `Container` hold other blocks in `children`. A `Row` takes `Column` blocks only, and a `Column` sits in a `Row` only.',
          '`Text`, `Heading`, `Button`, `Link`, `Markdown`, `CodeBlock` and `CodeInline` hold `text`. `Img` shows a picture and `Hr` draws a line.',
          `\`Html\` holds markup of your own in \`text\`, up to ${DASHBOARD_DESIGN_HTML_MAX.toLocaleString('en')} characters. It goes into the email as you wrote it.`,
          '`style` takes CSS by property name, such as `fontSize` or `backgroundColor`. Only properties that work in mail are taken.',
          'A variable can stand anywhere in `text`. In `href` and `src` it has to be the whole value, and what fills it has to be a full address: anything else is sent as `#`.',
          'Every block gets an `id`. You can set your own to find a block again.',
        ),
        docsText(
          '`html` and `text` belong to the design from then on. Sending one of them to a template built from blocks is refused with `template_designed`. Send `design` again to change it, or `design: null` to turn it into a template written as HTML, which keeps the HTML it has.',
        ),
        docsText(
          'To change a part of a design, send what to change in place of the whole design. `templates.edit` takes a list of operations and runs them in order on the design that is saved. Each one names a block by its `id`.',
        ),
        docsExample(DOCS_SAMPLE_TEMPLATES_EDIT),
        docsList(
          '`insert` adds `block` under `parent`, or at the top level without one, at `index` or at the end.',
          '`update` changes the fields in `set`, and merges `style`, `phone` and `dark` into those of the block. `null` takes a field or a property off.',
          '`move` puts a block under `parent` at `index`. `remove` takes one out with everything inside it, and `duplicate` copies one right after itself with new ids.',
          '`page` changes the `style`, the `dark` colours, the `preview`, the `fonts` or the `css` of the whole message.',
        ),
        docsText(
          `One request takes up to ${DASHBOARD_DESIGN_OPERATIONS_MAX} operations. The design has to hold after each one, by the rules a whole design follows. When one is refused nothing is saved, and the message names it by its place in the list, such as \`operations.2.id\`. The answer is the template, with the HTML and the plain text made again.`,
        ),
        docsText(
          'A design can load web fonts, and every one of them comes from us: a font we host, a file you upload, or a file at an address of yours, which is copied like an image before mail links it. List it in `fonts`: its `family`, the address of the file in `url`, its `format` and a `fallback`, the fonts to use where yours does not load. A block or the page uses the font by naming its family in `fontFamily`.',
        ),
        docsList(
          `We host ${DASHBOARD_HOSTED_FONTS.map((font) => font.family).join(', ')}, each one variable \`woff2\` file under \`/fonts/\` on the address of the dashboard, such as \`https://${PRODUCT_APP_HOST}/fonts/${DASHBOARD_HOSTED_FONTS[0]?.file ?? ''}\`. A server of your own serves the same files at its own address.`,
          '`url` is a full `https` address. Upload a font file to get one of ours, or give your own. A variable is not taken there.',
          '`format` is `woff2`, `woff`, `truetype` or `opentype`.',
          `\`weight\` and \`style\` say what the file holds: a weight from 100 to 900 in hundreds, \`normal\` or \`bold\`, or for a variable file the lightest and the heaviest it draws, such as \`${DASHBOARD_HOSTED_FONT_WEIGHTS}\`, and \`normal\` or \`italic\`. List a family once for each file, up to ${DASHBOARD_DESIGN_FONTS_MAX} fonts in a design.`,
          'Many mail apps load no web fonts. They show the fallback, so pick one that sits close to your font.',
        ),
        docsText(
          'To see what a design makes without saving anything, render it. A variable you give a value is filled in, and the rest stay as written. The design in this example lists a font, so the answer has its `@font-face` rule in the head and the fallback after the family.',
        ),
        docsExample(DOCS_SAMPLE_TEMPLATES_RENDER),
        docsAnswer(DOCS_SAMPLE_TEMPLATES_RENDER),
      ],
    },
    {
      id: 'starters',
      title: 'Start from a ready-made template',
      blocks: [
        docsText(
          'You do not have to begin with an empty page. There are ready-made templates, called starters, for the mail most products send: sign-in codes, receipts, shipping notices, invitations, reminders and more. Each one is built from blocks. List them, by `category` or with a text in `q`.',
        ),
        docsExample(DOCS_SAMPLE_TEMPLATES_STARTERS),
        docsText(
          'In the list a starter has an `id`, what it is for, the `subject` it starts with and the `styles` it can be drawn in.',
        ),
        docsText(
          'A style is a look: the same words and the same blocks, in other colours and type. To see a starter before you use it, ask for it in a style. The answer has its `variables`, its `design`, its `defaults` and the `html` and `text` it makes with the defaults filled in. A variable with a `default` is filled with it until a send gives a value of its own. One whose `default` is `null` has to come with every send. Nothing is saved.',
        ),
        docsExample(DOCS_SAMPLE_TEMPLATES_STARTER),
        docsList(...DOCS_STARTER_STYLES),
        docsText(
          'Every style has colours for dark mode as well. A reader whose mail app is set to dark gets a dark page and card with light text, while a button in a colour of its own and a picture stay as they are. The style `dark` looks the same either way. A template or a broadcast made from a starter before December 11, 2026 keeps the design it was made with, which has no dark colours.',
        ),
        docsText(
          'To make a template from one, give its id as `starter` when you create the template, and a `style` when you do not want its default one.',
        ),
        docsCode(DOCS_TS, DOCS_INDEX.snippets.templateStarter),
        docsText(
          'The template gets the blocks of the starter, its subject and the defaults of its variables. From there it is a template built from blocks like any other: change it with `templates.update` or `templates.edit`, then publish it. A `subject` or `defaults` of your own take the place of the ones of the starter.',
        ),
        docsList(
          '`starter` stands in place of `design`, `html` and `text`. Sending one of them with it is refused, and the message names `starter`.',
          '`style` goes with `starter` only, and an id or a style that does not exist is refused the same way, by name.',
          'A starter written for a mailing list ends with an unsubscribe link whose address is `{{unsubscribe_url}}`. That is the name a broadcast fills in for each contact, and so does an email sent with a `topicId`. Sent without a topic, it needs a value.',
          'A <broadcasts>broadcast</broadcasts> can start from a starter too, with the same `starter` and `style`.',
        ),
      ],
    },
    {
      id: 'gallery',
      title: 'Copy one without an account',
      blocks: [
        docsText(
          'Every starter has a page in the <gallery>gallery</gallery> with its HTML, its <reactEmail>React Email</reactEmail> component and its plain text, in each style. Copy the code or save it as a file, and send it with whatever you use.',
        ),
        docsText(
          'In the HTML and the text a variable stays in its place as `{{NAME}}`, for your own code to fill. A picture is a variable too, such as `{{heroImage}}`: give it the address of a file you host. So a copy loads nothing from us or from anybody else, and the gallery shows a grey box where a picture goes.',
        ),
        docsList(
          `The component is the default export of a \`.tsx\` file and imports from \`${DASHBOARD_STARTER_SOURCE_REACT_PACKAGE}\`, version 6. In an older project take the same names from \`${DASHBOARD_STARTER_SOURCE_REACT_OLDER_PACKAGE}\`.`,
          'Each variable is a prop, a string, and `PreviewProps` holds a sample value for every one.',
          'The starters are part of the API, which is under the MIT licence, so you may change the code and use it in paid work.',
        ),
      ],
    },
    {
      id: 'images',
      title: 'Images and fonts are copied',
      blocks: [
        docsText(
          'An email links its images and fonts by address, and a file stops showing once that address moves or goes away, while the site that serves it sees everyone who opens your email. So a copy is kept of every image and font of a template, a broadcast or the email of an automation, and the email that goes out links only the copy. The editor shows the copies too. What you saved keeps the address you gave.',
        ),
        docsList(
          `A copy is made of a PNG, JPEG, GIF or WebP image, or a WOFF2, WOFF, TrueType or OpenType font, of up to ${DASHBOARD_IMAGE_MAX_MEGABYTES} MB at a public \`https\` address: the \`src\` of an \`Img\` block or an \`<img>\` tag, a \`background\` attribute, the background image of a block, an image named in CSS, in a \`style\` attribute, a \`<style>\` element, custom code or the \`css\` of a design, and the \`url\` of a font in the \`fonts\` of a design or an \`@font-face\` rule. A \`data:\` address, a variable and an address that is not public are left as they are, and an SVG is not copied, because most mail apps do not show it: it ends \`failed\`, and emails leave it out.`,
          `Saving fetches nothing. A new address is noted as \`pending\`, up to ${DASHBOARD_IMAGES_PER_SAVE} for one save, and copied within about a minute. An email sent before that copies it on its way out.`,
          `A copy that cannot be made is tried ${DASHBOARD_IMAGE_ATTEMPTS_MAX} times. After that the file is \`failed\`, with the \`reason\` in words, and emails leave it out: an image loses its address, so a mail app shows its \`alt\` text, and a font gives way to its fallback.`,
          'A copy counts toward the storage of your plan. Once the storage is full a file fails at once, and `images.upload` is refused with `storage_full`.',
          'HTML a program sends itself with `emails.send` is not searched for images: an address in it is linked as it is, unless the workspace already holds a copy of it, which is linked instead, or tried and could not copy it, which is left out.',
        ),
        docsText(
          'To have the copy at once, add the image yourself. The answer has the address of the copy in `url`. The same address a second time answers with the copy that is there, and an image that failed is tried again.',
        ),
        docsExample(DOCS_SAMPLE_IMAGES_ADD),
        docsAnswer(DOCS_SAMPLE_IMAGES_ADD),
        docsText(
          'The list shows what was copied and what was not, images and fonts alike. `status` and `kind` narrow it.',
        ),
        docsExample(DOCS_SAMPLE_IMAGES_LIST),
        docsText(
          'Deleting an image deletes its copy, so emails that were already sent stop showing it, an hour later at most. An image that a template, a broadcast or an automation still uses is copied again the next time that one is saved.',
        ),
        docsExample(DOCS_SAMPLE_IMAGES_REMOVE),
        docsText(
          `An image or a font from your computer can be uploaded instead, in the same formats and up to the same size: send its name and the file in Base64. The answer has the address to write in your email, or in the \`url\` of a font, in \`url\`. The editor in the dashboard does more before it uploads an image: it turns an SVG into a PNG, makes a picture over ${DASHBOARD_IMAGE_MAX_MEGABYTES} MB smaller, and takes files dropped on its Images dialog.`,
        ),
        docsExample(DOCS_SAMPLE_IMAGES_UPLOAD),
        docsNote(
          'Every workspace copies its images and fonts: since 2026-12-12 there is no switch to turn it off. `hostImages` on `workspace.update` is kept for programs written before then, and it changes nothing.',
        ),
      ],
    },
    {
      id: 'defaults',
      title: 'Give it a sender and defaults',
      blocks: [
        docsText(
          'A template can hold what its emails have in common, so a send does not have to repeat it.',
        ),
        docsList(
          '`from`: the sender of an email built from it, when the send names none.',
          '`replyTo`: the address replies go to, when the send names none. Empty leaves it to the default of the workspace.',
          '`defaults`: a value for a variable, by name, used when a send gives none for it.',
          '`text`: the plain text version. A send that gives its own `text` replaces it.',
        ),
        docsExample(DOCS_SAMPLE_TEMPLATES_UPDATE),
        docsText(
          'They are part of the version: a change to one is sent after you publish again, like a change to the HTML.',
        ),
      ],
    },
    {
      id: 'test',
      title: 'Send a test',
      blocks: [
        docsText(
          'A test sends the template as it is saved now, published or not, with "[Test]" before the subject. A variable takes the value you give, then its default, and stays in the message as `{{NAME}}` when it has neither. It needs a sender, given with the test or saved on the template, a subject and a message, and it is a real email that counts as one.',
        ),
        docsExample(DOCS_SAMPLE_TEMPLATES_TEST),
        docsText('To start a new template from an old one, copy it. The copy is a draft with a free alias.'),
        docsExample(DOCS_SAMPLE_TEMPLATES_DUPLICATE),
      ],
    },
    {
      id: 'publish',
      title: 'Publish it',
      blocks: [
        docsText(
          'A new template is a `draft` and cannot be sent. Publishing makes the version you saved the one that is sent.',
        ),
        docsExample(DOCS_SAMPLE_TEMPLATES_PUBLISH),
        docsText(
          'You can keep editing after that. Emails use the published version until you publish again, and `changed` is `true` while the saved version is newer than the published one.',
        ),
      ],
    },
    {
      id: 'versions',
      title: 'Versions',
      blocks: [
        docsText(
          'Every publish that changes something is kept as a version, numbered from 1, and `version` on the template says how many there were. The last 50 are kept. Publishing what is already published makes no new version.',
        ),
        docsExample(DOCS_SAMPLE_TEMPLATES_VERSIONS),
        docsText(
          '`live` marks the version emails are built from now. One version comes back with everything it holds: the subject, the HTML, the plain text, the sender, the reply address and the defaults.',
        ),
        docsExample(DOCS_SAMPLE_TEMPLATES_VERSION),
        docsText(
          'Restoring a version copies it into the version you edit. What is sent stays as it is until you publish again, so you can look at it, change it or send a test first.',
        ),
        docsExample(DOCS_SAMPLE_TEMPLATES_RESTORE),
        docsWalkthrough(
          'Go back to a version in the dashboard',
          FEATURE_TONES.AMBER,
          {
            id: 'pick',
            title: 'Pick a version',
            text: 'In the editor, open the three dots and choose Version history. Pick a version to see what it held.',
            scene: DOCS_SCENES.TEMPLATE_VERSIONS,
            mark: DOCS_SCENE_MARKS.TEMPLATE_VERSIONS,
          },
          {
            id: 'restore',
            title: 'Restore it',
            text: 'Restore this version copies it into the editor. What is sent stays as it is until you publish again.',
            scene: DOCS_SCENES.TEMPLATE_VERSIONS,
            mark: DOCS_SCENE_MARKS.RESTORE_TEMPLATE_VERSION,
          },
        ),
      ],
    },
    {
      id: 'send',
      title: 'Send with it',
      blocks: [
        docsText(
          'Name the template by id or alias when you send, with a value for each variable. <sending>Sending email</sending> shows the request.',
        ),
        docsList(
          '`template_missing`: there is no published template with that id or alias.',
          '`template_variable_missing`: a variable has no value and no default. The message names it.',
          '`email_no_sender`: neither the send nor the template names a sender.',
          '`alias_taken`: the workspace already has a template with that alias.',
          '`template_designed`: `html` or `text` was sent to a template built from blocks.',
          '`template_written`: `templates.edit` was sent to a template written as HTML. Give it a `design` with `templates.update` first.',
        ),
      ],
    },
  ],
}
