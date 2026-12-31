import {
  DOCS_SAMPLE_TEMPLATES_CREATE,
  DOCS_SAMPLE_TEMPLATES_GET,
  DOCS_SAMPLE_TEMPLATES_LIST,
  DOCS_SAMPLE_TEMPLATES_UPDATE,
  DOCS_SAMPLE_TEMPLATES_EDIT,
  DOCS_SAMPLE_TEMPLATES_PUBLISH,
  DOCS_SAMPLE_TEMPLATES_TEST,
  DOCS_SAMPLE_TEMPLATES_RENDER,
  DOCS_SAMPLE_TEMPLATES_DUPLICATE,
  DOCS_SAMPLE_TEMPLATES_VERSIONS,
  DOCS_SAMPLE_TEMPLATES_VERSION,
  DOCS_SAMPLE_TEMPLATES_RESTORE,
  DOCS_SAMPLE_TEMPLATES_REMOVE,
  DOCS_SAMPLE_TEMPLATES_STARTERS,
  DOCS_SAMPLE_TEMPLATES_STARTER,
} from '@/constants/docs-samples/templates.generated'
import type { DashboardDocsMethod } from '@repo/api/types/interfaces/dashboard-docs'

export const DOCS_METHODS_TEMPLATES: DashboardDocsMethod[] = [
  {
    ...DOCS_SAMPLE_TEMPLATES_CREATE,
    "call": "create",
    "scope": "templates:write",
    "alsoNeeds": null,
    "tool": "templates_create",
    "command": "opensend templates create",
    "sdk": true,
    "signedIn": false,
    "namespace": "templates",
    "input": [
      {
        "path": "name",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "A name for the template.",
        "note": "Up to 120 characters."
      },
      {
        "path": "alias",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "A short name of your own to send with. It is kept in lowercase letters, digits and hyphens, so `Order Confirmation` becomes `order-confirmation`. Without it one is made from the name.",
        "note": "Up to 120 characters."
      },
      {
        "path": "subject",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The subject line. `{{NAME}}` marks a variable.",
        "note": "Up to 500 characters."
      },
      {
        "path": "html",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The HTML of the message. `{{NAME}}` marks a variable. Leave it out with `design`.",
        "note": "Up to 200,000 characters."
      },
      {
        "path": "design",
        "depth": 0,
        "type": "object | null",
        "required": false,
        "description": "The message as blocks, in place of `html` and `text`, which are then made from it. `null` or nothing for a template written as HTML."
      },
      {
        "path": "design.preview",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "The line a mail app shows beside the subject before the message is opened. `{{NAME}}` marks a variable.",
        "note": "Up to 256 characters."
      },
      {
        "path": "design.style",
        "depth": 1,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS for the whole message, by property name. A background colour fills the page, a `maxWidth` centres the content, and `fontFamily`, `fontSize` and `lineHeight` are what text gets unless a block sets its own."
      },
      {
        "path": "design.dark",
        "depth": 1,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "Colours for the whole message for a reader in dark mode, by property name: `backgroundColor` fills the page, and `color` and `borderColor` go to the content. It takes: color, backgroundColor, borderColor."
      },
      {
        "path": "design.fonts",
        "depth": 1,
        "type": "object[]",
        "required": false,
        "description": "Fonts the message loads from an address of your own, 4 at most. A block or the page uses one by naming its `family` in `fontFamily`, and gets its `fallback` added for the mail apps that load no web fonts."
      },
      {
        "path": "design.fonts[].family",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The name of the font, such as `Inter`. A block or the page uses the font by naming it in `fontFamily`."
      },
      {
        "path": "design.fonts[].fallback",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The fonts to use where this one does not load, the one you want most first, such as `Helvetica, Arial, sans-serif`. Pick fonts every device has."
      },
      {
        "path": "design.fonts[].url",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The full `https` address of the font file: one this service serves, from an upload or one of the fonts it hosts, or one on your own domain or a CDN, which is copied here before mail links it. It cannot be a variable.",
        "note": "Up to 2,048 characters."
      },
      {
        "path": "design.fonts[].format",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The format of the file: `woff2`, `woff`, `truetype` or `opentype`.",
        "values": [
          "woff2",
          "woff",
          "truetype",
          "opentype"
        ]
      },
      {
        "path": "design.fonts[].weight",
        "depth": 2,
        "type": "number | string",
        "required": false,
        "description": "The weight this file holds: a number from 100 to 900 in hundreds, `normal` or `bold`, or for a variable font the lightest and the heaviest it draws, such as `100 900`. Without it, 400."
      },
      {
        "path": "design.fonts[].style",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The style this file holds: `normal` or `italic`. Without it, `normal`.",
        "values": [
          "normal",
          "italic"
        ]
      },
      {
        "path": "design.css",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "CSS of your own for the whole message, up to 20000 characters. It goes into the head after the rules the design makes, and reaches a block by its `className`. A rule that has to beat the style a block carries needs `!important`. `</style`, `@import`, `expression(`, `javascript:`, `behavior:`, `-moz-binding` are refused."
      },
      {
        "path": "design.body",
        "depth": 1,
        "type": "object[]",
        "required": true,
        "description": "The blocks of the message, from top to bottom. A design holds 500 blocks at most, counting the ones inside others, and they sit 8 deep at most."
      },
      {
        "path": "design.body[].kind",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What the block is. `Section`, `Row`, `Column` and `Container` hold other blocks. `Text`, `Heading`, `Button`, `Link`, `Markdown`, `CodeBlock` and `CodeInline` hold text. `Img` is an image, `Hr` a line and `Html` custom code: HTML of your own that goes into the message as it is.",
        "values": [
          "Section",
          "Row",
          "Column",
          "Container",
          "Text",
          "Heading",
          "Button",
          "Link",
          "Img",
          "Hr",
          "Markdown",
          "CodeBlock",
          "CodeInline",
          "Html"
        ]
      },
      {
        "path": "design.body[].id",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "A name for the block that no other block of the design has: lowercase letters, digits and hyphens. Leave it out and the block gets one."
      },
      {
        "path": "design.body[].style",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS for the block, by property name, such as `{ \"fontSize\": \"16px\", \"color\": \"#111111\" }`. Only properties that work in mail are taken."
      },
      {
        "path": "design.body[].align",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Where the block sits across its line: `left`, `center` or `right`.",
        "values": [
          "left",
          "center",
          "right"
        ]
      },
      {
        "path": "design.body[].className",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Class names for the block, one or several with one space between them, such as `hero wide`, 200 characters at most. The `css` of the design reaches the block by them. A name cannot start with `r-`."
      },
      {
        "path": "design.body[].only",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The one kind of screen the block shows on: `desktop` hides it on a phone, and `phone` shows it on a phone and nowhere else. Without it, the block shows everywhere.",
        "values": [
          "desktop",
          "phone"
        ]
      },
      {
        "path": "design.body[].phone",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS that takes the place of the style of the block on a phone, a screen up to 600 pixels wide, by property name, such as `{ \"fontSize\": \"14px\", \"padding\": \"12px\" }`. It takes: fontSize, lineHeight, textAlign, padding, paddingTop, paddingRight, paddingBottom, paddingLeft, margin, marginTop, marginRight, marginBottom, marginLeft, width, maxWidth, height."
      },
      {
        "path": "design.body[].dark",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "Colours that take the place of the ones of the block for a reader in dark mode, by property name, such as `{ \"color\": \"#f4f4f5\" }`. It takes: color, backgroundColor, borderColor."
      },
      {
        "path": "design.body[].text",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The words of a block that holds text, up to 20000 characters. `{{NAME}}` marks a variable. A `Markdown` block takes Markdown here, a `CodeBlock` takes the code and an `Html` block takes its HTML, up to 60000 characters."
      },
      {
        "path": "design.body[].children",
        "depth": 2,
        "type": "unknown[]",
        "required": false,
        "description": "The blocks inside a `Section`, a `Row`, a `Column` or a `Container`, each shaped like a block of `body`. A `Row` takes `Column` blocks only, and a `Column` sits in a `Row` only.",
        "note": "Up to 500 items."
      },
      {
        "path": "design.body[].href",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Where a `Button` or a `Link` leads: a full address, or one variable as the whole value, such as `{{URL}}`.",
        "note": "Up to 2,048 characters."
      },
      {
        "path": "design.body[].target",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Where the link opens: `_blank` for a new tab or `_self`. Without it, `_blank`.",
        "values": [
          "_blank",
          "_self"
        ]
      },
      {
        "path": "design.body[].src",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The address of the picture of an `Img`: a full address, or one variable as the whole value.",
        "note": "Up to 2,048 characters."
      },
      {
        "path": "design.body[].alt",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "What the picture of an `Img` shows, in words, for someone who cannot see it.",
        "note": "Up to 512 characters."
      },
      {
        "path": "design.body[].width",
        "depth": 2,
        "type": "string | number",
        "required": false,
        "description": "The width of an `Img` or a `Column`: a number of pixels, or a length such as `50%`.",
        "note": "Up to 32 characters."
      },
      {
        "path": "design.body[].height",
        "depth": 2,
        "type": "string | number",
        "required": false,
        "description": "The height of an `Img`: a number of pixels, or a length.",
        "note": "Up to 32 characters."
      },
      {
        "path": "design.body[].valign",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Where the content of a `Column` sits: `top`, `middle` or `bottom`.",
        "values": [
          "top",
          "middle",
          "bottom"
        ]
      },
      {
        "path": "design.body[].as",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The level of a `Heading`, from `h1` to `h6`. Without it, `h1`.",
        "values": [
          "h1",
          "h2",
          "h3",
          "h4",
          "h5",
          "h6"
        ]
      },
      {
        "path": "design.body[].language",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The language of a `CodeBlock`, such as `typescript` or `bash`. One it does not know is shown as plain text.",
        "note": "Up to 64 characters."
      },
      {
        "path": "design.body[].theme",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The colours of a `CodeBlock`: `oneDark`, `oneLight`, `dracula`, `nord`, `vscDarkPlus`, `vs`, `ghcolors` or `materialLight`. Without it, or with a name it does not know, `oneDark`.",
        "note": "Up to 64 characters."
      },
      {
        "path": "design.body[].lineNumbers",
        "depth": 2,
        "type": "boolean",
        "required": false,
        "description": "Whether a `CodeBlock` numbers its lines."
      },
      {
        "path": "design.body[].stack",
        "depth": 2,
        "type": "boolean",
        "required": false,
        "description": "`true` puts the columns of a `Row` under each other on a phone. Only a `Row` takes it."
      },
      {
        "path": "starter",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The id of a ready-made template to start from, such as `welcome`, in place of `design`, `html` and `text`. `templates.starters` lists them. The template gets its blocks, and its subject and defaults when you give none.",
        "note": "Up to 64 characters."
      },
      {
        "path": "style",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The look the starter is drawn in: `minimal`, `modern`, `bold`, `classic`, `dark` or `soft`. Without it, the default style of the starter. It goes with `starter` only.",
        "values": [
          "minimal",
          "modern",
          "bold",
          "classic",
          "dark",
          "soft"
        ]
      },
      {
        "path": "text",
        "depth": 0,
        "type": "string | null",
        "required": false,
        "description": "The message as plain text, for mail apps that show no HTML. `{{NAME}}` marks a variable. `null` for none. Leave it out with `design`, and for a template built from blocks.",
        "note": "Up to 200,000 characters."
      },
      {
        "path": "from",
        "depth": 0,
        "type": "\"\" | string",
        "required": false,
        "description": "The sender an email built from it gets when the send names none, such as `Acme <hello@mail.example.com>`. Empty for none.",
        "note": "Up to 500 characters."
      },
      {
        "path": "replyTo",
        "depth": 0,
        "type": "\"\" | string",
        "required": false,
        "description": "The address replies go to when the send names none. Empty to leave it to the default of the workspace."
      },
      {
        "path": "defaults",
        "depth": 0,
        "type": "Record<string, string>",
        "required": false,
        "description": "A value for a variable, by name, used when a send gives none for it, such as `{ \"PLAN\": \"Free\" }`. It replaces the defaults saved before."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"template\"",
        "required": true,
        "description": "Always `template`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the template."
      },
      {
        "path": "name",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The name of the template."
      },
      {
        "path": "alias",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "A short name of your own to send with in place of the id, such as `welcome`."
      },
      {
        "path": "status",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "`draft` until it is published, `published` after that.",
        "values": [
          "draft",
          "published"
        ]
      },
      {
        "path": "subject",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The subject line, as last saved."
      },
      {
        "path": "html",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The HTML, as last saved."
      },
      {
        "path": "text",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The plain text version, as last saved, or `null` when it has none."
      },
      {
        "path": "from",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The sender an email built from it gets when the send names none. Empty for none."
      },
      {
        "path": "replyTo",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The address replies go to when the send names none. Empty to leave it to the default of the workspace."
      },
      {
        "path": "defaults",
        "depth": 0,
        "type": "Record<string, string>",
        "required": true,
        "description": "A value for a variable, by name, used when a send gives none for it."
      },
      {
        "path": "design",
        "depth": 0,
        "type": "object | null",
        "required": true,
        "description": "The blocks the template is built from, or `null` for a template written as HTML. When it is set, `html` and `text` are made from it."
      },
      {
        "path": "design.preview",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "The line a mail app shows beside the subject before the message is opened. `{{NAME}}` marks a variable."
      },
      {
        "path": "design.style",
        "depth": 1,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS for the whole message, by property name. A background colour fills the page, a `maxWidth` centres the content, and `fontFamily`, `fontSize` and `lineHeight` are what text gets unless a block sets its own."
      },
      {
        "path": "design.dark",
        "depth": 1,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "Colours for the whole message for a reader in dark mode, by property name: `backgroundColor` fills the page, and `color` and `borderColor` go to the content. It takes: color, backgroundColor, borderColor."
      },
      {
        "path": "design.fonts",
        "depth": 1,
        "type": "object[]",
        "required": false,
        "description": "Fonts the message loads from an address of your own, 4 at most. A block or the page uses one by naming its `family` in `fontFamily`, and gets its `fallback` added for the mail apps that load no web fonts."
      },
      {
        "path": "design.fonts[].family",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The name of the font, such as `Inter`. A block or the page uses the font by naming it in `fontFamily`."
      },
      {
        "path": "design.fonts[].fallback",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The fonts to use where this one does not load, the one you want most first, such as `Helvetica, Arial, sans-serif`. Pick fonts every device has."
      },
      {
        "path": "design.fonts[].url",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The full `https` address of the font file: one this service serves, from an upload or one of the fonts it hosts, or one on your own domain or a CDN, which is copied here before mail links it. It cannot be a variable."
      },
      {
        "path": "design.fonts[].format",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The format of the file: `woff2`, `woff`, `truetype` or `opentype`.",
        "values": [
          "woff2",
          "woff",
          "truetype",
          "opentype"
        ]
      },
      {
        "path": "design.fonts[].weight",
        "depth": 2,
        "type": "number | string",
        "required": false,
        "description": "The weight this file holds: a number from 100 to 900 in hundreds, `normal` or `bold`, or for a variable font the lightest and the heaviest it draws, such as `100 900`. Without it, 400."
      },
      {
        "path": "design.fonts[].style",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The style this file holds: `normal` or `italic`. Without it, `normal`.",
        "values": [
          "normal",
          "italic"
        ]
      },
      {
        "path": "design.css",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "CSS of your own for the whole message, up to 20000 characters. It goes into the head after the rules the design makes, and reaches a block by its `className`. A rule that has to beat the style a block carries needs `!important`. `</style`, `@import`, `expression(`, `javascript:`, `behavior:`, `-moz-binding` are refused."
      },
      {
        "path": "design.body",
        "depth": 1,
        "type": "object[]",
        "required": true,
        "description": "The blocks of the message, from top to bottom. A design holds 500 blocks at most, counting the ones inside others, and they sit 8 deep at most."
      },
      {
        "path": "design.body[].kind",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What the block is. `Section`, `Row`, `Column` and `Container` hold other blocks. `Text`, `Heading`, `Button`, `Link`, `Markdown`, `CodeBlock` and `CodeInline` hold text. `Img` is an image, `Hr` a line and `Html` custom code: HTML of your own that goes into the message as it is.",
        "values": [
          "Section",
          "Row",
          "Column",
          "Container",
          "Text",
          "Heading",
          "Button",
          "Link",
          "Img",
          "Hr",
          "Markdown",
          "CodeBlock",
          "CodeInline",
          "Html"
        ]
      },
      {
        "path": "design.body[].id",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The id of the block. No other block of the design has it."
      },
      {
        "path": "design.body[].style",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS for the block, by property name, such as `{ \"fontSize\": \"16px\", \"color\": \"#111111\" }`. Only properties that work in mail are taken."
      },
      {
        "path": "design.body[].align",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Where the block sits across its line: `left`, `center` or `right`.",
        "values": [
          "left",
          "center",
          "right"
        ]
      },
      {
        "path": "design.body[].className",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Class names for the block, one or several with one space between them, such as `hero wide`, 200 characters at most. The `css` of the design reaches the block by them. A name cannot start with `r-`."
      },
      {
        "path": "design.body[].only",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The one kind of screen the block shows on: `desktop` hides it on a phone, and `phone` shows it on a phone and nowhere else. Without it, the block shows everywhere.",
        "values": [
          "desktop",
          "phone"
        ]
      },
      {
        "path": "design.body[].phone",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS that takes the place of the style of the block on a phone, a screen up to 600 pixels wide, by property name, such as `{ \"fontSize\": \"14px\", \"padding\": \"12px\" }`. It takes: fontSize, lineHeight, textAlign, padding, paddingTop, paddingRight, paddingBottom, paddingLeft, margin, marginTop, marginRight, marginBottom, marginLeft, width, maxWidth, height."
      },
      {
        "path": "design.body[].dark",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "Colours that take the place of the ones of the block for a reader in dark mode, by property name, such as `{ \"color\": \"#f4f4f5\" }`. It takes: color, backgroundColor, borderColor."
      },
      {
        "path": "design.body[].text",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The words of a block that holds text, up to 20000 characters. `{{NAME}}` marks a variable. A `Markdown` block takes Markdown here, a `CodeBlock` takes the code and an `Html` block takes its HTML, up to 60000 characters."
      },
      {
        "path": "design.body[].children",
        "depth": 2,
        "type": "unknown[]",
        "required": false,
        "description": "The blocks inside a `Section`, a `Row`, a `Column` or a `Container`, each shaped like a block of `body`. A `Row` takes `Column` blocks only, and a `Column` sits in a `Row` only."
      },
      {
        "path": "design.body[].href",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Where a `Button` or a `Link` leads: a full address, or one variable as the whole value, such as `{{URL}}`."
      },
      {
        "path": "design.body[].target",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Where the link opens: `_blank` for a new tab or `_self`. Without it, `_blank`.",
        "values": [
          "_blank",
          "_self"
        ]
      },
      {
        "path": "design.body[].src",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The address of the picture of an `Img`: a full address, or one variable as the whole value."
      },
      {
        "path": "design.body[].alt",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "What the picture of an `Img` shows, in words, for someone who cannot see it."
      },
      {
        "path": "design.body[].width",
        "depth": 2,
        "type": "string | number",
        "required": false,
        "description": "The width of an `Img` or a `Column`: a number of pixels, or a length such as `50%`."
      },
      {
        "path": "design.body[].height",
        "depth": 2,
        "type": "string | number",
        "required": false,
        "description": "The height of an `Img`: a number of pixels, or a length."
      },
      {
        "path": "design.body[].valign",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Where the content of a `Column` sits: `top`, `middle` or `bottom`.",
        "values": [
          "top",
          "middle",
          "bottom"
        ]
      },
      {
        "path": "design.body[].as",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The level of a `Heading`, from `h1` to `h6`. Without it, `h1`.",
        "values": [
          "h1",
          "h2",
          "h3",
          "h4",
          "h5",
          "h6"
        ]
      },
      {
        "path": "design.body[].language",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The language of a `CodeBlock`, such as `typescript` or `bash`. One it does not know is shown as plain text."
      },
      {
        "path": "design.body[].theme",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The colours of a `CodeBlock`: `oneDark`, `oneLight`, `dracula`, `nord`, `vscDarkPlus`, `vs`, `ghcolors` or `materialLight`. Without it, or with a name it does not know, `oneDark`."
      },
      {
        "path": "design.body[].lineNumbers",
        "depth": 2,
        "type": "boolean",
        "required": false,
        "description": "Whether a `CodeBlock` numbers its lines."
      },
      {
        "path": "design.body[].stack",
        "depth": 2,
        "type": "boolean",
        "required": false,
        "description": "`true` puts the columns of a `Row` under each other on a phone. Only a `Row` takes it."
      },
      {
        "path": "layout",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "How its preview is drawn in the dashboard.",
        "values": [
          "start",
          "center",
          "split"
        ]
      },
      {
        "path": "variables",
        "depth": 0,
        "type": "string[]",
        "required": true,
        "description": "The names of the `{{NAME}}` variables in the subject, the HTML and the plain text."
      },
      {
        "path": "version",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "How many times it was published. 0 for a template that never was."
      },
      {
        "path": "publishedAt",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "When it was last published, or `null`."
      },
      {
        "path": "changed",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "Whether what is saved differs from what was last published. Emails use the published version until you publish again."
      },
      {
        "path": "updatedAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When it was last saved."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the template was made."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_TEMPLATES_GET,
    "call": "get",
    "scope": "templates:read",
    "alsoNeeds": null,
    "tool": "templates_get",
    "command": "opensend templates get",
    "sdk": true,
    "signedIn": false,
    "namespace": "templates",
    "input": [
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the item.",
        "note": "Up to 64 characters."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"template\"",
        "required": true,
        "description": "Always `template`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the template."
      },
      {
        "path": "name",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The name of the template."
      },
      {
        "path": "alias",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "A short name of your own to send with in place of the id, such as `welcome`."
      },
      {
        "path": "status",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "`draft` until it is published, `published` after that.",
        "values": [
          "draft",
          "published"
        ]
      },
      {
        "path": "subject",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The subject line, as last saved."
      },
      {
        "path": "html",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The HTML, as last saved."
      },
      {
        "path": "text",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The plain text version, as last saved, or `null` when it has none."
      },
      {
        "path": "from",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The sender an email built from it gets when the send names none. Empty for none."
      },
      {
        "path": "replyTo",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The address replies go to when the send names none. Empty to leave it to the default of the workspace."
      },
      {
        "path": "defaults",
        "depth": 0,
        "type": "Record<string, string>",
        "required": true,
        "description": "A value for a variable, by name, used when a send gives none for it."
      },
      {
        "path": "design",
        "depth": 0,
        "type": "object | null",
        "required": true,
        "description": "The blocks the template is built from, or `null` for a template written as HTML. When it is set, `html` and `text` are made from it."
      },
      {
        "path": "design.preview",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "The line a mail app shows beside the subject before the message is opened. `{{NAME}}` marks a variable."
      },
      {
        "path": "design.style",
        "depth": 1,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS for the whole message, by property name. A background colour fills the page, a `maxWidth` centres the content, and `fontFamily`, `fontSize` and `lineHeight` are what text gets unless a block sets its own."
      },
      {
        "path": "design.dark",
        "depth": 1,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "Colours for the whole message for a reader in dark mode, by property name: `backgroundColor` fills the page, and `color` and `borderColor` go to the content. It takes: color, backgroundColor, borderColor."
      },
      {
        "path": "design.fonts",
        "depth": 1,
        "type": "object[]",
        "required": false,
        "description": "Fonts the message loads from an address of your own, 4 at most. A block or the page uses one by naming its `family` in `fontFamily`, and gets its `fallback` added for the mail apps that load no web fonts."
      },
      {
        "path": "design.fonts[].family",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The name of the font, such as `Inter`. A block or the page uses the font by naming it in `fontFamily`."
      },
      {
        "path": "design.fonts[].fallback",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The fonts to use where this one does not load, the one you want most first, such as `Helvetica, Arial, sans-serif`. Pick fonts every device has."
      },
      {
        "path": "design.fonts[].url",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The full `https` address of the font file: one this service serves, from an upload or one of the fonts it hosts, or one on your own domain or a CDN, which is copied here before mail links it. It cannot be a variable."
      },
      {
        "path": "design.fonts[].format",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The format of the file: `woff2`, `woff`, `truetype` or `opentype`.",
        "values": [
          "woff2",
          "woff",
          "truetype",
          "opentype"
        ]
      },
      {
        "path": "design.fonts[].weight",
        "depth": 2,
        "type": "number | string",
        "required": false,
        "description": "The weight this file holds: a number from 100 to 900 in hundreds, `normal` or `bold`, or for a variable font the lightest and the heaviest it draws, such as `100 900`. Without it, 400."
      },
      {
        "path": "design.fonts[].style",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The style this file holds: `normal` or `italic`. Without it, `normal`.",
        "values": [
          "normal",
          "italic"
        ]
      },
      {
        "path": "design.css",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "CSS of your own for the whole message, up to 20000 characters. It goes into the head after the rules the design makes, and reaches a block by its `className`. A rule that has to beat the style a block carries needs `!important`. `</style`, `@import`, `expression(`, `javascript:`, `behavior:`, `-moz-binding` are refused."
      },
      {
        "path": "design.body",
        "depth": 1,
        "type": "object[]",
        "required": true,
        "description": "The blocks of the message, from top to bottom. A design holds 500 blocks at most, counting the ones inside others, and they sit 8 deep at most."
      },
      {
        "path": "design.body[].kind",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What the block is. `Section`, `Row`, `Column` and `Container` hold other blocks. `Text`, `Heading`, `Button`, `Link`, `Markdown`, `CodeBlock` and `CodeInline` hold text. `Img` is an image, `Hr` a line and `Html` custom code: HTML of your own that goes into the message as it is.",
        "values": [
          "Section",
          "Row",
          "Column",
          "Container",
          "Text",
          "Heading",
          "Button",
          "Link",
          "Img",
          "Hr",
          "Markdown",
          "CodeBlock",
          "CodeInline",
          "Html"
        ]
      },
      {
        "path": "design.body[].id",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The id of the block. No other block of the design has it."
      },
      {
        "path": "design.body[].style",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS for the block, by property name, such as `{ \"fontSize\": \"16px\", \"color\": \"#111111\" }`. Only properties that work in mail are taken."
      },
      {
        "path": "design.body[].align",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Where the block sits across its line: `left`, `center` or `right`.",
        "values": [
          "left",
          "center",
          "right"
        ]
      },
      {
        "path": "design.body[].className",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Class names for the block, one or several with one space between them, such as `hero wide`, 200 characters at most. The `css` of the design reaches the block by them. A name cannot start with `r-`."
      },
      {
        "path": "design.body[].only",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The one kind of screen the block shows on: `desktop` hides it on a phone, and `phone` shows it on a phone and nowhere else. Without it, the block shows everywhere.",
        "values": [
          "desktop",
          "phone"
        ]
      },
      {
        "path": "design.body[].phone",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS that takes the place of the style of the block on a phone, a screen up to 600 pixels wide, by property name, such as `{ \"fontSize\": \"14px\", \"padding\": \"12px\" }`. It takes: fontSize, lineHeight, textAlign, padding, paddingTop, paddingRight, paddingBottom, paddingLeft, margin, marginTop, marginRight, marginBottom, marginLeft, width, maxWidth, height."
      },
      {
        "path": "design.body[].dark",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "Colours that take the place of the ones of the block for a reader in dark mode, by property name, such as `{ \"color\": \"#f4f4f5\" }`. It takes: color, backgroundColor, borderColor."
      },
      {
        "path": "design.body[].text",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The words of a block that holds text, up to 20000 characters. `{{NAME}}` marks a variable. A `Markdown` block takes Markdown here, a `CodeBlock` takes the code and an `Html` block takes its HTML, up to 60000 characters."
      },
      {
        "path": "design.body[].children",
        "depth": 2,
        "type": "unknown[]",
        "required": false,
        "description": "The blocks inside a `Section`, a `Row`, a `Column` or a `Container`, each shaped like a block of `body`. A `Row` takes `Column` blocks only, and a `Column` sits in a `Row` only."
      },
      {
        "path": "design.body[].href",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Where a `Button` or a `Link` leads: a full address, or one variable as the whole value, such as `{{URL}}`."
      },
      {
        "path": "design.body[].target",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Where the link opens: `_blank` for a new tab or `_self`. Without it, `_blank`.",
        "values": [
          "_blank",
          "_self"
        ]
      },
      {
        "path": "design.body[].src",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The address of the picture of an `Img`: a full address, or one variable as the whole value."
      },
      {
        "path": "design.body[].alt",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "What the picture of an `Img` shows, in words, for someone who cannot see it."
      },
      {
        "path": "design.body[].width",
        "depth": 2,
        "type": "string | number",
        "required": false,
        "description": "The width of an `Img` or a `Column`: a number of pixels, or a length such as `50%`."
      },
      {
        "path": "design.body[].height",
        "depth": 2,
        "type": "string | number",
        "required": false,
        "description": "The height of an `Img`: a number of pixels, or a length."
      },
      {
        "path": "design.body[].valign",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Where the content of a `Column` sits: `top`, `middle` or `bottom`.",
        "values": [
          "top",
          "middle",
          "bottom"
        ]
      },
      {
        "path": "design.body[].as",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The level of a `Heading`, from `h1` to `h6`. Without it, `h1`.",
        "values": [
          "h1",
          "h2",
          "h3",
          "h4",
          "h5",
          "h6"
        ]
      },
      {
        "path": "design.body[].language",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The language of a `CodeBlock`, such as `typescript` or `bash`. One it does not know is shown as plain text."
      },
      {
        "path": "design.body[].theme",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The colours of a `CodeBlock`: `oneDark`, `oneLight`, `dracula`, `nord`, `vscDarkPlus`, `vs`, `ghcolors` or `materialLight`. Without it, or with a name it does not know, `oneDark`."
      },
      {
        "path": "design.body[].lineNumbers",
        "depth": 2,
        "type": "boolean",
        "required": false,
        "description": "Whether a `CodeBlock` numbers its lines."
      },
      {
        "path": "design.body[].stack",
        "depth": 2,
        "type": "boolean",
        "required": false,
        "description": "`true` puts the columns of a `Row` under each other on a phone. Only a `Row` takes it."
      },
      {
        "path": "layout",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "How its preview is drawn in the dashboard.",
        "values": [
          "start",
          "center",
          "split"
        ]
      },
      {
        "path": "variables",
        "depth": 0,
        "type": "string[]",
        "required": true,
        "description": "The names of the `{{NAME}}` variables in the subject, the HTML and the plain text."
      },
      {
        "path": "version",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "How many times it was published. 0 for a template that never was."
      },
      {
        "path": "publishedAt",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "When it was last published, or `null`."
      },
      {
        "path": "changed",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "Whether what is saved differs from what was last published. Emails use the published version until you publish again."
      },
      {
        "path": "updatedAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When it was last saved."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the template was made."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_TEMPLATES_LIST,
    "call": "list",
    "scope": "templates:read",
    "alsoNeeds": null,
    "tool": "templates_list",
    "command": "opensend templates list",
    "sdk": true,
    "signedIn": false,
    "namespace": "templates",
    "input": [
      {
        "path": "q",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "Text to search for. Only items that contain it are returned.",
        "note": "Up to 40 characters."
      },
      {
        "path": "limit",
        "depth": 0,
        "type": "integer",
        "required": false,
        "description": "How many items to return, from 1 to 100. Without it you get 25."
      },
      {
        "path": "offset",
        "depth": 0,
        "type": "integer",
        "required": false,
        "description": "How many items to skip. Use it with `limit` to read the next page.",
        "note": "Default: `0`."
      },
      {
        "path": "after",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The id of the last item you have. The answer starts with the item that follows it, which reads a long list without skipping or repeating when it changes meanwhile.",
        "note": "Up to 64 characters."
      },
      {
        "path": "before",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The id of the first item you have. The answer ends with the item just before it. Give this or `after`, not both.",
        "note": "Up to 64 characters."
      },
      {
        "path": "status",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "Only templates in this state: `draft` or `published`.",
        "values": [
          "draft",
          "published"
        ]
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"list\"",
        "required": true,
        "description": "Always `list`."
      },
      {
        "path": "data",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "The items on this page."
      },
      {
        "path": "data[].object",
        "depth": 1,
        "type": "\"template\"",
        "required": true,
        "description": "Always `template`."
      },
      {
        "path": "data[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the template."
      },
      {
        "path": "data[].name",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name of the template."
      },
      {
        "path": "data[].alias",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "A short name of your own to send with in place of the id, such as `welcome`."
      },
      {
        "path": "data[].status",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "`draft` until it is published, `published` after that.",
        "values": [
          "draft",
          "published"
        ]
      },
      {
        "path": "data[].subject",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The subject line, as last saved."
      },
      {
        "path": "data[].html",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The HTML, as last saved."
      },
      {
        "path": "data[].text",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The plain text version, as last saved, or `null` when it has none."
      },
      {
        "path": "data[].from",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The sender an email built from it gets when the send names none. Empty for none."
      },
      {
        "path": "data[].replyTo",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The address replies go to when the send names none. Empty to leave it to the default of the workspace."
      },
      {
        "path": "data[].defaults",
        "depth": 1,
        "type": "Record<string, string>",
        "required": true,
        "description": "A value for a variable, by name, used when a send gives none for it."
      },
      {
        "path": "data[].design",
        "depth": 1,
        "type": "object | null",
        "required": true,
        "description": "The blocks the template is built from, or `null` for a template written as HTML. When it is set, `html` and `text` are made from it."
      },
      {
        "path": "data[].design.preview",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The line a mail app shows beside the subject before the message is opened. `{{NAME}}` marks a variable."
      },
      {
        "path": "data[].design.style",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS for the whole message, by property name. A background colour fills the page, a `maxWidth` centres the content, and `fontFamily`, `fontSize` and `lineHeight` are what text gets unless a block sets its own."
      },
      {
        "path": "data[].design.dark",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "Colours for the whole message for a reader in dark mode, by property name: `backgroundColor` fills the page, and `color` and `borderColor` go to the content. It takes: color, backgroundColor, borderColor."
      },
      {
        "path": "data[].design.fonts",
        "depth": 2,
        "type": "object[]",
        "required": false,
        "description": "Fonts the message loads from an address of your own, 4 at most. A block or the page uses one by naming its `family` in `fontFamily`, and gets its `fallback` added for the mail apps that load no web fonts."
      },
      {
        "path": "data[].design.fonts[].family",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "The name of the font, such as `Inter`. A block or the page uses the font by naming it in `fontFamily`."
      },
      {
        "path": "data[].design.fonts[].fallback",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "The fonts to use where this one does not load, the one you want most first, such as `Helvetica, Arial, sans-serif`. Pick fonts every device has."
      },
      {
        "path": "data[].design.fonts[].url",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "The full `https` address of the font file: one this service serves, from an upload or one of the fonts it hosts, or one on your own domain or a CDN, which is copied here before mail links it. It cannot be a variable."
      },
      {
        "path": "data[].design.fonts[].format",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "The format of the file: `woff2`, `woff`, `truetype` or `opentype`.",
        "values": [
          "woff2",
          "woff",
          "truetype",
          "opentype"
        ]
      },
      {
        "path": "data[].design.fonts[].weight",
        "depth": 3,
        "type": "number | string",
        "required": false,
        "description": "The weight this file holds: a number from 100 to 900 in hundreds, `normal` or `bold`, or for a variable font the lightest and the heaviest it draws, such as `100 900`. Without it, 400."
      },
      {
        "path": "data[].design.fonts[].style",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "The style this file holds: `normal` or `italic`. Without it, `normal`.",
        "values": [
          "normal",
          "italic"
        ]
      },
      {
        "path": "data[].design.css",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "CSS of your own for the whole message, up to 20000 characters. It goes into the head after the rules the design makes, and reaches a block by its `className`. A rule that has to beat the style a block carries needs `!important`. `</style`, `@import`, `expression(`, `javascript:`, `behavior:`, `-moz-binding` are refused."
      },
      {
        "path": "data[].design.body",
        "depth": 2,
        "type": "object[]",
        "required": true,
        "description": "The blocks of the message, from top to bottom. A design holds 500 blocks at most, counting the ones inside others, and they sit 8 deep at most."
      },
      {
        "path": "data[].design.body[].kind",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "What the block is. `Section`, `Row`, `Column` and `Container` hold other blocks. `Text`, `Heading`, `Button`, `Link`, `Markdown`, `CodeBlock` and `CodeInline` hold text. `Img` is an image, `Hr` a line and `Html` custom code: HTML of your own that goes into the message as it is.",
        "values": [
          "Section",
          "Row",
          "Column",
          "Container",
          "Text",
          "Heading",
          "Button",
          "Link",
          "Img",
          "Hr",
          "Markdown",
          "CodeBlock",
          "CodeInline",
          "Html"
        ]
      },
      {
        "path": "data[].design.body[].id",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "The id of the block. No other block of the design has it."
      },
      {
        "path": "data[].design.body[].style",
        "depth": 3,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS for the block, by property name, such as `{ \"fontSize\": \"16px\", \"color\": \"#111111\" }`. Only properties that work in mail are taken."
      },
      {
        "path": "data[].design.body[].align",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "Where the block sits across its line: `left`, `center` or `right`.",
        "values": [
          "left",
          "center",
          "right"
        ]
      },
      {
        "path": "data[].design.body[].className",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "Class names for the block, one or several with one space between them, such as `hero wide`, 200 characters at most. The `css` of the design reaches the block by them. A name cannot start with `r-`."
      },
      {
        "path": "data[].design.body[].only",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "The one kind of screen the block shows on: `desktop` hides it on a phone, and `phone` shows it on a phone and nowhere else. Without it, the block shows everywhere.",
        "values": [
          "desktop",
          "phone"
        ]
      },
      {
        "path": "data[].design.body[].phone",
        "depth": 3,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS that takes the place of the style of the block on a phone, a screen up to 600 pixels wide, by property name, such as `{ \"fontSize\": \"14px\", \"padding\": \"12px\" }`. It takes: fontSize, lineHeight, textAlign, padding, paddingTop, paddingRight, paddingBottom, paddingLeft, margin, marginTop, marginRight, marginBottom, marginLeft, width, maxWidth, height."
      },
      {
        "path": "data[].design.body[].dark",
        "depth": 3,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "Colours that take the place of the ones of the block for a reader in dark mode, by property name, such as `{ \"color\": \"#f4f4f5\" }`. It takes: color, backgroundColor, borderColor."
      },
      {
        "path": "data[].design.body[].text",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "The words of a block that holds text, up to 20000 characters. `{{NAME}}` marks a variable. A `Markdown` block takes Markdown here, a `CodeBlock` takes the code and an `Html` block takes its HTML, up to 60000 characters."
      },
      {
        "path": "data[].design.body[].children",
        "depth": 3,
        "type": "unknown[]",
        "required": false,
        "description": "The blocks inside a `Section`, a `Row`, a `Column` or a `Container`, each shaped like a block of `body`. A `Row` takes `Column` blocks only, and a `Column` sits in a `Row` only."
      },
      {
        "path": "data[].design.body[].href",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "Where a `Button` or a `Link` leads: a full address, or one variable as the whole value, such as `{{URL}}`."
      },
      {
        "path": "data[].design.body[].target",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "Where the link opens: `_blank` for a new tab or `_self`. Without it, `_blank`.",
        "values": [
          "_blank",
          "_self"
        ]
      },
      {
        "path": "data[].design.body[].src",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "The address of the picture of an `Img`: a full address, or one variable as the whole value."
      },
      {
        "path": "data[].design.body[].alt",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "What the picture of an `Img` shows, in words, for someone who cannot see it."
      },
      {
        "path": "data[].design.body[].width",
        "depth": 3,
        "type": "string | number",
        "required": false,
        "description": "The width of an `Img` or a `Column`: a number of pixels, or a length such as `50%`."
      },
      {
        "path": "data[].design.body[].height",
        "depth": 3,
        "type": "string | number",
        "required": false,
        "description": "The height of an `Img`: a number of pixels, or a length."
      },
      {
        "path": "data[].design.body[].valign",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "Where the content of a `Column` sits: `top`, `middle` or `bottom`.",
        "values": [
          "top",
          "middle",
          "bottom"
        ]
      },
      {
        "path": "data[].design.body[].as",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "The level of a `Heading`, from `h1` to `h6`. Without it, `h1`.",
        "values": [
          "h1",
          "h2",
          "h3",
          "h4",
          "h5",
          "h6"
        ]
      },
      {
        "path": "data[].design.body[].language",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "The language of a `CodeBlock`, such as `typescript` or `bash`. One it does not know is shown as plain text."
      },
      {
        "path": "data[].design.body[].theme",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "The colours of a `CodeBlock`: `oneDark`, `oneLight`, `dracula`, `nord`, `vscDarkPlus`, `vs`, `ghcolors` or `materialLight`. Without it, or with a name it does not know, `oneDark`."
      },
      {
        "path": "data[].design.body[].lineNumbers",
        "depth": 3,
        "type": "boolean",
        "required": false,
        "description": "Whether a `CodeBlock` numbers its lines."
      },
      {
        "path": "data[].design.body[].stack",
        "depth": 3,
        "type": "boolean",
        "required": false,
        "description": "`true` puts the columns of a `Row` under each other on a phone. Only a `Row` takes it."
      },
      {
        "path": "data[].layout",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "How its preview is drawn in the dashboard.",
        "values": [
          "start",
          "center",
          "split"
        ]
      },
      {
        "path": "data[].variables",
        "depth": 1,
        "type": "string[]",
        "required": true,
        "description": "The names of the `{{NAME}}` variables in the subject, the HTML and the plain text."
      },
      {
        "path": "data[].version",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many times it was published. 0 for a template that never was."
      },
      {
        "path": "data[].publishedAt",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "When it was last published, or `null`."
      },
      {
        "path": "data[].changed",
        "depth": 1,
        "type": "boolean",
        "required": true,
        "description": "Whether what is saved differs from what was last published. Emails use the published version until you publish again."
      },
      {
        "path": "data[].updatedAt",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When it was last saved."
      },
      {
        "path": "data[].createdAt",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When the template was made."
      },
      {
        "path": "total",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "How many items match in all, on every page together."
      },
      {
        "path": "hasMore",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "Whether more items follow this page."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_TEMPLATES_UPDATE,
    "call": "update",
    "scope": "templates:write",
    "alsoNeeds": null,
    "tool": "templates_update",
    "command": "opensend templates update",
    "sdk": true,
    "signedIn": false,
    "namespace": "templates",
    "input": [
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the item.",
        "note": "Up to 64 characters."
      },
      {
        "path": "name",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "A new name.",
        "note": "Up to 120 characters."
      },
      {
        "path": "alias",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "A new alias, kept in lowercase letters, digits and hyphens. It has to be free.",
        "note": "Up to 120 characters."
      },
      {
        "path": "subject",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "A new subject line.",
        "note": "Up to 500 characters."
      },
      {
        "path": "html",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "New HTML. A template built from blocks takes `design` in its place.",
        "note": "Up to 200,000 characters."
      },
      {
        "path": "design",
        "depth": 0,
        "type": "object | null",
        "required": false,
        "description": "New blocks, as the whole design. The HTML and the plain text are made from them again. To change single blocks, send operations to `templates.edit` in its place. `null` turns the template into one written as HTML, which keeps the HTML it has unless `html` comes with it."
      },
      {
        "path": "design.preview",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "The line a mail app shows beside the subject before the message is opened. `{{NAME}}` marks a variable.",
        "note": "Up to 256 characters."
      },
      {
        "path": "design.style",
        "depth": 1,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS for the whole message, by property name. A background colour fills the page, a `maxWidth` centres the content, and `fontFamily`, `fontSize` and `lineHeight` are what text gets unless a block sets its own."
      },
      {
        "path": "design.dark",
        "depth": 1,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "Colours for the whole message for a reader in dark mode, by property name: `backgroundColor` fills the page, and `color` and `borderColor` go to the content. It takes: color, backgroundColor, borderColor."
      },
      {
        "path": "design.fonts",
        "depth": 1,
        "type": "object[]",
        "required": false,
        "description": "Fonts the message loads from an address of your own, 4 at most. A block or the page uses one by naming its `family` in `fontFamily`, and gets its `fallback` added for the mail apps that load no web fonts."
      },
      {
        "path": "design.fonts[].family",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The name of the font, such as `Inter`. A block or the page uses the font by naming it in `fontFamily`."
      },
      {
        "path": "design.fonts[].fallback",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The fonts to use where this one does not load, the one you want most first, such as `Helvetica, Arial, sans-serif`. Pick fonts every device has."
      },
      {
        "path": "design.fonts[].url",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The full `https` address of the font file: one this service serves, from an upload or one of the fonts it hosts, or one on your own domain or a CDN, which is copied here before mail links it. It cannot be a variable.",
        "note": "Up to 2,048 characters."
      },
      {
        "path": "design.fonts[].format",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The format of the file: `woff2`, `woff`, `truetype` or `opentype`.",
        "values": [
          "woff2",
          "woff",
          "truetype",
          "opentype"
        ]
      },
      {
        "path": "design.fonts[].weight",
        "depth": 2,
        "type": "number | string",
        "required": false,
        "description": "The weight this file holds: a number from 100 to 900 in hundreds, `normal` or `bold`, or for a variable font the lightest and the heaviest it draws, such as `100 900`. Without it, 400."
      },
      {
        "path": "design.fonts[].style",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The style this file holds: `normal` or `italic`. Without it, `normal`.",
        "values": [
          "normal",
          "italic"
        ]
      },
      {
        "path": "design.css",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "CSS of your own for the whole message, up to 20000 characters. It goes into the head after the rules the design makes, and reaches a block by its `className`. A rule that has to beat the style a block carries needs `!important`. `</style`, `@import`, `expression(`, `javascript:`, `behavior:`, `-moz-binding` are refused."
      },
      {
        "path": "design.body",
        "depth": 1,
        "type": "object[]",
        "required": true,
        "description": "The blocks of the message, from top to bottom. A design holds 500 blocks at most, counting the ones inside others, and they sit 8 deep at most."
      },
      {
        "path": "design.body[].kind",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What the block is. `Section`, `Row`, `Column` and `Container` hold other blocks. `Text`, `Heading`, `Button`, `Link`, `Markdown`, `CodeBlock` and `CodeInline` hold text. `Img` is an image, `Hr` a line and `Html` custom code: HTML of your own that goes into the message as it is.",
        "values": [
          "Section",
          "Row",
          "Column",
          "Container",
          "Text",
          "Heading",
          "Button",
          "Link",
          "Img",
          "Hr",
          "Markdown",
          "CodeBlock",
          "CodeInline",
          "Html"
        ]
      },
      {
        "path": "design.body[].id",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "A name for the block that no other block of the design has: lowercase letters, digits and hyphens. Leave it out and the block gets one."
      },
      {
        "path": "design.body[].style",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS for the block, by property name, such as `{ \"fontSize\": \"16px\", \"color\": \"#111111\" }`. Only properties that work in mail are taken."
      },
      {
        "path": "design.body[].align",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Where the block sits across its line: `left`, `center` or `right`.",
        "values": [
          "left",
          "center",
          "right"
        ]
      },
      {
        "path": "design.body[].className",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Class names for the block, one or several with one space between them, such as `hero wide`, 200 characters at most. The `css` of the design reaches the block by them. A name cannot start with `r-`."
      },
      {
        "path": "design.body[].only",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The one kind of screen the block shows on: `desktop` hides it on a phone, and `phone` shows it on a phone and nowhere else. Without it, the block shows everywhere.",
        "values": [
          "desktop",
          "phone"
        ]
      },
      {
        "path": "design.body[].phone",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS that takes the place of the style of the block on a phone, a screen up to 600 pixels wide, by property name, such as `{ \"fontSize\": \"14px\", \"padding\": \"12px\" }`. It takes: fontSize, lineHeight, textAlign, padding, paddingTop, paddingRight, paddingBottom, paddingLeft, margin, marginTop, marginRight, marginBottom, marginLeft, width, maxWidth, height."
      },
      {
        "path": "design.body[].dark",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "Colours that take the place of the ones of the block for a reader in dark mode, by property name, such as `{ \"color\": \"#f4f4f5\" }`. It takes: color, backgroundColor, borderColor."
      },
      {
        "path": "design.body[].text",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The words of a block that holds text, up to 20000 characters. `{{NAME}}` marks a variable. A `Markdown` block takes Markdown here, a `CodeBlock` takes the code and an `Html` block takes its HTML, up to 60000 characters."
      },
      {
        "path": "design.body[].children",
        "depth": 2,
        "type": "unknown[]",
        "required": false,
        "description": "The blocks inside a `Section`, a `Row`, a `Column` or a `Container`, each shaped like a block of `body`. A `Row` takes `Column` blocks only, and a `Column` sits in a `Row` only.",
        "note": "Up to 500 items."
      },
      {
        "path": "design.body[].href",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Where a `Button` or a `Link` leads: a full address, or one variable as the whole value, such as `{{URL}}`.",
        "note": "Up to 2,048 characters."
      },
      {
        "path": "design.body[].target",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Where the link opens: `_blank` for a new tab or `_self`. Without it, `_blank`.",
        "values": [
          "_blank",
          "_self"
        ]
      },
      {
        "path": "design.body[].src",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The address of the picture of an `Img`: a full address, or one variable as the whole value.",
        "note": "Up to 2,048 characters."
      },
      {
        "path": "design.body[].alt",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "What the picture of an `Img` shows, in words, for someone who cannot see it.",
        "note": "Up to 512 characters."
      },
      {
        "path": "design.body[].width",
        "depth": 2,
        "type": "string | number",
        "required": false,
        "description": "The width of an `Img` or a `Column`: a number of pixels, or a length such as `50%`.",
        "note": "Up to 32 characters."
      },
      {
        "path": "design.body[].height",
        "depth": 2,
        "type": "string | number",
        "required": false,
        "description": "The height of an `Img`: a number of pixels, or a length.",
        "note": "Up to 32 characters."
      },
      {
        "path": "design.body[].valign",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Where the content of a `Column` sits: `top`, `middle` or `bottom`.",
        "values": [
          "top",
          "middle",
          "bottom"
        ]
      },
      {
        "path": "design.body[].as",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The level of a `Heading`, from `h1` to `h6`. Without it, `h1`.",
        "values": [
          "h1",
          "h2",
          "h3",
          "h4",
          "h5",
          "h6"
        ]
      },
      {
        "path": "design.body[].language",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The language of a `CodeBlock`, such as `typescript` or `bash`. One it does not know is shown as plain text.",
        "note": "Up to 64 characters."
      },
      {
        "path": "design.body[].theme",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The colours of a `CodeBlock`: `oneDark`, `oneLight`, `dracula`, `nord`, `vscDarkPlus`, `vs`, `ghcolors` or `materialLight`. Without it, or with a name it does not know, `oneDark`.",
        "note": "Up to 64 characters."
      },
      {
        "path": "design.body[].lineNumbers",
        "depth": 2,
        "type": "boolean",
        "required": false,
        "description": "Whether a `CodeBlock` numbers its lines."
      },
      {
        "path": "design.body[].stack",
        "depth": 2,
        "type": "boolean",
        "required": false,
        "description": "`true` puts the columns of a `Row` under each other on a phone. Only a `Row` takes it."
      },
      {
        "path": "text",
        "depth": 0,
        "type": "string | null",
        "required": false,
        "description": "The message as plain text, for mail apps that show no HTML. `{{NAME}}` marks a variable. `null` for none. Leave it out with `design`, and for a template built from blocks.",
        "note": "Up to 200,000 characters."
      },
      {
        "path": "from",
        "depth": 0,
        "type": "\"\" | string",
        "required": false,
        "description": "The sender an email built from it gets when the send names none, such as `Acme <hello@mail.example.com>`. Empty for none.",
        "note": "Up to 500 characters."
      },
      {
        "path": "replyTo",
        "depth": 0,
        "type": "\"\" | string",
        "required": false,
        "description": "The address replies go to when the send names none. Empty to leave it to the default of the workspace."
      },
      {
        "path": "defaults",
        "depth": 0,
        "type": "Record<string, string>",
        "required": false,
        "description": "A value for a variable, by name, used when a send gives none for it, such as `{ \"PLAN\": \"Free\" }`. It replaces the defaults saved before."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"template\"",
        "required": true,
        "description": "Always `template`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the template."
      },
      {
        "path": "name",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The name of the template."
      },
      {
        "path": "alias",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "A short name of your own to send with in place of the id, such as `welcome`."
      },
      {
        "path": "status",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "`draft` until it is published, `published` after that.",
        "values": [
          "draft",
          "published"
        ]
      },
      {
        "path": "subject",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The subject line, as last saved."
      },
      {
        "path": "html",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The HTML, as last saved."
      },
      {
        "path": "text",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The plain text version, as last saved, or `null` when it has none."
      },
      {
        "path": "from",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The sender an email built from it gets when the send names none. Empty for none."
      },
      {
        "path": "replyTo",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The address replies go to when the send names none. Empty to leave it to the default of the workspace."
      },
      {
        "path": "defaults",
        "depth": 0,
        "type": "Record<string, string>",
        "required": true,
        "description": "A value for a variable, by name, used when a send gives none for it."
      },
      {
        "path": "design",
        "depth": 0,
        "type": "object | null",
        "required": true,
        "description": "The blocks the template is built from, or `null` for a template written as HTML. When it is set, `html` and `text` are made from it."
      },
      {
        "path": "design.preview",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "The line a mail app shows beside the subject before the message is opened. `{{NAME}}` marks a variable."
      },
      {
        "path": "design.style",
        "depth": 1,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS for the whole message, by property name. A background colour fills the page, a `maxWidth` centres the content, and `fontFamily`, `fontSize` and `lineHeight` are what text gets unless a block sets its own."
      },
      {
        "path": "design.dark",
        "depth": 1,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "Colours for the whole message for a reader in dark mode, by property name: `backgroundColor` fills the page, and `color` and `borderColor` go to the content. It takes: color, backgroundColor, borderColor."
      },
      {
        "path": "design.fonts",
        "depth": 1,
        "type": "object[]",
        "required": false,
        "description": "Fonts the message loads from an address of your own, 4 at most. A block or the page uses one by naming its `family` in `fontFamily`, and gets its `fallback` added for the mail apps that load no web fonts."
      },
      {
        "path": "design.fonts[].family",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The name of the font, such as `Inter`. A block or the page uses the font by naming it in `fontFamily`."
      },
      {
        "path": "design.fonts[].fallback",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The fonts to use where this one does not load, the one you want most first, such as `Helvetica, Arial, sans-serif`. Pick fonts every device has."
      },
      {
        "path": "design.fonts[].url",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The full `https` address of the font file: one this service serves, from an upload or one of the fonts it hosts, or one on your own domain or a CDN, which is copied here before mail links it. It cannot be a variable."
      },
      {
        "path": "design.fonts[].format",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The format of the file: `woff2`, `woff`, `truetype` or `opentype`.",
        "values": [
          "woff2",
          "woff",
          "truetype",
          "opentype"
        ]
      },
      {
        "path": "design.fonts[].weight",
        "depth": 2,
        "type": "number | string",
        "required": false,
        "description": "The weight this file holds: a number from 100 to 900 in hundreds, `normal` or `bold`, or for a variable font the lightest and the heaviest it draws, such as `100 900`. Without it, 400."
      },
      {
        "path": "design.fonts[].style",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The style this file holds: `normal` or `italic`. Without it, `normal`.",
        "values": [
          "normal",
          "italic"
        ]
      },
      {
        "path": "design.css",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "CSS of your own for the whole message, up to 20000 characters. It goes into the head after the rules the design makes, and reaches a block by its `className`. A rule that has to beat the style a block carries needs `!important`. `</style`, `@import`, `expression(`, `javascript:`, `behavior:`, `-moz-binding` are refused."
      },
      {
        "path": "design.body",
        "depth": 1,
        "type": "object[]",
        "required": true,
        "description": "The blocks of the message, from top to bottom. A design holds 500 blocks at most, counting the ones inside others, and they sit 8 deep at most."
      },
      {
        "path": "design.body[].kind",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What the block is. `Section`, `Row`, `Column` and `Container` hold other blocks. `Text`, `Heading`, `Button`, `Link`, `Markdown`, `CodeBlock` and `CodeInline` hold text. `Img` is an image, `Hr` a line and `Html` custom code: HTML of your own that goes into the message as it is.",
        "values": [
          "Section",
          "Row",
          "Column",
          "Container",
          "Text",
          "Heading",
          "Button",
          "Link",
          "Img",
          "Hr",
          "Markdown",
          "CodeBlock",
          "CodeInline",
          "Html"
        ]
      },
      {
        "path": "design.body[].id",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The id of the block. No other block of the design has it."
      },
      {
        "path": "design.body[].style",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS for the block, by property name, such as `{ \"fontSize\": \"16px\", \"color\": \"#111111\" }`. Only properties that work in mail are taken."
      },
      {
        "path": "design.body[].align",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Where the block sits across its line: `left`, `center` or `right`.",
        "values": [
          "left",
          "center",
          "right"
        ]
      },
      {
        "path": "design.body[].className",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Class names for the block, one or several with one space between them, such as `hero wide`, 200 characters at most. The `css` of the design reaches the block by them. A name cannot start with `r-`."
      },
      {
        "path": "design.body[].only",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The one kind of screen the block shows on: `desktop` hides it on a phone, and `phone` shows it on a phone and nowhere else. Without it, the block shows everywhere.",
        "values": [
          "desktop",
          "phone"
        ]
      },
      {
        "path": "design.body[].phone",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS that takes the place of the style of the block on a phone, a screen up to 600 pixels wide, by property name, such as `{ \"fontSize\": \"14px\", \"padding\": \"12px\" }`. It takes: fontSize, lineHeight, textAlign, padding, paddingTop, paddingRight, paddingBottom, paddingLeft, margin, marginTop, marginRight, marginBottom, marginLeft, width, maxWidth, height."
      },
      {
        "path": "design.body[].dark",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "Colours that take the place of the ones of the block for a reader in dark mode, by property name, such as `{ \"color\": \"#f4f4f5\" }`. It takes: color, backgroundColor, borderColor."
      },
      {
        "path": "design.body[].text",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The words of a block that holds text, up to 20000 characters. `{{NAME}}` marks a variable. A `Markdown` block takes Markdown here, a `CodeBlock` takes the code and an `Html` block takes its HTML, up to 60000 characters."
      },
      {
        "path": "design.body[].children",
        "depth": 2,
        "type": "unknown[]",
        "required": false,
        "description": "The blocks inside a `Section`, a `Row`, a `Column` or a `Container`, each shaped like a block of `body`. A `Row` takes `Column` blocks only, and a `Column` sits in a `Row` only."
      },
      {
        "path": "design.body[].href",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Where a `Button` or a `Link` leads: a full address, or one variable as the whole value, such as `{{URL}}`."
      },
      {
        "path": "design.body[].target",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Where the link opens: `_blank` for a new tab or `_self`. Without it, `_blank`.",
        "values": [
          "_blank",
          "_self"
        ]
      },
      {
        "path": "design.body[].src",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The address of the picture of an `Img`: a full address, or one variable as the whole value."
      },
      {
        "path": "design.body[].alt",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "What the picture of an `Img` shows, in words, for someone who cannot see it."
      },
      {
        "path": "design.body[].width",
        "depth": 2,
        "type": "string | number",
        "required": false,
        "description": "The width of an `Img` or a `Column`: a number of pixels, or a length such as `50%`."
      },
      {
        "path": "design.body[].height",
        "depth": 2,
        "type": "string | number",
        "required": false,
        "description": "The height of an `Img`: a number of pixels, or a length."
      },
      {
        "path": "design.body[].valign",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Where the content of a `Column` sits: `top`, `middle` or `bottom`.",
        "values": [
          "top",
          "middle",
          "bottom"
        ]
      },
      {
        "path": "design.body[].as",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The level of a `Heading`, from `h1` to `h6`. Without it, `h1`.",
        "values": [
          "h1",
          "h2",
          "h3",
          "h4",
          "h5",
          "h6"
        ]
      },
      {
        "path": "design.body[].language",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The language of a `CodeBlock`, such as `typescript` or `bash`. One it does not know is shown as plain text."
      },
      {
        "path": "design.body[].theme",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The colours of a `CodeBlock`: `oneDark`, `oneLight`, `dracula`, `nord`, `vscDarkPlus`, `vs`, `ghcolors` or `materialLight`. Without it, or with a name it does not know, `oneDark`."
      },
      {
        "path": "design.body[].lineNumbers",
        "depth": 2,
        "type": "boolean",
        "required": false,
        "description": "Whether a `CodeBlock` numbers its lines."
      },
      {
        "path": "design.body[].stack",
        "depth": 2,
        "type": "boolean",
        "required": false,
        "description": "`true` puts the columns of a `Row` under each other on a phone. Only a `Row` takes it."
      },
      {
        "path": "layout",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "How its preview is drawn in the dashboard.",
        "values": [
          "start",
          "center",
          "split"
        ]
      },
      {
        "path": "variables",
        "depth": 0,
        "type": "string[]",
        "required": true,
        "description": "The names of the `{{NAME}}` variables in the subject, the HTML and the plain text."
      },
      {
        "path": "version",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "How many times it was published. 0 for a template that never was."
      },
      {
        "path": "publishedAt",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "When it was last published, or `null`."
      },
      {
        "path": "changed",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "Whether what is saved differs from what was last published. Emails use the published version until you publish again."
      },
      {
        "path": "updatedAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When it was last saved."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the template was made."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_TEMPLATES_EDIT,
    "call": "edit",
    "scope": "templates:write",
    "alsoNeeds": null,
    "tool": "templates_edit",
    "command": "opensend templates edit",
    "sdk": true,
    "signedIn": false,
    "namespace": "templates",
    "input": [
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the item.",
        "note": "Up to 64 characters."
      },
      {
        "path": "operations",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "What to change, in order: 1 to 50 operations. Each one works on the design the one before it left, and the design has to hold after each. When one is refused, nothing is saved."
      },
      {
        "path": "operations[].op",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What to do: `insert` adds a block, `update` changes one, `move` puts one somewhere else, `remove` takes one out with everything inside it, `duplicate` copies one right after itself with new ids, and `page` changes the style, the dark mode colours, the preview, the fonts or the CSS of the whole message.",
        "values": [
          "insert",
          "update",
          "move",
          "remove",
          "duplicate",
          "page"
        ]
      },
      {
        "path": "operations[].id",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `update`, `move`, `remove` and `duplicate`: the id of the block."
      },
      {
        "path": "operations[].block",
        "depth": 1,
        "type": "object",
        "required": false,
        "description": "For `insert`: the block to add, shaped like a block of the `body` of a design, with `children` when it holds other blocks. Without an `id` it gets one."
      },
      {
        "path": "operations[].block.kind",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What the block is. `Section`, `Row`, `Column` and `Container` hold other blocks. `Text`, `Heading`, `Button`, `Link`, `Markdown`, `CodeBlock` and `CodeInline` hold text. `Img` is an image, `Hr` a line and `Html` custom code: HTML of your own that goes into the message as it is.",
        "values": [
          "Section",
          "Row",
          "Column",
          "Container",
          "Text",
          "Heading",
          "Button",
          "Link",
          "Img",
          "Hr",
          "Markdown",
          "CodeBlock",
          "CodeInline",
          "Html"
        ]
      },
      {
        "path": "operations[].block.id",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "A name for the block that no other block of the design has: lowercase letters, digits and hyphens. Leave it out and the block gets one."
      },
      {
        "path": "operations[].block.style",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS for the block, by property name, such as `{ \"fontSize\": \"16px\", \"color\": \"#111111\" }`. Only properties that work in mail are taken."
      },
      {
        "path": "operations[].block.align",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Where the block sits across its line: `left`, `center` or `right`.",
        "values": [
          "left",
          "center",
          "right"
        ]
      },
      {
        "path": "operations[].block.className",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Class names for the block, one or several with one space between them, such as `hero wide`, 200 characters at most. The `css` of the design reaches the block by them. A name cannot start with `r-`."
      },
      {
        "path": "operations[].block.only",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The one kind of screen the block shows on: `desktop` hides it on a phone, and `phone` shows it on a phone and nowhere else. Without it, the block shows everywhere.",
        "values": [
          "desktop",
          "phone"
        ]
      },
      {
        "path": "operations[].block.phone",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS that takes the place of the style of the block on a phone, a screen up to 600 pixels wide, by property name, such as `{ \"fontSize\": \"14px\", \"padding\": \"12px\" }`. It takes: fontSize, lineHeight, textAlign, padding, paddingTop, paddingRight, paddingBottom, paddingLeft, margin, marginTop, marginRight, marginBottom, marginLeft, width, maxWidth, height."
      },
      {
        "path": "operations[].block.dark",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "Colours that take the place of the ones of the block for a reader in dark mode, by property name, such as `{ \"color\": \"#f4f4f5\" }`. It takes: color, backgroundColor, borderColor."
      },
      {
        "path": "operations[].block.text",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The words of a block that holds text, up to 20000 characters. `{{NAME}}` marks a variable. A `Markdown` block takes Markdown here, a `CodeBlock` takes the code and an `Html` block takes its HTML, up to 60000 characters."
      },
      {
        "path": "operations[].block.children",
        "depth": 2,
        "type": "unknown[]",
        "required": false,
        "description": "The blocks inside a `Section`, a `Row`, a `Column` or a `Container`, each shaped like a block of `body`. A `Row` takes `Column` blocks only, and a `Column` sits in a `Row` only.",
        "note": "Up to 500 items."
      },
      {
        "path": "operations[].block.href",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Where a `Button` or a `Link` leads: a full address, or one variable as the whole value, such as `{{URL}}`.",
        "note": "Up to 2,048 characters."
      },
      {
        "path": "operations[].block.target",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Where the link opens: `_blank` for a new tab or `_self`. Without it, `_blank`.",
        "values": [
          "_blank",
          "_self"
        ]
      },
      {
        "path": "operations[].block.src",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The address of the picture of an `Img`: a full address, or one variable as the whole value.",
        "note": "Up to 2,048 characters."
      },
      {
        "path": "operations[].block.alt",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "What the picture of an `Img` shows, in words, for someone who cannot see it.",
        "note": "Up to 512 characters."
      },
      {
        "path": "operations[].block.width",
        "depth": 2,
        "type": "string | number",
        "required": false,
        "description": "The width of an `Img` or a `Column`: a number of pixels, or a length such as `50%`.",
        "note": "Up to 32 characters."
      },
      {
        "path": "operations[].block.height",
        "depth": 2,
        "type": "string | number",
        "required": false,
        "description": "The height of an `Img`: a number of pixels, or a length.",
        "note": "Up to 32 characters."
      },
      {
        "path": "operations[].block.valign",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Where the content of a `Column` sits: `top`, `middle` or `bottom`.",
        "values": [
          "top",
          "middle",
          "bottom"
        ]
      },
      {
        "path": "operations[].block.as",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The level of a `Heading`, from `h1` to `h6`. Without it, `h1`.",
        "values": [
          "h1",
          "h2",
          "h3",
          "h4",
          "h5",
          "h6"
        ]
      },
      {
        "path": "operations[].block.language",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The language of a `CodeBlock`, such as `typescript` or `bash`. One it does not know is shown as plain text.",
        "note": "Up to 64 characters."
      },
      {
        "path": "operations[].block.theme",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The colours of a `CodeBlock`: `oneDark`, `oneLight`, `dracula`, `nord`, `vscDarkPlus`, `vs`, `ghcolors` or `materialLight`. Without it, or with a name it does not know, `oneDark`.",
        "note": "Up to 64 characters."
      },
      {
        "path": "operations[].block.lineNumbers",
        "depth": 2,
        "type": "boolean",
        "required": false,
        "description": "Whether a `CodeBlock` numbers its lines."
      },
      {
        "path": "operations[].block.stack",
        "depth": 2,
        "type": "boolean",
        "required": false,
        "description": "`true` puts the columns of a `Row` under each other on a phone. Only a `Row` takes it."
      },
      {
        "path": "operations[].parent",
        "depth": 1,
        "type": "string | null",
        "required": false,
        "description": "For `insert` and `move`: the id of the block that takes it, which is a `Section`, a `Row`, a `Column` or a `Container`. Leave it out, or give `null`, for the top level of the message."
      },
      {
        "path": "operations[].index",
        "depth": 1,
        "type": "integer",
        "required": false,
        "description": "For `insert` and `move`: where the block ends up among the blocks of its parent, counted from 0. Leave it out for the end."
      },
      {
        "path": "operations[].set",
        "depth": 1,
        "type": "object",
        "required": false,
        "description": "For `update`: the fields of the block to change, by name. A field set to `null` is taken off the block. `kind`, `id` and `children` cannot be changed, and `style`, `phone` and `dark` have fields of their own in the operation."
      },
      {
        "path": "operations[].set.align",
        "depth": 2,
        "type": "string | null",
        "required": false,
        "description": "Where the block sits across its line: `left`, `center` or `right`.",
        "values": [
          "left",
          "center",
          "right"
        ]
      },
      {
        "path": "operations[].set.className",
        "depth": 2,
        "type": "string | null",
        "required": false,
        "description": "Class names for the block, one or several with one space between them, such as `hero wide`, 200 characters at most. The `css` of the design reaches the block by them. A name cannot start with `r-`."
      },
      {
        "path": "operations[].set.only",
        "depth": 2,
        "type": "string | null",
        "required": false,
        "description": "The one kind of screen the block shows on: `desktop` hides it on a phone, and `phone` shows it on a phone and nowhere else. Without it, the block shows everywhere.",
        "values": [
          "desktop",
          "phone"
        ]
      },
      {
        "path": "operations[].set.text",
        "depth": 2,
        "type": "string | null",
        "required": false,
        "description": "The words of a block that holds text, up to 20000 characters. `{{NAME}}` marks a variable. A `Markdown` block takes Markdown here, a `CodeBlock` takes the code and an `Html` block takes its HTML, up to 60000 characters."
      },
      {
        "path": "operations[].set.href",
        "depth": 2,
        "type": "string | null",
        "required": false,
        "description": "Where a `Button` or a `Link` leads: a full address, or one variable as the whole value, such as `{{URL}}`.",
        "note": "Up to 2,048 characters."
      },
      {
        "path": "operations[].set.target",
        "depth": 2,
        "type": "string | null",
        "required": false,
        "description": "Where the link opens: `_blank` for a new tab or `_self`. Without it, `_blank`.",
        "values": [
          "_blank",
          "_self"
        ]
      },
      {
        "path": "operations[].set.src",
        "depth": 2,
        "type": "string | null",
        "required": false,
        "description": "The address of the picture of an `Img`: a full address, or one variable as the whole value.",
        "note": "Up to 2,048 characters."
      },
      {
        "path": "operations[].set.alt",
        "depth": 2,
        "type": "string | null",
        "required": false,
        "description": "What the picture of an `Img` shows, in words, for someone who cannot see it.",
        "note": "Up to 512 characters."
      },
      {
        "path": "operations[].set.width",
        "depth": 2,
        "type": "string | number | null",
        "required": false,
        "description": "The width of an `Img` or a `Column`: a number of pixels, or a length such as `50%`."
      },
      {
        "path": "operations[].set.height",
        "depth": 2,
        "type": "string | number | null",
        "required": false,
        "description": "The height of an `Img`: a number of pixels, or a length."
      },
      {
        "path": "operations[].set.valign",
        "depth": 2,
        "type": "string | null",
        "required": false,
        "description": "Where the content of a `Column` sits: `top`, `middle` or `bottom`.",
        "values": [
          "top",
          "middle",
          "bottom"
        ]
      },
      {
        "path": "operations[].set.as",
        "depth": 2,
        "type": "string | null",
        "required": false,
        "description": "The level of a `Heading`, from `h1` to `h6`. Without it, `h1`.",
        "values": [
          "h1",
          "h2",
          "h3",
          "h4",
          "h5",
          "h6"
        ]
      },
      {
        "path": "operations[].set.language",
        "depth": 2,
        "type": "string | null",
        "required": false,
        "description": "The language of a `CodeBlock`, such as `typescript` or `bash`. One it does not know is shown as plain text.",
        "note": "Up to 64 characters."
      },
      {
        "path": "operations[].set.theme",
        "depth": 2,
        "type": "string | null",
        "required": false,
        "description": "The colours of a `CodeBlock`: `oneDark`, `oneLight`, `dracula`, `nord`, `vscDarkPlus`, `vs`, `ghcolors` or `materialLight`. Without it, or with a name it does not know, `oneDark`.",
        "note": "Up to 64 characters."
      },
      {
        "path": "operations[].set.lineNumbers",
        "depth": 2,
        "type": "boolean | null",
        "required": false,
        "description": "Whether a `CodeBlock` numbers its lines."
      },
      {
        "path": "operations[].set.stack",
        "depth": 2,
        "type": "boolean | null",
        "required": false,
        "description": "`true` puts the columns of a `Row` under each other on a phone. Only a `Row` takes it."
      },
      {
        "path": "operations[].style",
        "depth": 1,
        "type": "Record<string, string | number | null>",
        "required": false,
        "description": "For `update` and `page`: CSS to merge into the style of the block or of the whole message, by property name. A property set to `null` is taken out."
      },
      {
        "path": "operations[].preview",
        "depth": 1,
        "type": "string | null",
        "required": false,
        "description": "For `page`: the line a mail app shows beside the subject before the message is opened. `null` takes it out.",
        "note": "Up to 256 characters."
      },
      {
        "path": "operations[].fonts",
        "depth": 1,
        "type": "object[] | null",
        "required": false,
        "description": "For `page`: the fonts of the message as the whole list, each shaped like a font of a design. `null` takes them all out.",
        "note": "Up to 4 items."
      },
      {
        "path": "operations[].fonts[].family",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The name of the font, such as `Inter`. A block or the page uses the font by naming it in `fontFamily`."
      },
      {
        "path": "operations[].fonts[].fallback",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The fonts to use where this one does not load, the one you want most first, such as `Helvetica, Arial, sans-serif`. Pick fonts every device has."
      },
      {
        "path": "operations[].fonts[].url",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The full `https` address of the font file: one this service serves, from an upload or one of the fonts it hosts, or one on your own domain or a CDN, which is copied here before mail links it. It cannot be a variable.",
        "note": "Up to 2,048 characters."
      },
      {
        "path": "operations[].fonts[].format",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The format of the file: `woff2`, `woff`, `truetype` or `opentype`.",
        "values": [
          "woff2",
          "woff",
          "truetype",
          "opentype"
        ]
      },
      {
        "path": "operations[].fonts[].weight",
        "depth": 2,
        "type": "number | string",
        "required": false,
        "description": "The weight this file holds: a number from 100 to 900 in hundreds, `normal` or `bold`, or for a variable font the lightest and the heaviest it draws, such as `100 900`. Without it, 400."
      },
      {
        "path": "operations[].fonts[].style",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The style this file holds: `normal` or `italic`. Without it, `normal`.",
        "values": [
          "normal",
          "italic"
        ]
      },
      {
        "path": "operations[].phone",
        "depth": 1,
        "type": "Record<string, string | number | null>",
        "required": false,
        "description": "For `update`: CSS to merge into the phone style of the block, by property name. A property set to `null` is taken out."
      },
      {
        "path": "operations[].dark",
        "depth": 1,
        "type": "Record<string, string | number | null>",
        "required": false,
        "description": "For `update` and `page`: colours to merge into the dark mode colours of the block or of the whole message, by property name. A property set to `null` is taken out."
      },
      {
        "path": "operations[].css",
        "depth": 1,
        "type": "string | null",
        "required": false,
        "description": "For `page`: the CSS of the whole message, as the whole text. `null` takes it out.",
        "note": "Up to 20,000 characters."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"template\"",
        "required": true,
        "description": "Always `template`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the template."
      },
      {
        "path": "name",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The name of the template."
      },
      {
        "path": "alias",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "A short name of your own to send with in place of the id, such as `welcome`."
      },
      {
        "path": "status",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "`draft` until it is published, `published` after that.",
        "values": [
          "draft",
          "published"
        ]
      },
      {
        "path": "subject",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The subject line, as last saved."
      },
      {
        "path": "html",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The HTML, as last saved."
      },
      {
        "path": "text",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The plain text version, as last saved, or `null` when it has none."
      },
      {
        "path": "from",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The sender an email built from it gets when the send names none. Empty for none."
      },
      {
        "path": "replyTo",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The address replies go to when the send names none. Empty to leave it to the default of the workspace."
      },
      {
        "path": "defaults",
        "depth": 0,
        "type": "Record<string, string>",
        "required": true,
        "description": "A value for a variable, by name, used when a send gives none for it."
      },
      {
        "path": "design",
        "depth": 0,
        "type": "object | null",
        "required": true,
        "description": "The blocks the template is built from, or `null` for a template written as HTML. When it is set, `html` and `text` are made from it."
      },
      {
        "path": "design.preview",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "The line a mail app shows beside the subject before the message is opened. `{{NAME}}` marks a variable."
      },
      {
        "path": "design.style",
        "depth": 1,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS for the whole message, by property name. A background colour fills the page, a `maxWidth` centres the content, and `fontFamily`, `fontSize` and `lineHeight` are what text gets unless a block sets its own."
      },
      {
        "path": "design.dark",
        "depth": 1,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "Colours for the whole message for a reader in dark mode, by property name: `backgroundColor` fills the page, and `color` and `borderColor` go to the content. It takes: color, backgroundColor, borderColor."
      },
      {
        "path": "design.fonts",
        "depth": 1,
        "type": "object[]",
        "required": false,
        "description": "Fonts the message loads from an address of your own, 4 at most. A block or the page uses one by naming its `family` in `fontFamily`, and gets its `fallback` added for the mail apps that load no web fonts."
      },
      {
        "path": "design.fonts[].family",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The name of the font, such as `Inter`. A block or the page uses the font by naming it in `fontFamily`."
      },
      {
        "path": "design.fonts[].fallback",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The fonts to use where this one does not load, the one you want most first, such as `Helvetica, Arial, sans-serif`. Pick fonts every device has."
      },
      {
        "path": "design.fonts[].url",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The full `https` address of the font file: one this service serves, from an upload or one of the fonts it hosts, or one on your own domain or a CDN, which is copied here before mail links it. It cannot be a variable."
      },
      {
        "path": "design.fonts[].format",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The format of the file: `woff2`, `woff`, `truetype` or `opentype`.",
        "values": [
          "woff2",
          "woff",
          "truetype",
          "opentype"
        ]
      },
      {
        "path": "design.fonts[].weight",
        "depth": 2,
        "type": "number | string",
        "required": false,
        "description": "The weight this file holds: a number from 100 to 900 in hundreds, `normal` or `bold`, or for a variable font the lightest and the heaviest it draws, such as `100 900`. Without it, 400."
      },
      {
        "path": "design.fonts[].style",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The style this file holds: `normal` or `italic`. Without it, `normal`.",
        "values": [
          "normal",
          "italic"
        ]
      },
      {
        "path": "design.css",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "CSS of your own for the whole message, up to 20000 characters. It goes into the head after the rules the design makes, and reaches a block by its `className`. A rule that has to beat the style a block carries needs `!important`. `</style`, `@import`, `expression(`, `javascript:`, `behavior:`, `-moz-binding` are refused."
      },
      {
        "path": "design.body",
        "depth": 1,
        "type": "object[]",
        "required": true,
        "description": "The blocks of the message, from top to bottom. A design holds 500 blocks at most, counting the ones inside others, and they sit 8 deep at most."
      },
      {
        "path": "design.body[].kind",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What the block is. `Section`, `Row`, `Column` and `Container` hold other blocks. `Text`, `Heading`, `Button`, `Link`, `Markdown`, `CodeBlock` and `CodeInline` hold text. `Img` is an image, `Hr` a line and `Html` custom code: HTML of your own that goes into the message as it is.",
        "values": [
          "Section",
          "Row",
          "Column",
          "Container",
          "Text",
          "Heading",
          "Button",
          "Link",
          "Img",
          "Hr",
          "Markdown",
          "CodeBlock",
          "CodeInline",
          "Html"
        ]
      },
      {
        "path": "design.body[].id",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The id of the block. No other block of the design has it."
      },
      {
        "path": "design.body[].style",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS for the block, by property name, such as `{ \"fontSize\": \"16px\", \"color\": \"#111111\" }`. Only properties that work in mail are taken."
      },
      {
        "path": "design.body[].align",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Where the block sits across its line: `left`, `center` or `right`.",
        "values": [
          "left",
          "center",
          "right"
        ]
      },
      {
        "path": "design.body[].className",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Class names for the block, one or several with one space between them, such as `hero wide`, 200 characters at most. The `css` of the design reaches the block by them. A name cannot start with `r-`."
      },
      {
        "path": "design.body[].only",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The one kind of screen the block shows on: `desktop` hides it on a phone, and `phone` shows it on a phone and nowhere else. Without it, the block shows everywhere.",
        "values": [
          "desktop",
          "phone"
        ]
      },
      {
        "path": "design.body[].phone",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS that takes the place of the style of the block on a phone, a screen up to 600 pixels wide, by property name, such as `{ \"fontSize\": \"14px\", \"padding\": \"12px\" }`. It takes: fontSize, lineHeight, textAlign, padding, paddingTop, paddingRight, paddingBottom, paddingLeft, margin, marginTop, marginRight, marginBottom, marginLeft, width, maxWidth, height."
      },
      {
        "path": "design.body[].dark",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "Colours that take the place of the ones of the block for a reader in dark mode, by property name, such as `{ \"color\": \"#f4f4f5\" }`. It takes: color, backgroundColor, borderColor."
      },
      {
        "path": "design.body[].text",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The words of a block that holds text, up to 20000 characters. `{{NAME}}` marks a variable. A `Markdown` block takes Markdown here, a `CodeBlock` takes the code and an `Html` block takes its HTML, up to 60000 characters."
      },
      {
        "path": "design.body[].children",
        "depth": 2,
        "type": "unknown[]",
        "required": false,
        "description": "The blocks inside a `Section`, a `Row`, a `Column` or a `Container`, each shaped like a block of `body`. A `Row` takes `Column` blocks only, and a `Column` sits in a `Row` only."
      },
      {
        "path": "design.body[].href",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Where a `Button` or a `Link` leads: a full address, or one variable as the whole value, such as `{{URL}}`."
      },
      {
        "path": "design.body[].target",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Where the link opens: `_blank` for a new tab or `_self`. Without it, `_blank`.",
        "values": [
          "_blank",
          "_self"
        ]
      },
      {
        "path": "design.body[].src",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The address of the picture of an `Img`: a full address, or one variable as the whole value."
      },
      {
        "path": "design.body[].alt",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "What the picture of an `Img` shows, in words, for someone who cannot see it."
      },
      {
        "path": "design.body[].width",
        "depth": 2,
        "type": "string | number",
        "required": false,
        "description": "The width of an `Img` or a `Column`: a number of pixels, or a length such as `50%`."
      },
      {
        "path": "design.body[].height",
        "depth": 2,
        "type": "string | number",
        "required": false,
        "description": "The height of an `Img`: a number of pixels, or a length."
      },
      {
        "path": "design.body[].valign",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Where the content of a `Column` sits: `top`, `middle` or `bottom`.",
        "values": [
          "top",
          "middle",
          "bottom"
        ]
      },
      {
        "path": "design.body[].as",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The level of a `Heading`, from `h1` to `h6`. Without it, `h1`.",
        "values": [
          "h1",
          "h2",
          "h3",
          "h4",
          "h5",
          "h6"
        ]
      },
      {
        "path": "design.body[].language",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The language of a `CodeBlock`, such as `typescript` or `bash`. One it does not know is shown as plain text."
      },
      {
        "path": "design.body[].theme",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The colours of a `CodeBlock`: `oneDark`, `oneLight`, `dracula`, `nord`, `vscDarkPlus`, `vs`, `ghcolors` or `materialLight`. Without it, or with a name it does not know, `oneDark`."
      },
      {
        "path": "design.body[].lineNumbers",
        "depth": 2,
        "type": "boolean",
        "required": false,
        "description": "Whether a `CodeBlock` numbers its lines."
      },
      {
        "path": "design.body[].stack",
        "depth": 2,
        "type": "boolean",
        "required": false,
        "description": "`true` puts the columns of a `Row` under each other on a phone. Only a `Row` takes it."
      },
      {
        "path": "layout",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "How its preview is drawn in the dashboard.",
        "values": [
          "start",
          "center",
          "split"
        ]
      },
      {
        "path": "variables",
        "depth": 0,
        "type": "string[]",
        "required": true,
        "description": "The names of the `{{NAME}}` variables in the subject, the HTML and the plain text."
      },
      {
        "path": "version",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "How many times it was published. 0 for a template that never was."
      },
      {
        "path": "publishedAt",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "When it was last published, or `null`."
      },
      {
        "path": "changed",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "Whether what is saved differs from what was last published. Emails use the published version until you publish again."
      },
      {
        "path": "updatedAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When it was last saved."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the template was made."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_TEMPLATES_PUBLISH,
    "call": "publish",
    "scope": "templates:write",
    "alsoNeeds": null,
    "tool": "templates_publish",
    "command": "opensend templates publish",
    "sdk": true,
    "signedIn": false,
    "namespace": "templates",
    "input": [
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the item.",
        "note": "Up to 64 characters."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"template\"",
        "required": true,
        "description": "Always `template`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the template."
      },
      {
        "path": "name",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The name of the template."
      },
      {
        "path": "alias",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "A short name of your own to send with in place of the id, such as `welcome`."
      },
      {
        "path": "status",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "`draft` until it is published, `published` after that.",
        "values": [
          "draft",
          "published"
        ]
      },
      {
        "path": "subject",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The subject line, as last saved."
      },
      {
        "path": "html",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The HTML, as last saved."
      },
      {
        "path": "text",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The plain text version, as last saved, or `null` when it has none."
      },
      {
        "path": "from",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The sender an email built from it gets when the send names none. Empty for none."
      },
      {
        "path": "replyTo",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The address replies go to when the send names none. Empty to leave it to the default of the workspace."
      },
      {
        "path": "defaults",
        "depth": 0,
        "type": "Record<string, string>",
        "required": true,
        "description": "A value for a variable, by name, used when a send gives none for it."
      },
      {
        "path": "design",
        "depth": 0,
        "type": "object | null",
        "required": true,
        "description": "The blocks the template is built from, or `null` for a template written as HTML. When it is set, `html` and `text` are made from it."
      },
      {
        "path": "design.preview",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "The line a mail app shows beside the subject before the message is opened. `{{NAME}}` marks a variable."
      },
      {
        "path": "design.style",
        "depth": 1,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS for the whole message, by property name. A background colour fills the page, a `maxWidth` centres the content, and `fontFamily`, `fontSize` and `lineHeight` are what text gets unless a block sets its own."
      },
      {
        "path": "design.dark",
        "depth": 1,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "Colours for the whole message for a reader in dark mode, by property name: `backgroundColor` fills the page, and `color` and `borderColor` go to the content. It takes: color, backgroundColor, borderColor."
      },
      {
        "path": "design.fonts",
        "depth": 1,
        "type": "object[]",
        "required": false,
        "description": "Fonts the message loads from an address of your own, 4 at most. A block or the page uses one by naming its `family` in `fontFamily`, and gets its `fallback` added for the mail apps that load no web fonts."
      },
      {
        "path": "design.fonts[].family",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The name of the font, such as `Inter`. A block or the page uses the font by naming it in `fontFamily`."
      },
      {
        "path": "design.fonts[].fallback",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The fonts to use where this one does not load, the one you want most first, such as `Helvetica, Arial, sans-serif`. Pick fonts every device has."
      },
      {
        "path": "design.fonts[].url",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The full `https` address of the font file: one this service serves, from an upload or one of the fonts it hosts, or one on your own domain or a CDN, which is copied here before mail links it. It cannot be a variable."
      },
      {
        "path": "design.fonts[].format",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The format of the file: `woff2`, `woff`, `truetype` or `opentype`.",
        "values": [
          "woff2",
          "woff",
          "truetype",
          "opentype"
        ]
      },
      {
        "path": "design.fonts[].weight",
        "depth": 2,
        "type": "number | string",
        "required": false,
        "description": "The weight this file holds: a number from 100 to 900 in hundreds, `normal` or `bold`, or for a variable font the lightest and the heaviest it draws, such as `100 900`. Without it, 400."
      },
      {
        "path": "design.fonts[].style",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The style this file holds: `normal` or `italic`. Without it, `normal`.",
        "values": [
          "normal",
          "italic"
        ]
      },
      {
        "path": "design.css",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "CSS of your own for the whole message, up to 20000 characters. It goes into the head after the rules the design makes, and reaches a block by its `className`. A rule that has to beat the style a block carries needs `!important`. `</style`, `@import`, `expression(`, `javascript:`, `behavior:`, `-moz-binding` are refused."
      },
      {
        "path": "design.body",
        "depth": 1,
        "type": "object[]",
        "required": true,
        "description": "The blocks of the message, from top to bottom. A design holds 500 blocks at most, counting the ones inside others, and they sit 8 deep at most."
      },
      {
        "path": "design.body[].kind",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What the block is. `Section`, `Row`, `Column` and `Container` hold other blocks. `Text`, `Heading`, `Button`, `Link`, `Markdown`, `CodeBlock` and `CodeInline` hold text. `Img` is an image, `Hr` a line and `Html` custom code: HTML of your own that goes into the message as it is.",
        "values": [
          "Section",
          "Row",
          "Column",
          "Container",
          "Text",
          "Heading",
          "Button",
          "Link",
          "Img",
          "Hr",
          "Markdown",
          "CodeBlock",
          "CodeInline",
          "Html"
        ]
      },
      {
        "path": "design.body[].id",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The id of the block. No other block of the design has it."
      },
      {
        "path": "design.body[].style",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS for the block, by property name, such as `{ \"fontSize\": \"16px\", \"color\": \"#111111\" }`. Only properties that work in mail are taken."
      },
      {
        "path": "design.body[].align",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Where the block sits across its line: `left`, `center` or `right`.",
        "values": [
          "left",
          "center",
          "right"
        ]
      },
      {
        "path": "design.body[].className",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Class names for the block, one or several with one space between them, such as `hero wide`, 200 characters at most. The `css` of the design reaches the block by them. A name cannot start with `r-`."
      },
      {
        "path": "design.body[].only",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The one kind of screen the block shows on: `desktop` hides it on a phone, and `phone` shows it on a phone and nowhere else. Without it, the block shows everywhere.",
        "values": [
          "desktop",
          "phone"
        ]
      },
      {
        "path": "design.body[].phone",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS that takes the place of the style of the block on a phone, a screen up to 600 pixels wide, by property name, such as `{ \"fontSize\": \"14px\", \"padding\": \"12px\" }`. It takes: fontSize, lineHeight, textAlign, padding, paddingTop, paddingRight, paddingBottom, paddingLeft, margin, marginTop, marginRight, marginBottom, marginLeft, width, maxWidth, height."
      },
      {
        "path": "design.body[].dark",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "Colours that take the place of the ones of the block for a reader in dark mode, by property name, such as `{ \"color\": \"#f4f4f5\" }`. It takes: color, backgroundColor, borderColor."
      },
      {
        "path": "design.body[].text",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The words of a block that holds text, up to 20000 characters. `{{NAME}}` marks a variable. A `Markdown` block takes Markdown here, a `CodeBlock` takes the code and an `Html` block takes its HTML, up to 60000 characters."
      },
      {
        "path": "design.body[].children",
        "depth": 2,
        "type": "unknown[]",
        "required": false,
        "description": "The blocks inside a `Section`, a `Row`, a `Column` or a `Container`, each shaped like a block of `body`. A `Row` takes `Column` blocks only, and a `Column` sits in a `Row` only."
      },
      {
        "path": "design.body[].href",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Where a `Button` or a `Link` leads: a full address, or one variable as the whole value, such as `{{URL}}`."
      },
      {
        "path": "design.body[].target",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Where the link opens: `_blank` for a new tab or `_self`. Without it, `_blank`.",
        "values": [
          "_blank",
          "_self"
        ]
      },
      {
        "path": "design.body[].src",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The address of the picture of an `Img`: a full address, or one variable as the whole value."
      },
      {
        "path": "design.body[].alt",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "What the picture of an `Img` shows, in words, for someone who cannot see it."
      },
      {
        "path": "design.body[].width",
        "depth": 2,
        "type": "string | number",
        "required": false,
        "description": "The width of an `Img` or a `Column`: a number of pixels, or a length such as `50%`."
      },
      {
        "path": "design.body[].height",
        "depth": 2,
        "type": "string | number",
        "required": false,
        "description": "The height of an `Img`: a number of pixels, or a length."
      },
      {
        "path": "design.body[].valign",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Where the content of a `Column` sits: `top`, `middle` or `bottom`.",
        "values": [
          "top",
          "middle",
          "bottom"
        ]
      },
      {
        "path": "design.body[].as",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The level of a `Heading`, from `h1` to `h6`. Without it, `h1`.",
        "values": [
          "h1",
          "h2",
          "h3",
          "h4",
          "h5",
          "h6"
        ]
      },
      {
        "path": "design.body[].language",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The language of a `CodeBlock`, such as `typescript` or `bash`. One it does not know is shown as plain text."
      },
      {
        "path": "design.body[].theme",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The colours of a `CodeBlock`: `oneDark`, `oneLight`, `dracula`, `nord`, `vscDarkPlus`, `vs`, `ghcolors` or `materialLight`. Without it, or with a name it does not know, `oneDark`."
      },
      {
        "path": "design.body[].lineNumbers",
        "depth": 2,
        "type": "boolean",
        "required": false,
        "description": "Whether a `CodeBlock` numbers its lines."
      },
      {
        "path": "design.body[].stack",
        "depth": 2,
        "type": "boolean",
        "required": false,
        "description": "`true` puts the columns of a `Row` under each other on a phone. Only a `Row` takes it."
      },
      {
        "path": "layout",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "How its preview is drawn in the dashboard.",
        "values": [
          "start",
          "center",
          "split"
        ]
      },
      {
        "path": "variables",
        "depth": 0,
        "type": "string[]",
        "required": true,
        "description": "The names of the `{{NAME}}` variables in the subject, the HTML and the plain text."
      },
      {
        "path": "version",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "How many times it was published. 0 for a template that never was."
      },
      {
        "path": "publishedAt",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "When it was last published, or `null`."
      },
      {
        "path": "changed",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "Whether what is saved differs from what was last published. Emails use the published version until you publish again."
      },
      {
        "path": "updatedAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When it was last saved."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the template was made."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_TEMPLATES_TEST,
    "call": "test",
    "scope": "emails:send",
    "alsoNeeds": null,
    "tool": "templates_test",
    "command": "opensend templates test",
    "sdk": true,
    "signedIn": false,
    "namespace": "templates",
    "input": [
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the item.",
        "note": "Up to 64 characters."
      },
      {
        "path": "to",
        "depth": 0,
        "type": "string | string[]",
        "required": true,
        "description": "Who gets the test: one address, or up to 50."
      },
      {
        "path": "from",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The sender of the test, on a verified domain. Without it, the one of the template.",
        "note": "Up to 500 characters."
      },
      {
        "path": "variables",
        "depth": 0,
        "type": "Record<string, string>",
        "required": false,
        "description": "A value for a variable, by name, for this test only. A variable with no value and no default stays in the message as `{{NAME}}`."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"email\"",
        "required": true,
        "description": "Always `email`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the email."
      },
      {
        "path": "from",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The sender."
      },
      {
        "path": "to",
        "depth": 0,
        "type": "string[]",
        "required": true,
        "description": "Who the email is for."
      },
      {
        "path": "subject",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The subject line."
      },
      {
        "path": "status",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "Where the email is: `scheduled`, `queued`, `sent`, `delivered`, `delayed`, `bounced`, `complained`, `failed` or `canceled`, and `opened` or `clicked` once the recipient acts.",
        "values": [
          "queued",
          "sent",
          "delivered",
          "delayed",
          "bounced",
          "opened",
          "clicked",
          "complained",
          "failed",
          "scheduled",
          "canceled"
        ]
      },
      {
        "path": "mode",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "`live` for a real email. `test` for an email of the sandbox: it was sent with a test key or to test addresses, nothing left the service and what happened to it is simulated.",
        "values": [
          "live",
          "test"
        ]
      },
      {
        "path": "domain",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The domain it was sent from."
      },
      {
        "path": "cc",
        "depth": 0,
        "type": "string[]",
        "required": true,
        "description": "Who got a copy."
      },
      {
        "path": "bcc",
        "depth": 0,
        "type": "string[]",
        "required": true,
        "description": "Who got a copy without the others seeing."
      },
      {
        "path": "replyTo",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The address replies go to, or `null`."
      },
      {
        "path": "topicId",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The id of the topic it was sent on, or `null`. On a topic, `to`, `cc` and `bcc` hold the addresses that get it, or everyone you named when the email is `failed` because nobody in `to` does."
      },
      {
        "path": "scheduledAt",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "When it is due to be sent, or `null` for an email sent at once."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the API accepted the email."
      },
      {
        "path": "html",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The message as HTML, or `null`."
      },
      {
        "path": "text",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The message as plain text, or `null`."
      },
      {
        "path": "headers",
        "depth": 0,
        "type": "Record<string, string>",
        "required": true,
        "description": "The extra headers you sent, by name."
      },
      {
        "path": "tags",
        "depth": 0,
        "type": "Record<string, string>",
        "required": true,
        "description": "The tags you sent, by name."
      },
      {
        "path": "attachments",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "The files that were attached. Their content is not kept."
      },
      {
        "path": "attachments[].filename",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name of the file."
      },
      {
        "path": "attachments[].contentType",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The media type of the file, or `null` when none was given."
      },
      {
        "path": "attachments[].size",
        "depth": 1,
        "type": "integer | null",
        "required": true,
        "description": "The size of the file in bytes, or `null` when it was given by address."
      },
      {
        "path": "attachments[].contentId",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The content id the HTML shows the file by in place, after `cid:`, or `null` for a file that is only attached."
      },
      {
        "path": "templateId",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The id of the template it was built from, or `null`."
      },
      {
        "path": "automation",
        "depth": 0,
        "type": "object | null",
        "required": true,
        "description": "The automation run that sent it, or `null` for an email you sent yourself."
      },
      {
        "path": "automation.id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the automation."
      },
      {
        "path": "automation.runId",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the run."
      },
      {
        "path": "automation.stepId",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the step that sent it."
      },
      {
        "path": "events",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "What has happened to the email, oldest first."
      },
      {
        "path": "events[].type",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What happened: the status the email moved to.",
        "values": [
          "queued",
          "sent",
          "delivered",
          "delayed",
          "bounced",
          "opened",
          "clicked",
          "complained",
          "failed",
          "scheduled",
          "canceled"
        ]
      },
      {
        "path": "events[].at",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When it happened."
      },
      {
        "path": "events[].detail",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "More about it, such as the reason for a bounce. Often empty."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_TEMPLATES_RENDER,
    "call": "render",
    "scope": "templates:read",
    "alsoNeeds": null,
    "tool": "templates_render",
    "command": "opensend templates render",
    "sdk": true,
    "signedIn": false,
    "namespace": "templates",
    "input": [
      {
        "path": "design",
        "depth": 0,
        "type": "object",
        "required": true,
        "description": "The blocks to render, shaped like the `design` of a template."
      },
      {
        "path": "design.preview",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "The line a mail app shows beside the subject before the message is opened. `{{NAME}}` marks a variable.",
        "note": "Up to 256 characters."
      },
      {
        "path": "design.style",
        "depth": 1,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS for the whole message, by property name. A background colour fills the page, a `maxWidth` centres the content, and `fontFamily`, `fontSize` and `lineHeight` are what text gets unless a block sets its own."
      },
      {
        "path": "design.dark",
        "depth": 1,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "Colours for the whole message for a reader in dark mode, by property name: `backgroundColor` fills the page, and `color` and `borderColor` go to the content. It takes: color, backgroundColor, borderColor."
      },
      {
        "path": "design.fonts",
        "depth": 1,
        "type": "object[]",
        "required": false,
        "description": "Fonts the message loads from an address of your own, 4 at most. A block or the page uses one by naming its `family` in `fontFamily`, and gets its `fallback` added for the mail apps that load no web fonts."
      },
      {
        "path": "design.fonts[].family",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The name of the font, such as `Inter`. A block or the page uses the font by naming it in `fontFamily`."
      },
      {
        "path": "design.fonts[].fallback",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The fonts to use where this one does not load, the one you want most first, such as `Helvetica, Arial, sans-serif`. Pick fonts every device has."
      },
      {
        "path": "design.fonts[].url",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The full `https` address of the font file: one this service serves, from an upload or one of the fonts it hosts, or one on your own domain or a CDN, which is copied here before mail links it. It cannot be a variable.",
        "note": "Up to 2,048 characters."
      },
      {
        "path": "design.fonts[].format",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The format of the file: `woff2`, `woff`, `truetype` or `opentype`.",
        "values": [
          "woff2",
          "woff",
          "truetype",
          "opentype"
        ]
      },
      {
        "path": "design.fonts[].weight",
        "depth": 2,
        "type": "number | string",
        "required": false,
        "description": "The weight this file holds: a number from 100 to 900 in hundreds, `normal` or `bold`, or for a variable font the lightest and the heaviest it draws, such as `100 900`. Without it, 400."
      },
      {
        "path": "design.fonts[].style",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The style this file holds: `normal` or `italic`. Without it, `normal`.",
        "values": [
          "normal",
          "italic"
        ]
      },
      {
        "path": "design.css",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "CSS of your own for the whole message, up to 20000 characters. It goes into the head after the rules the design makes, and reaches a block by its `className`. A rule that has to beat the style a block carries needs `!important`. `</style`, `@import`, `expression(`, `javascript:`, `behavior:`, `-moz-binding` are refused."
      },
      {
        "path": "design.body",
        "depth": 1,
        "type": "object[]",
        "required": true,
        "description": "The blocks of the message, from top to bottom. A design holds 500 blocks at most, counting the ones inside others, and they sit 8 deep at most."
      },
      {
        "path": "design.body[].kind",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What the block is. `Section`, `Row`, `Column` and `Container` hold other blocks. `Text`, `Heading`, `Button`, `Link`, `Markdown`, `CodeBlock` and `CodeInline` hold text. `Img` is an image, `Hr` a line and `Html` custom code: HTML of your own that goes into the message as it is.",
        "values": [
          "Section",
          "Row",
          "Column",
          "Container",
          "Text",
          "Heading",
          "Button",
          "Link",
          "Img",
          "Hr",
          "Markdown",
          "CodeBlock",
          "CodeInline",
          "Html"
        ]
      },
      {
        "path": "design.body[].id",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "A name for the block that no other block of the design has: lowercase letters, digits and hyphens. Leave it out and the block gets one."
      },
      {
        "path": "design.body[].style",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS for the block, by property name, such as `{ \"fontSize\": \"16px\", \"color\": \"#111111\" }`. Only properties that work in mail are taken."
      },
      {
        "path": "design.body[].align",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Where the block sits across its line: `left`, `center` or `right`.",
        "values": [
          "left",
          "center",
          "right"
        ]
      },
      {
        "path": "design.body[].className",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Class names for the block, one or several with one space between them, such as `hero wide`, 200 characters at most. The `css` of the design reaches the block by them. A name cannot start with `r-`."
      },
      {
        "path": "design.body[].only",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The one kind of screen the block shows on: `desktop` hides it on a phone, and `phone` shows it on a phone and nowhere else. Without it, the block shows everywhere.",
        "values": [
          "desktop",
          "phone"
        ]
      },
      {
        "path": "design.body[].phone",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS that takes the place of the style of the block on a phone, a screen up to 600 pixels wide, by property name, such as `{ \"fontSize\": \"14px\", \"padding\": \"12px\" }`. It takes: fontSize, lineHeight, textAlign, padding, paddingTop, paddingRight, paddingBottom, paddingLeft, margin, marginTop, marginRight, marginBottom, marginLeft, width, maxWidth, height."
      },
      {
        "path": "design.body[].dark",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "Colours that take the place of the ones of the block for a reader in dark mode, by property name, such as `{ \"color\": \"#f4f4f5\" }`. It takes: color, backgroundColor, borderColor."
      },
      {
        "path": "design.body[].text",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The words of a block that holds text, up to 20000 characters. `{{NAME}}` marks a variable. A `Markdown` block takes Markdown here, a `CodeBlock` takes the code and an `Html` block takes its HTML, up to 60000 characters."
      },
      {
        "path": "design.body[].children",
        "depth": 2,
        "type": "unknown[]",
        "required": false,
        "description": "The blocks inside a `Section`, a `Row`, a `Column` or a `Container`, each shaped like a block of `body`. A `Row` takes `Column` blocks only, and a `Column` sits in a `Row` only.",
        "note": "Up to 500 items."
      },
      {
        "path": "design.body[].href",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Where a `Button` or a `Link` leads: a full address, or one variable as the whole value, such as `{{URL}}`.",
        "note": "Up to 2,048 characters."
      },
      {
        "path": "design.body[].target",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Where the link opens: `_blank` for a new tab or `_self`. Without it, `_blank`.",
        "values": [
          "_blank",
          "_self"
        ]
      },
      {
        "path": "design.body[].src",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The address of the picture of an `Img`: a full address, or one variable as the whole value.",
        "note": "Up to 2,048 characters."
      },
      {
        "path": "design.body[].alt",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "What the picture of an `Img` shows, in words, for someone who cannot see it.",
        "note": "Up to 512 characters."
      },
      {
        "path": "design.body[].width",
        "depth": 2,
        "type": "string | number",
        "required": false,
        "description": "The width of an `Img` or a `Column`: a number of pixels, or a length such as `50%`.",
        "note": "Up to 32 characters."
      },
      {
        "path": "design.body[].height",
        "depth": 2,
        "type": "string | number",
        "required": false,
        "description": "The height of an `Img`: a number of pixels, or a length.",
        "note": "Up to 32 characters."
      },
      {
        "path": "design.body[].valign",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Where the content of a `Column` sits: `top`, `middle` or `bottom`.",
        "values": [
          "top",
          "middle",
          "bottom"
        ]
      },
      {
        "path": "design.body[].as",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The level of a `Heading`, from `h1` to `h6`. Without it, `h1`.",
        "values": [
          "h1",
          "h2",
          "h3",
          "h4",
          "h5",
          "h6"
        ]
      },
      {
        "path": "design.body[].language",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The language of a `CodeBlock`, such as `typescript` or `bash`. One it does not know is shown as plain text.",
        "note": "Up to 64 characters."
      },
      {
        "path": "design.body[].theme",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The colours of a `CodeBlock`: `oneDark`, `oneLight`, `dracula`, `nord`, `vscDarkPlus`, `vs`, `ghcolors` or `materialLight`. Without it, or with a name it does not know, `oneDark`.",
        "note": "Up to 64 characters."
      },
      {
        "path": "design.body[].lineNumbers",
        "depth": 2,
        "type": "boolean",
        "required": false,
        "description": "Whether a `CodeBlock` numbers its lines."
      },
      {
        "path": "design.body[].stack",
        "depth": 2,
        "type": "boolean",
        "required": false,
        "description": "`true` puts the columns of a `Row` under each other on a phone. Only a `Row` takes it."
      },
      {
        "path": "variables",
        "depth": 0,
        "type": "Record<string, string>",
        "required": false,
        "description": "A value for a variable, by name. A variable with no value stays in the result as `{{NAME}}`."
      },
      {
        "path": "marks",
        "depth": 0,
        "type": "boolean",
        "required": false,
        "description": "`true` to mark every block in the HTML with `data-block` and its id, every variable in text with `data-variable` and its name, and the wrapper of custom code with `data-raw`, so an editor can find them. Leave it out for the HTML a template stores and sends."
      }
    ],
    "output": [
      {
        "path": "html",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The HTML the design makes, as a whole document."
      },
      {
        "path": "text",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The same message as plain text."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_TEMPLATES_DUPLICATE,
    "call": "duplicate",
    "scope": "templates:write",
    "alsoNeeds": null,
    "tool": "templates_duplicate",
    "command": "opensend templates duplicate",
    "sdk": true,
    "signedIn": false,
    "namespace": "templates",
    "input": [
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the item.",
        "note": "Up to 64 characters."
      },
      {
        "path": "name",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "A name for the copy. Without it the name gets \"(copy)\" added.",
        "note": "Up to 120 characters."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"template\"",
        "required": true,
        "description": "Always `template`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the template."
      },
      {
        "path": "name",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The name of the template."
      },
      {
        "path": "alias",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "A short name of your own to send with in place of the id, such as `welcome`."
      },
      {
        "path": "status",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "`draft` until it is published, `published` after that.",
        "values": [
          "draft",
          "published"
        ]
      },
      {
        "path": "subject",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The subject line, as last saved."
      },
      {
        "path": "html",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The HTML, as last saved."
      },
      {
        "path": "text",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The plain text version, as last saved, or `null` when it has none."
      },
      {
        "path": "from",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The sender an email built from it gets when the send names none. Empty for none."
      },
      {
        "path": "replyTo",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The address replies go to when the send names none. Empty to leave it to the default of the workspace."
      },
      {
        "path": "defaults",
        "depth": 0,
        "type": "Record<string, string>",
        "required": true,
        "description": "A value for a variable, by name, used when a send gives none for it."
      },
      {
        "path": "design",
        "depth": 0,
        "type": "object | null",
        "required": true,
        "description": "The blocks the template is built from, or `null` for a template written as HTML. When it is set, `html` and `text` are made from it."
      },
      {
        "path": "design.preview",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "The line a mail app shows beside the subject before the message is opened. `{{NAME}}` marks a variable."
      },
      {
        "path": "design.style",
        "depth": 1,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS for the whole message, by property name. A background colour fills the page, a `maxWidth` centres the content, and `fontFamily`, `fontSize` and `lineHeight` are what text gets unless a block sets its own."
      },
      {
        "path": "design.dark",
        "depth": 1,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "Colours for the whole message for a reader in dark mode, by property name: `backgroundColor` fills the page, and `color` and `borderColor` go to the content. It takes: color, backgroundColor, borderColor."
      },
      {
        "path": "design.fonts",
        "depth": 1,
        "type": "object[]",
        "required": false,
        "description": "Fonts the message loads from an address of your own, 4 at most. A block or the page uses one by naming its `family` in `fontFamily`, and gets its `fallback` added for the mail apps that load no web fonts."
      },
      {
        "path": "design.fonts[].family",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The name of the font, such as `Inter`. A block or the page uses the font by naming it in `fontFamily`."
      },
      {
        "path": "design.fonts[].fallback",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The fonts to use where this one does not load, the one you want most first, such as `Helvetica, Arial, sans-serif`. Pick fonts every device has."
      },
      {
        "path": "design.fonts[].url",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The full `https` address of the font file: one this service serves, from an upload or one of the fonts it hosts, or one on your own domain or a CDN, which is copied here before mail links it. It cannot be a variable."
      },
      {
        "path": "design.fonts[].format",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The format of the file: `woff2`, `woff`, `truetype` or `opentype`.",
        "values": [
          "woff2",
          "woff",
          "truetype",
          "opentype"
        ]
      },
      {
        "path": "design.fonts[].weight",
        "depth": 2,
        "type": "number | string",
        "required": false,
        "description": "The weight this file holds: a number from 100 to 900 in hundreds, `normal` or `bold`, or for a variable font the lightest and the heaviest it draws, such as `100 900`. Without it, 400."
      },
      {
        "path": "design.fonts[].style",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The style this file holds: `normal` or `italic`. Without it, `normal`.",
        "values": [
          "normal",
          "italic"
        ]
      },
      {
        "path": "design.css",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "CSS of your own for the whole message, up to 20000 characters. It goes into the head after the rules the design makes, and reaches a block by its `className`. A rule that has to beat the style a block carries needs `!important`. `</style`, `@import`, `expression(`, `javascript:`, `behavior:`, `-moz-binding` are refused."
      },
      {
        "path": "design.body",
        "depth": 1,
        "type": "object[]",
        "required": true,
        "description": "The blocks of the message, from top to bottom. A design holds 500 blocks at most, counting the ones inside others, and they sit 8 deep at most."
      },
      {
        "path": "design.body[].kind",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What the block is. `Section`, `Row`, `Column` and `Container` hold other blocks. `Text`, `Heading`, `Button`, `Link`, `Markdown`, `CodeBlock` and `CodeInline` hold text. `Img` is an image, `Hr` a line and `Html` custom code: HTML of your own that goes into the message as it is.",
        "values": [
          "Section",
          "Row",
          "Column",
          "Container",
          "Text",
          "Heading",
          "Button",
          "Link",
          "Img",
          "Hr",
          "Markdown",
          "CodeBlock",
          "CodeInline",
          "Html"
        ]
      },
      {
        "path": "design.body[].id",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The id of the block. No other block of the design has it."
      },
      {
        "path": "design.body[].style",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS for the block, by property name, such as `{ \"fontSize\": \"16px\", \"color\": \"#111111\" }`. Only properties that work in mail are taken."
      },
      {
        "path": "design.body[].align",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Where the block sits across its line: `left`, `center` or `right`.",
        "values": [
          "left",
          "center",
          "right"
        ]
      },
      {
        "path": "design.body[].className",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Class names for the block, one or several with one space between them, such as `hero wide`, 200 characters at most. The `css` of the design reaches the block by them. A name cannot start with `r-`."
      },
      {
        "path": "design.body[].only",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The one kind of screen the block shows on: `desktop` hides it on a phone, and `phone` shows it on a phone and nowhere else. Without it, the block shows everywhere.",
        "values": [
          "desktop",
          "phone"
        ]
      },
      {
        "path": "design.body[].phone",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS that takes the place of the style of the block on a phone, a screen up to 600 pixels wide, by property name, such as `{ \"fontSize\": \"14px\", \"padding\": \"12px\" }`. It takes: fontSize, lineHeight, textAlign, padding, paddingTop, paddingRight, paddingBottom, paddingLeft, margin, marginTop, marginRight, marginBottom, marginLeft, width, maxWidth, height."
      },
      {
        "path": "design.body[].dark",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "Colours that take the place of the ones of the block for a reader in dark mode, by property name, such as `{ \"color\": \"#f4f4f5\" }`. It takes: color, backgroundColor, borderColor."
      },
      {
        "path": "design.body[].text",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The words of a block that holds text, up to 20000 characters. `{{NAME}}` marks a variable. A `Markdown` block takes Markdown here, a `CodeBlock` takes the code and an `Html` block takes its HTML, up to 60000 characters."
      },
      {
        "path": "design.body[].children",
        "depth": 2,
        "type": "unknown[]",
        "required": false,
        "description": "The blocks inside a `Section`, a `Row`, a `Column` or a `Container`, each shaped like a block of `body`. A `Row` takes `Column` blocks only, and a `Column` sits in a `Row` only."
      },
      {
        "path": "design.body[].href",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Where a `Button` or a `Link` leads: a full address, or one variable as the whole value, such as `{{URL}}`."
      },
      {
        "path": "design.body[].target",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Where the link opens: `_blank` for a new tab or `_self`. Without it, `_blank`.",
        "values": [
          "_blank",
          "_self"
        ]
      },
      {
        "path": "design.body[].src",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The address of the picture of an `Img`: a full address, or one variable as the whole value."
      },
      {
        "path": "design.body[].alt",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "What the picture of an `Img` shows, in words, for someone who cannot see it."
      },
      {
        "path": "design.body[].width",
        "depth": 2,
        "type": "string | number",
        "required": false,
        "description": "The width of an `Img` or a `Column`: a number of pixels, or a length such as `50%`."
      },
      {
        "path": "design.body[].height",
        "depth": 2,
        "type": "string | number",
        "required": false,
        "description": "The height of an `Img`: a number of pixels, or a length."
      },
      {
        "path": "design.body[].valign",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Where the content of a `Column` sits: `top`, `middle` or `bottom`.",
        "values": [
          "top",
          "middle",
          "bottom"
        ]
      },
      {
        "path": "design.body[].as",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The level of a `Heading`, from `h1` to `h6`. Without it, `h1`.",
        "values": [
          "h1",
          "h2",
          "h3",
          "h4",
          "h5",
          "h6"
        ]
      },
      {
        "path": "design.body[].language",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The language of a `CodeBlock`, such as `typescript` or `bash`. One it does not know is shown as plain text."
      },
      {
        "path": "design.body[].theme",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The colours of a `CodeBlock`: `oneDark`, `oneLight`, `dracula`, `nord`, `vscDarkPlus`, `vs`, `ghcolors` or `materialLight`. Without it, or with a name it does not know, `oneDark`."
      },
      {
        "path": "design.body[].lineNumbers",
        "depth": 2,
        "type": "boolean",
        "required": false,
        "description": "Whether a `CodeBlock` numbers its lines."
      },
      {
        "path": "design.body[].stack",
        "depth": 2,
        "type": "boolean",
        "required": false,
        "description": "`true` puts the columns of a `Row` under each other on a phone. Only a `Row` takes it."
      },
      {
        "path": "layout",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "How its preview is drawn in the dashboard.",
        "values": [
          "start",
          "center",
          "split"
        ]
      },
      {
        "path": "variables",
        "depth": 0,
        "type": "string[]",
        "required": true,
        "description": "The names of the `{{NAME}}` variables in the subject, the HTML and the plain text."
      },
      {
        "path": "version",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "How many times it was published. 0 for a template that never was."
      },
      {
        "path": "publishedAt",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "When it was last published, or `null`."
      },
      {
        "path": "changed",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "Whether what is saved differs from what was last published. Emails use the published version until you publish again."
      },
      {
        "path": "updatedAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When it was last saved."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the template was made."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_TEMPLATES_VERSIONS,
    "call": "versions",
    "scope": "templates:read",
    "alsoNeeds": null,
    "tool": "templates_versions",
    "command": "opensend templates versions",
    "sdk": true,
    "signedIn": false,
    "namespace": "templates",
    "input": [
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the item.",
        "note": "Up to 64 characters."
      },
      {
        "path": "limit",
        "depth": 0,
        "type": "integer",
        "required": false,
        "description": "How many items to return, from 1 to 100. Without it you get 25."
      },
      {
        "path": "offset",
        "depth": 0,
        "type": "integer",
        "required": false,
        "description": "How many items to skip. Use it with `limit` to read the next page.",
        "note": "Default: `0`."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"list\"",
        "required": true,
        "description": "Always `list`."
      },
      {
        "path": "data",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "The items on this page."
      },
      {
        "path": "data[].object",
        "depth": 1,
        "type": "\"template_version\"",
        "required": true,
        "description": "Always `template_version`."
      },
      {
        "path": "data[].templateId",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the template it is a version of."
      },
      {
        "path": "data[].version",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "The number of the version. The first publish is 1."
      },
      {
        "path": "data[].subject",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The subject line of that version."
      },
      {
        "path": "data[].publishedAt",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When that version was published."
      },
      {
        "path": "data[].live",
        "depth": 1,
        "type": "boolean",
        "required": true,
        "description": "`true` for the version emails are built from now."
      },
      {
        "path": "total",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "How many items match in all, on every page together."
      },
      {
        "path": "hasMore",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "Whether more items follow this page."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_TEMPLATES_VERSION,
    "call": "version",
    "scope": "templates:read",
    "alsoNeeds": null,
    "tool": "templates_version",
    "command": "opensend templates version",
    "sdk": true,
    "signedIn": false,
    "namespace": "templates",
    "input": [
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the item.",
        "note": "Up to 64 characters."
      },
      {
        "path": "version",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "The number of the version. The first publish is 1."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"template_version\"",
        "required": true,
        "description": "Always `template_version`."
      },
      {
        "path": "templateId",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the template it is a version of."
      },
      {
        "path": "version",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "The number of the version. The first publish is 1."
      },
      {
        "path": "subject",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The subject line of that version."
      },
      {
        "path": "publishedAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When that version was published."
      },
      {
        "path": "live",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "`true` for the version emails are built from now."
      },
      {
        "path": "html",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The HTML of that version."
      },
      {
        "path": "text",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The plain text of that version, or `null`."
      },
      {
        "path": "from",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The sender that version gives an email. Empty for none."
      },
      {
        "path": "replyTo",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The reply address of that version. Empty for none."
      },
      {
        "path": "defaults",
        "depth": 0,
        "type": "Record<string, string>",
        "required": true,
        "description": "The default of each variable in that version, by name."
      },
      {
        "path": "design",
        "depth": 0,
        "type": "object | null",
        "required": true,
        "description": "The blocks of that version, or `null` when it was written as HTML."
      },
      {
        "path": "design.preview",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "The line a mail app shows beside the subject before the message is opened. `{{NAME}}` marks a variable."
      },
      {
        "path": "design.style",
        "depth": 1,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS for the whole message, by property name. A background colour fills the page, a `maxWidth` centres the content, and `fontFamily`, `fontSize` and `lineHeight` are what text gets unless a block sets its own."
      },
      {
        "path": "design.dark",
        "depth": 1,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "Colours for the whole message for a reader in dark mode, by property name: `backgroundColor` fills the page, and `color` and `borderColor` go to the content. It takes: color, backgroundColor, borderColor."
      },
      {
        "path": "design.fonts",
        "depth": 1,
        "type": "object[]",
        "required": false,
        "description": "Fonts the message loads from an address of your own, 4 at most. A block or the page uses one by naming its `family` in `fontFamily`, and gets its `fallback` added for the mail apps that load no web fonts."
      },
      {
        "path": "design.fonts[].family",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The name of the font, such as `Inter`. A block or the page uses the font by naming it in `fontFamily`."
      },
      {
        "path": "design.fonts[].fallback",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The fonts to use where this one does not load, the one you want most first, such as `Helvetica, Arial, sans-serif`. Pick fonts every device has."
      },
      {
        "path": "design.fonts[].url",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The full `https` address of the font file: one this service serves, from an upload or one of the fonts it hosts, or one on your own domain or a CDN, which is copied here before mail links it. It cannot be a variable."
      },
      {
        "path": "design.fonts[].format",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The format of the file: `woff2`, `woff`, `truetype` or `opentype`.",
        "values": [
          "woff2",
          "woff",
          "truetype",
          "opentype"
        ]
      },
      {
        "path": "design.fonts[].weight",
        "depth": 2,
        "type": "number | string",
        "required": false,
        "description": "The weight this file holds: a number from 100 to 900 in hundreds, `normal` or `bold`, or for a variable font the lightest and the heaviest it draws, such as `100 900`. Without it, 400."
      },
      {
        "path": "design.fonts[].style",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The style this file holds: `normal` or `italic`. Without it, `normal`.",
        "values": [
          "normal",
          "italic"
        ]
      },
      {
        "path": "design.css",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "CSS of your own for the whole message, up to 20000 characters. It goes into the head after the rules the design makes, and reaches a block by its `className`. A rule that has to beat the style a block carries needs `!important`. `</style`, `@import`, `expression(`, `javascript:`, `behavior:`, `-moz-binding` are refused."
      },
      {
        "path": "design.body",
        "depth": 1,
        "type": "object[]",
        "required": true,
        "description": "The blocks of the message, from top to bottom. A design holds 500 blocks at most, counting the ones inside others, and they sit 8 deep at most."
      },
      {
        "path": "design.body[].kind",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What the block is. `Section`, `Row`, `Column` and `Container` hold other blocks. `Text`, `Heading`, `Button`, `Link`, `Markdown`, `CodeBlock` and `CodeInline` hold text. `Img` is an image, `Hr` a line and `Html` custom code: HTML of your own that goes into the message as it is.",
        "values": [
          "Section",
          "Row",
          "Column",
          "Container",
          "Text",
          "Heading",
          "Button",
          "Link",
          "Img",
          "Hr",
          "Markdown",
          "CodeBlock",
          "CodeInline",
          "Html"
        ]
      },
      {
        "path": "design.body[].id",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The id of the block. No other block of the design has it."
      },
      {
        "path": "design.body[].style",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS for the block, by property name, such as `{ \"fontSize\": \"16px\", \"color\": \"#111111\" }`. Only properties that work in mail are taken."
      },
      {
        "path": "design.body[].align",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Where the block sits across its line: `left`, `center` or `right`.",
        "values": [
          "left",
          "center",
          "right"
        ]
      },
      {
        "path": "design.body[].className",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Class names for the block, one or several with one space between them, such as `hero wide`, 200 characters at most. The `css` of the design reaches the block by them. A name cannot start with `r-`."
      },
      {
        "path": "design.body[].only",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The one kind of screen the block shows on: `desktop` hides it on a phone, and `phone` shows it on a phone and nowhere else. Without it, the block shows everywhere.",
        "values": [
          "desktop",
          "phone"
        ]
      },
      {
        "path": "design.body[].phone",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS that takes the place of the style of the block on a phone, a screen up to 600 pixels wide, by property name, such as `{ \"fontSize\": \"14px\", \"padding\": \"12px\" }`. It takes: fontSize, lineHeight, textAlign, padding, paddingTop, paddingRight, paddingBottom, paddingLeft, margin, marginTop, marginRight, marginBottom, marginLeft, width, maxWidth, height."
      },
      {
        "path": "design.body[].dark",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "Colours that take the place of the ones of the block for a reader in dark mode, by property name, such as `{ \"color\": \"#f4f4f5\" }`. It takes: color, backgroundColor, borderColor."
      },
      {
        "path": "design.body[].text",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The words of a block that holds text, up to 20000 characters. `{{NAME}}` marks a variable. A `Markdown` block takes Markdown here, a `CodeBlock` takes the code and an `Html` block takes its HTML, up to 60000 characters."
      },
      {
        "path": "design.body[].children",
        "depth": 2,
        "type": "unknown[]",
        "required": false,
        "description": "The blocks inside a `Section`, a `Row`, a `Column` or a `Container`, each shaped like a block of `body`. A `Row` takes `Column` blocks only, and a `Column` sits in a `Row` only."
      },
      {
        "path": "design.body[].href",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Where a `Button` or a `Link` leads: a full address, or one variable as the whole value, such as `{{URL}}`."
      },
      {
        "path": "design.body[].target",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Where the link opens: `_blank` for a new tab or `_self`. Without it, `_blank`.",
        "values": [
          "_blank",
          "_self"
        ]
      },
      {
        "path": "design.body[].src",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The address of the picture of an `Img`: a full address, or one variable as the whole value."
      },
      {
        "path": "design.body[].alt",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "What the picture of an `Img` shows, in words, for someone who cannot see it."
      },
      {
        "path": "design.body[].width",
        "depth": 2,
        "type": "string | number",
        "required": false,
        "description": "The width of an `Img` or a `Column`: a number of pixels, or a length such as `50%`."
      },
      {
        "path": "design.body[].height",
        "depth": 2,
        "type": "string | number",
        "required": false,
        "description": "The height of an `Img`: a number of pixels, or a length."
      },
      {
        "path": "design.body[].valign",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Where the content of a `Column` sits: `top`, `middle` or `bottom`.",
        "values": [
          "top",
          "middle",
          "bottom"
        ]
      },
      {
        "path": "design.body[].as",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The level of a `Heading`, from `h1` to `h6`. Without it, `h1`.",
        "values": [
          "h1",
          "h2",
          "h3",
          "h4",
          "h5",
          "h6"
        ]
      },
      {
        "path": "design.body[].language",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The language of a `CodeBlock`, such as `typescript` or `bash`. One it does not know is shown as plain text."
      },
      {
        "path": "design.body[].theme",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The colours of a `CodeBlock`: `oneDark`, `oneLight`, `dracula`, `nord`, `vscDarkPlus`, `vs`, `ghcolors` or `materialLight`. Without it, or with a name it does not know, `oneDark`."
      },
      {
        "path": "design.body[].lineNumbers",
        "depth": 2,
        "type": "boolean",
        "required": false,
        "description": "Whether a `CodeBlock` numbers its lines."
      },
      {
        "path": "design.body[].stack",
        "depth": 2,
        "type": "boolean",
        "required": false,
        "description": "`true` puts the columns of a `Row` under each other on a phone. Only a `Row` takes it."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_TEMPLATES_RESTORE,
    "call": "restore",
    "scope": "templates:write",
    "alsoNeeds": null,
    "tool": "templates_restore",
    "command": "opensend templates restore",
    "sdk": true,
    "signedIn": false,
    "namespace": "templates",
    "input": [
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the item.",
        "note": "Up to 64 characters."
      },
      {
        "path": "version",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "The number of the version. The first publish is 1."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"template\"",
        "required": true,
        "description": "Always `template`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the template."
      },
      {
        "path": "name",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The name of the template."
      },
      {
        "path": "alias",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "A short name of your own to send with in place of the id, such as `welcome`."
      },
      {
        "path": "status",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "`draft` until it is published, `published` after that.",
        "values": [
          "draft",
          "published"
        ]
      },
      {
        "path": "subject",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The subject line, as last saved."
      },
      {
        "path": "html",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The HTML, as last saved."
      },
      {
        "path": "text",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The plain text version, as last saved, or `null` when it has none."
      },
      {
        "path": "from",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The sender an email built from it gets when the send names none. Empty for none."
      },
      {
        "path": "replyTo",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The address replies go to when the send names none. Empty to leave it to the default of the workspace."
      },
      {
        "path": "defaults",
        "depth": 0,
        "type": "Record<string, string>",
        "required": true,
        "description": "A value for a variable, by name, used when a send gives none for it."
      },
      {
        "path": "design",
        "depth": 0,
        "type": "object | null",
        "required": true,
        "description": "The blocks the template is built from, or `null` for a template written as HTML. When it is set, `html` and `text` are made from it."
      },
      {
        "path": "design.preview",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "The line a mail app shows beside the subject before the message is opened. `{{NAME}}` marks a variable."
      },
      {
        "path": "design.style",
        "depth": 1,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS for the whole message, by property name. A background colour fills the page, a `maxWidth` centres the content, and `fontFamily`, `fontSize` and `lineHeight` are what text gets unless a block sets its own."
      },
      {
        "path": "design.dark",
        "depth": 1,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "Colours for the whole message for a reader in dark mode, by property name: `backgroundColor` fills the page, and `color` and `borderColor` go to the content. It takes: color, backgroundColor, borderColor."
      },
      {
        "path": "design.fonts",
        "depth": 1,
        "type": "object[]",
        "required": false,
        "description": "Fonts the message loads from an address of your own, 4 at most. A block or the page uses one by naming its `family` in `fontFamily`, and gets its `fallback` added for the mail apps that load no web fonts."
      },
      {
        "path": "design.fonts[].family",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The name of the font, such as `Inter`. A block or the page uses the font by naming it in `fontFamily`."
      },
      {
        "path": "design.fonts[].fallback",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The fonts to use where this one does not load, the one you want most first, such as `Helvetica, Arial, sans-serif`. Pick fonts every device has."
      },
      {
        "path": "design.fonts[].url",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The full `https` address of the font file: one this service serves, from an upload or one of the fonts it hosts, or one on your own domain or a CDN, which is copied here before mail links it. It cannot be a variable."
      },
      {
        "path": "design.fonts[].format",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The format of the file: `woff2`, `woff`, `truetype` or `opentype`.",
        "values": [
          "woff2",
          "woff",
          "truetype",
          "opentype"
        ]
      },
      {
        "path": "design.fonts[].weight",
        "depth": 2,
        "type": "number | string",
        "required": false,
        "description": "The weight this file holds: a number from 100 to 900 in hundreds, `normal` or `bold`, or for a variable font the lightest and the heaviest it draws, such as `100 900`. Without it, 400."
      },
      {
        "path": "design.fonts[].style",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The style this file holds: `normal` or `italic`. Without it, `normal`.",
        "values": [
          "normal",
          "italic"
        ]
      },
      {
        "path": "design.css",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "CSS of your own for the whole message, up to 20000 characters. It goes into the head after the rules the design makes, and reaches a block by its `className`. A rule that has to beat the style a block carries needs `!important`. `</style`, `@import`, `expression(`, `javascript:`, `behavior:`, `-moz-binding` are refused."
      },
      {
        "path": "design.body",
        "depth": 1,
        "type": "object[]",
        "required": true,
        "description": "The blocks of the message, from top to bottom. A design holds 500 blocks at most, counting the ones inside others, and they sit 8 deep at most."
      },
      {
        "path": "design.body[].kind",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What the block is. `Section`, `Row`, `Column` and `Container` hold other blocks. `Text`, `Heading`, `Button`, `Link`, `Markdown`, `CodeBlock` and `CodeInline` hold text. `Img` is an image, `Hr` a line and `Html` custom code: HTML of your own that goes into the message as it is.",
        "values": [
          "Section",
          "Row",
          "Column",
          "Container",
          "Text",
          "Heading",
          "Button",
          "Link",
          "Img",
          "Hr",
          "Markdown",
          "CodeBlock",
          "CodeInline",
          "Html"
        ]
      },
      {
        "path": "design.body[].id",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The id of the block. No other block of the design has it."
      },
      {
        "path": "design.body[].style",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS for the block, by property name, such as `{ \"fontSize\": \"16px\", \"color\": \"#111111\" }`. Only properties that work in mail are taken."
      },
      {
        "path": "design.body[].align",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Where the block sits across its line: `left`, `center` or `right`.",
        "values": [
          "left",
          "center",
          "right"
        ]
      },
      {
        "path": "design.body[].className",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Class names for the block, one or several with one space between them, such as `hero wide`, 200 characters at most. The `css` of the design reaches the block by them. A name cannot start with `r-`."
      },
      {
        "path": "design.body[].only",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The one kind of screen the block shows on: `desktop` hides it on a phone, and `phone` shows it on a phone and nowhere else. Without it, the block shows everywhere.",
        "values": [
          "desktop",
          "phone"
        ]
      },
      {
        "path": "design.body[].phone",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS that takes the place of the style of the block on a phone, a screen up to 600 pixels wide, by property name, such as `{ \"fontSize\": \"14px\", \"padding\": \"12px\" }`. It takes: fontSize, lineHeight, textAlign, padding, paddingTop, paddingRight, paddingBottom, paddingLeft, margin, marginTop, marginRight, marginBottom, marginLeft, width, maxWidth, height."
      },
      {
        "path": "design.body[].dark",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "Colours that take the place of the ones of the block for a reader in dark mode, by property name, such as `{ \"color\": \"#f4f4f5\" }`. It takes: color, backgroundColor, borderColor."
      },
      {
        "path": "design.body[].text",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The words of a block that holds text, up to 20000 characters. `{{NAME}}` marks a variable. A `Markdown` block takes Markdown here, a `CodeBlock` takes the code and an `Html` block takes its HTML, up to 60000 characters."
      },
      {
        "path": "design.body[].children",
        "depth": 2,
        "type": "unknown[]",
        "required": false,
        "description": "The blocks inside a `Section`, a `Row`, a `Column` or a `Container`, each shaped like a block of `body`. A `Row` takes `Column` blocks only, and a `Column` sits in a `Row` only."
      },
      {
        "path": "design.body[].href",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Where a `Button` or a `Link` leads: a full address, or one variable as the whole value, such as `{{URL}}`."
      },
      {
        "path": "design.body[].target",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Where the link opens: `_blank` for a new tab or `_self`. Without it, `_blank`.",
        "values": [
          "_blank",
          "_self"
        ]
      },
      {
        "path": "design.body[].src",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The address of the picture of an `Img`: a full address, or one variable as the whole value."
      },
      {
        "path": "design.body[].alt",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "What the picture of an `Img` shows, in words, for someone who cannot see it."
      },
      {
        "path": "design.body[].width",
        "depth": 2,
        "type": "string | number",
        "required": false,
        "description": "The width of an `Img` or a `Column`: a number of pixels, or a length such as `50%`."
      },
      {
        "path": "design.body[].height",
        "depth": 2,
        "type": "string | number",
        "required": false,
        "description": "The height of an `Img`: a number of pixels, or a length."
      },
      {
        "path": "design.body[].valign",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Where the content of a `Column` sits: `top`, `middle` or `bottom`.",
        "values": [
          "top",
          "middle",
          "bottom"
        ]
      },
      {
        "path": "design.body[].as",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The level of a `Heading`, from `h1` to `h6`. Without it, `h1`.",
        "values": [
          "h1",
          "h2",
          "h3",
          "h4",
          "h5",
          "h6"
        ]
      },
      {
        "path": "design.body[].language",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The language of a `CodeBlock`, such as `typescript` or `bash`. One it does not know is shown as plain text."
      },
      {
        "path": "design.body[].theme",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The colours of a `CodeBlock`: `oneDark`, `oneLight`, `dracula`, `nord`, `vscDarkPlus`, `vs`, `ghcolors` or `materialLight`. Without it, or with a name it does not know, `oneDark`."
      },
      {
        "path": "design.body[].lineNumbers",
        "depth": 2,
        "type": "boolean",
        "required": false,
        "description": "Whether a `CodeBlock` numbers its lines."
      },
      {
        "path": "design.body[].stack",
        "depth": 2,
        "type": "boolean",
        "required": false,
        "description": "`true` puts the columns of a `Row` under each other on a phone. Only a `Row` takes it."
      },
      {
        "path": "layout",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "How its preview is drawn in the dashboard.",
        "values": [
          "start",
          "center",
          "split"
        ]
      },
      {
        "path": "variables",
        "depth": 0,
        "type": "string[]",
        "required": true,
        "description": "The names of the `{{NAME}}` variables in the subject, the HTML and the plain text."
      },
      {
        "path": "version",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "How many times it was published. 0 for a template that never was."
      },
      {
        "path": "publishedAt",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "When it was last published, or `null`."
      },
      {
        "path": "changed",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "Whether what is saved differs from what was last published. Emails use the published version until you publish again."
      },
      {
        "path": "updatedAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When it was last saved."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the template was made."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_TEMPLATES_REMOVE,
    "call": "remove",
    "scope": "templates:write",
    "alsoNeeds": null,
    "tool": "templates_remove",
    "command": "opensend templates remove",
    "sdk": true,
    "signedIn": false,
    "namespace": "templates",
    "input": [
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the item.",
        "note": "Up to 64 characters."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "What kind of thing was removed.",
        "values": [
          "list",
          "email",
          "broadcast",
          "audience",
          "template",
          "template_version",
          "automation_version",
          "template_starter",
          "automation",
          "metrics",
          "domain",
          "api_key",
          "webhook",
          "log",
          "workspace",
          "member",
          "method",
          "account",
          "inbound_email",
          "webhook_delivery",
          "contact",
          "plan",
          "plan_change",
          "checkout",
          "invoice",
          "ask_answer",
          "suppression",
          "chat",
          "automation_run",
          "event",
          "event_receipt",
          "import",
          "import_inventory",
          "topic",
          "contact_property",
          "image",
          "server",
          "statistics",
          "attachment",
          "dns_connection",
          "dns_connection_start",
          "domain_dns",
          "domain_publish",
          "inbox",
          "inbox_label",
          "thread",
          "thread_email",
          "note",
          "draft",
          "draft_text"
        ]
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of what was removed."
      },
      {
        "path": "deleted",
        "depth": 0,
        "type": "true",
        "required": true,
        "description": "Always `true`: it is gone for good."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_TEMPLATES_STARTERS,
    "call": "starters",
    "scope": "templates:read",
    "alsoNeeds": null,
    "tool": "templates_starters",
    "command": "opensend templates starters",
    "sdk": true,
    "signedIn": false,
    "namespace": "templates",
    "input": [
      {
        "path": "limit",
        "depth": 0,
        "type": "integer",
        "required": false,
        "description": "How many items to return, from 1 to 100. Without it you get 25."
      },
      {
        "path": "offset",
        "depth": 0,
        "type": "integer",
        "required": false,
        "description": "How many items to skip. Use it with `limit` to read the next page.",
        "note": "Default: `0`."
      },
      {
        "path": "q",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "Text to search for. Only starters that have it in their name or their description are returned.",
        "note": "Up to 40 characters."
      },
      {
        "path": "category",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "Only starters of this kind: `account`, `commerce`, `notify`, `marketing`, `events`, `hospitality`, `health`, `education`, `real-estate`, `nonprofit`, `travel`, `recruiting` or `community`.",
        "values": [
          "account",
          "commerce",
          "notify",
          "marketing",
          "events",
          "hospitality",
          "health",
          "education",
          "real-estate",
          "nonprofit",
          "travel",
          "recruiting",
          "community"
        ]
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"list\"",
        "required": true,
        "description": "Always `list`."
      },
      {
        "path": "data",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "The items on this page."
      },
      {
        "path": "data[].object",
        "depth": 1,
        "type": "\"template_starter\"",
        "required": true,
        "description": "Always `template_starter`."
      },
      {
        "path": "data[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the starter. Pass it as `starter` to `templates.create` or `broadcasts.create`."
      },
      {
        "path": "data[].name",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name of the starter."
      },
      {
        "path": "data[].description",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What the message is for and what it holds."
      },
      {
        "path": "data[].category",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The kind of mail it is, such as `account` or `commerce`.",
        "values": [
          "account",
          "commerce",
          "notify",
          "marketing",
          "events",
          "hospitality",
          "health",
          "education",
          "real-estate",
          "nonprofit",
          "travel",
          "recruiting",
          "community"
        ]
      },
      {
        "path": "data[].subject",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The subject line a template made from it starts with. `{{name}}` marks a variable."
      },
      {
        "path": "data[].styles",
        "depth": 1,
        "type": "string[]",
        "required": true,
        "description": "The looks it can be drawn in.",
        "values": [
          "minimal",
          "modern",
          "bold",
          "classic",
          "dark",
          "soft"
        ]
      },
      {
        "path": "data[].defaultStyle",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The look it is drawn in when you name none.",
        "values": [
          "minimal",
          "modern",
          "bold",
          "classic",
          "dark",
          "soft"
        ]
      },
      {
        "path": "total",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "How many items match in all, on every page together."
      },
      {
        "path": "hasMore",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "Whether more items follow this page."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_TEMPLATES_STARTER,
    "call": "starter",
    "scope": "templates:read",
    "alsoNeeds": null,
    "tool": "templates_starter",
    "command": "opensend templates starter",
    "sdk": true,
    "signedIn": false,
    "namespace": "templates",
    "input": [
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the starter, such as `welcome`.",
        "note": "Up to 64 characters."
      },
      {
        "path": "style",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The look to draw it in: `minimal`, `modern`, `bold`, `classic`, `dark` or `soft`. Without it, the default style of the starter.",
        "values": [
          "minimal",
          "modern",
          "bold",
          "classic",
          "dark",
          "soft"
        ]
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"template_starter\"",
        "required": true,
        "description": "Always `template_starter`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the starter. Pass it as `starter` to `templates.create` or `broadcasts.create`."
      },
      {
        "path": "name",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The name of the starter."
      },
      {
        "path": "description",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "What the message is for and what it holds."
      },
      {
        "path": "category",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The kind of mail it is, such as `account` or `commerce`.",
        "values": [
          "account",
          "commerce",
          "notify",
          "marketing",
          "events",
          "hospitality",
          "health",
          "education",
          "real-estate",
          "nonprofit",
          "travel",
          "recruiting",
          "community"
        ]
      },
      {
        "path": "subject",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The subject line a template made from it starts with. `{{name}}` marks a variable."
      },
      {
        "path": "styles",
        "depth": 0,
        "type": "string[]",
        "required": true,
        "description": "The looks it can be drawn in.",
        "values": [
          "minimal",
          "modern",
          "bold",
          "classic",
          "dark",
          "soft"
        ]
      },
      {
        "path": "defaultStyle",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The look it is drawn in when you name none.",
        "values": [
          "minimal",
          "modern",
          "bold",
          "classic",
          "dark",
          "soft"
        ]
      },
      {
        "path": "variables",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "The variables of its subject and its message, each with its default."
      },
      {
        "path": "variables[].name",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name of the variable. It stands in the message as `{{name}}`."
      },
      {
        "path": "variables[].label",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What the variable holds, in a few words."
      },
      {
        "path": "variables[].kind",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What it takes: `text`, `url` for a full address or `image` for the address of a picture.",
        "values": [
          "text",
          "url",
          "image"
        ]
      },
      {
        "path": "variables[].default",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The value it gets when a send gives none. `null` when it has none: it then stays in the message as `{{name}}` until a send fills it."
      },
      {
        "path": "style",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The look it is drawn in here.",
        "values": [
          "minimal",
          "modern",
          "bold",
          "classic",
          "dark",
          "soft"
        ]
      },
      {
        "path": "design",
        "depth": 0,
        "type": "object",
        "required": true,
        "description": "The blocks of the message in that look, with their colours for dark mode, shaped like the `design` of a template."
      },
      {
        "path": "design.preview",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "The line a mail app shows beside the subject before the message is opened. `{{NAME}}` marks a variable."
      },
      {
        "path": "design.style",
        "depth": 1,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS for the whole message, by property name. A background colour fills the page, a `maxWidth` centres the content, and `fontFamily`, `fontSize` and `lineHeight` are what text gets unless a block sets its own."
      },
      {
        "path": "design.dark",
        "depth": 1,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "Colours for the whole message for a reader in dark mode, by property name: `backgroundColor` fills the page, and `color` and `borderColor` go to the content. It takes: color, backgroundColor, borderColor."
      },
      {
        "path": "design.fonts",
        "depth": 1,
        "type": "object[]",
        "required": false,
        "description": "Fonts the message loads from an address of your own, 4 at most. A block or the page uses one by naming its `family` in `fontFamily`, and gets its `fallback` added for the mail apps that load no web fonts."
      },
      {
        "path": "design.fonts[].family",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The name of the font, such as `Inter`. A block or the page uses the font by naming it in `fontFamily`."
      },
      {
        "path": "design.fonts[].fallback",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The fonts to use where this one does not load, the one you want most first, such as `Helvetica, Arial, sans-serif`. Pick fonts every device has."
      },
      {
        "path": "design.fonts[].url",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The full `https` address of the font file: one this service serves, from an upload or one of the fonts it hosts, or one on your own domain or a CDN, which is copied here before mail links it. It cannot be a variable."
      },
      {
        "path": "design.fonts[].format",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The format of the file: `woff2`, `woff`, `truetype` or `opentype`.",
        "values": [
          "woff2",
          "woff",
          "truetype",
          "opentype"
        ]
      },
      {
        "path": "design.fonts[].weight",
        "depth": 2,
        "type": "number | string",
        "required": false,
        "description": "The weight this file holds: a number from 100 to 900 in hundreds, `normal` or `bold`, or for a variable font the lightest and the heaviest it draws, such as `100 900`. Without it, 400."
      },
      {
        "path": "design.fonts[].style",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The style this file holds: `normal` or `italic`. Without it, `normal`.",
        "values": [
          "normal",
          "italic"
        ]
      },
      {
        "path": "design.css",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "CSS of your own for the whole message, up to 20000 characters. It goes into the head after the rules the design makes, and reaches a block by its `className`. A rule that has to beat the style a block carries needs `!important`. `</style`, `@import`, `expression(`, `javascript:`, `behavior:`, `-moz-binding` are refused."
      },
      {
        "path": "design.body",
        "depth": 1,
        "type": "object[]",
        "required": true,
        "description": "The blocks of the message, from top to bottom. A design holds 500 blocks at most, counting the ones inside others, and they sit 8 deep at most."
      },
      {
        "path": "design.body[].kind",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What the block is. `Section`, `Row`, `Column` and `Container` hold other blocks. `Text`, `Heading`, `Button`, `Link`, `Markdown`, `CodeBlock` and `CodeInline` hold text. `Img` is an image, `Hr` a line and `Html` custom code: HTML of your own that goes into the message as it is.",
        "values": [
          "Section",
          "Row",
          "Column",
          "Container",
          "Text",
          "Heading",
          "Button",
          "Link",
          "Img",
          "Hr",
          "Markdown",
          "CodeBlock",
          "CodeInline",
          "Html"
        ]
      },
      {
        "path": "design.body[].id",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The id of the block. No other block of the design has it."
      },
      {
        "path": "design.body[].style",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS for the block, by property name, such as `{ \"fontSize\": \"16px\", \"color\": \"#111111\" }`. Only properties that work in mail are taken."
      },
      {
        "path": "design.body[].align",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Where the block sits across its line: `left`, `center` or `right`.",
        "values": [
          "left",
          "center",
          "right"
        ]
      },
      {
        "path": "design.body[].className",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Class names for the block, one or several with one space between them, such as `hero wide`, 200 characters at most. The `css` of the design reaches the block by them. A name cannot start with `r-`."
      },
      {
        "path": "design.body[].only",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The one kind of screen the block shows on: `desktop` hides it on a phone, and `phone` shows it on a phone and nowhere else. Without it, the block shows everywhere.",
        "values": [
          "desktop",
          "phone"
        ]
      },
      {
        "path": "design.body[].phone",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS that takes the place of the style of the block on a phone, a screen up to 600 pixels wide, by property name, such as `{ \"fontSize\": \"14px\", \"padding\": \"12px\" }`. It takes: fontSize, lineHeight, textAlign, padding, paddingTop, paddingRight, paddingBottom, paddingLeft, margin, marginTop, marginRight, marginBottom, marginLeft, width, maxWidth, height."
      },
      {
        "path": "design.body[].dark",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "Colours that take the place of the ones of the block for a reader in dark mode, by property name, such as `{ \"color\": \"#f4f4f5\" }`. It takes: color, backgroundColor, borderColor."
      },
      {
        "path": "design.body[].text",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The words of a block that holds text, up to 20000 characters. `{{NAME}}` marks a variable. A `Markdown` block takes Markdown here, a `CodeBlock` takes the code and an `Html` block takes its HTML, up to 60000 characters."
      },
      {
        "path": "design.body[].children",
        "depth": 2,
        "type": "unknown[]",
        "required": false,
        "description": "The blocks inside a `Section`, a `Row`, a `Column` or a `Container`, each shaped like a block of `body`. A `Row` takes `Column` blocks only, and a `Column` sits in a `Row` only."
      },
      {
        "path": "design.body[].href",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Where a `Button` or a `Link` leads: a full address, or one variable as the whole value, such as `{{URL}}`."
      },
      {
        "path": "design.body[].target",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Where the link opens: `_blank` for a new tab or `_self`. Without it, `_blank`.",
        "values": [
          "_blank",
          "_self"
        ]
      },
      {
        "path": "design.body[].src",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The address of the picture of an `Img`: a full address, or one variable as the whole value."
      },
      {
        "path": "design.body[].alt",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "What the picture of an `Img` shows, in words, for someone who cannot see it."
      },
      {
        "path": "design.body[].width",
        "depth": 2,
        "type": "string | number",
        "required": false,
        "description": "The width of an `Img` or a `Column`: a number of pixels, or a length such as `50%`."
      },
      {
        "path": "design.body[].height",
        "depth": 2,
        "type": "string | number",
        "required": false,
        "description": "The height of an `Img`: a number of pixels, or a length."
      },
      {
        "path": "design.body[].valign",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Where the content of a `Column` sits: `top`, `middle` or `bottom`.",
        "values": [
          "top",
          "middle",
          "bottom"
        ]
      },
      {
        "path": "design.body[].as",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The level of a `Heading`, from `h1` to `h6`. Without it, `h1`.",
        "values": [
          "h1",
          "h2",
          "h3",
          "h4",
          "h5",
          "h6"
        ]
      },
      {
        "path": "design.body[].language",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The language of a `CodeBlock`, such as `typescript` or `bash`. One it does not know is shown as plain text."
      },
      {
        "path": "design.body[].theme",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The colours of a `CodeBlock`: `oneDark`, `oneLight`, `dracula`, `nord`, `vscDarkPlus`, `vs`, `ghcolors` or `materialLight`. Without it, or with a name it does not know, `oneDark`."
      },
      {
        "path": "design.body[].lineNumbers",
        "depth": 2,
        "type": "boolean",
        "required": false,
        "description": "Whether a `CodeBlock` numbers its lines."
      },
      {
        "path": "design.body[].stack",
        "depth": 2,
        "type": "boolean",
        "required": false,
        "description": "`true` puts the columns of a `Row` under each other on a phone. Only a `Row` takes it."
      },
      {
        "path": "defaults",
        "depth": 0,
        "type": "Record<string, string>",
        "required": true,
        "description": "The default of every variable that has one, by name. A template made from the starter gets them."
      },
      {
        "path": "html",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The HTML the design makes, with the defaults filled in. A variable with no default stays as `{{name}}`."
      },
      {
        "path": "text",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The same message as plain text."
      }
    ]
  },
]
