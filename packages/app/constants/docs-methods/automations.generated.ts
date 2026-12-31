import {
  DOCS_SAMPLE_AUTOMATIONS_CREATE,
  DOCS_SAMPLE_AUTOMATIONS_UPDATE,
  DOCS_SAMPLE_AUTOMATIONS_PUBLISH,
  DOCS_SAMPLE_AUTOMATIONS_PAUSE,
  DOCS_SAMPLE_AUTOMATIONS_RESUME,
  DOCS_SAMPLE_AUTOMATIONS_TEST,
  DOCS_SAMPLE_AUTOMATIONS_ENROLL,
  DOCS_SAMPLE_AUTOMATIONS_DUPLICATE,
  DOCS_SAMPLE_AUTOMATIONS_GET,
  DOCS_SAMPLE_AUTOMATIONS_LIST,
  DOCS_SAMPLE_AUTOMATIONS_REMOVE,
  DOCS_SAMPLE_AUTOMATIONS_VERSIONS,
  DOCS_SAMPLE_AUTOMATIONS_VERSION,
  DOCS_SAMPLE_AUTOMATIONS_RESTORE,
  DOCS_SAMPLE_AUTOMATIONS_BACKFILL,
} from '@/constants/docs-samples/automations.generated'
import type { DashboardDocsMethod } from '@repo/api/types/interfaces/dashboard-docs'

export const DOCS_METHODS_AUTOMATIONS: DashboardDocsMethod[] = [
  {
    ...DOCS_SAMPLE_AUTOMATIONS_CREATE,
    "call": "create",
    "scope": "automations:write",
    "alsoNeeds": null,
    "tool": "automations_create",
    "command": "opensend automations create",
    "sdk": true,
    "signedIn": false,
    "namespace": "automations",
    "input": [
      {
        "path": "name",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "A name for the automation.",
        "note": "Up to 120 characters."
      },
      {
        "path": "description",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "A sentence about what it is for.",
        "note": "Up to 500 characters."
      },
      {
        "path": "trigger",
        "depth": 0,
        "type": "object",
        "required": false,
        "description": "What starts a run. Without it the automation waits for an event you name later."
      },
      {
        "path": "trigger.kind",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What starts a run: `event` (an event you send, or a built-in one), `schedule` (a time that repeats, for everyone in an audience), `date` (a date on each contact) or `manual` (only when you enrol someone).",
        "values": [
          "event",
          "schedule",
          "date",
          "manual"
        ]
      },
      {
        "path": "trigger.event",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `event`: the name of the event, such as `order.paid`. The built-in names are `contact.created`, `contact.updated`, `contact.subscribed`, `contact.unsubscribed`, `contact.joined`, `contact.left`, `email.delivered`, `email.opened`, `email.clicked`, `email.bounced`, `email.complained` and `email.received`."
      },
      {
        "path": "trigger.audienceId",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "The audience the automation is for. Needed for `schedule` and `date`. For `event` it limits the automation to contacts of that audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "trigger.match",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "`all` when every condition has to hold, `any` when one is enough. Without it, all.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "trigger.conditions",
        "depth": 1,
        "type": "object[]",
        "required": false,
        "description": "For `event`: tests the event and the person have to pass to start a run. Only `data`, `contact`, `audience`, `subscribed` and `group` tests can be used here.",
        "note": "Up to 10 items."
      },
      {
        "path": "trigger.conditions[].kind",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "trigger.conditions[].field",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "trigger.conditions[].operator",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "trigger.conditions[].value",
        "depth": 2,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "trigger.conditions[].step",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "trigger.conditions[].status",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "trigger.conditions[].event",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "trigger.conditions[].withinDays",
        "depth": 2,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "trigger.conditions[].audienceId",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "trigger.conditions[].not",
        "depth": 2,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "trigger.conditions[].match",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `group`: `all` when every test inside has to hold, `any` when one is enough.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "trigger.conditions[].conditions",
        "depth": 2,
        "type": "object[]",
        "required": false,
        "description": "For `group`: the tests inside it.",
        "note": "Up to 10 items."
      },
      {
        "path": "trigger.conditions[].conditions[].kind",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "trigger.conditions[].conditions[].field",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "trigger.conditions[].conditions[].operator",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "trigger.conditions[].conditions[].value",
        "depth": 3,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "trigger.conditions[].conditions[].step",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "trigger.conditions[].conditions[].status",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "trigger.conditions[].conditions[].event",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "trigger.conditions[].conditions[].withinDays",
        "depth": 3,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "trigger.conditions[].conditions[].audienceId",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "trigger.conditions[].conditions[].not",
        "depth": 3,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "trigger.every",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `schedule`: how often it repeats: `day`, `week` or `month`.",
        "values": [
          "day",
          "week",
          "month"
        ]
      },
      {
        "path": "trigger.time",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `schedule` and `date`: the time of day it starts, as `HH:MM` in the time zone of the automation."
      },
      {
        "path": "trigger.days",
        "depth": 1,
        "type": "string[]",
        "required": false,
        "description": "For a weekly `schedule`: the days it runs on, such as `[\"mon\", \"thu\"]`.",
        "values": [
          "sun",
          "mon",
          "tue",
          "wed",
          "thu",
          "fri",
          "sat"
        ],
        "note": "Up to 7 items."
      },
      {
        "path": "trigger.dayOfMonth",
        "depth": 1,
        "type": "integer",
        "required": false,
        "description": "For a monthly `schedule`: the day of the month, from 1 to 28."
      },
      {
        "path": "trigger.property",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `date`: the contact property that holds the date, such as `trial_ends_at`."
      },
      {
        "path": "trigger.offsetDays",
        "depth": 1,
        "type": "integer",
        "required": false,
        "description": "For `date`: how many days after the date to start. A negative number starts before it.",
        "note": "From -365 to 365."
      },
      {
        "path": "trigger.yearly",
        "depth": 1,
        "type": "boolean",
        "required": false,
        "description": "For `date`: `true` to start every year on that day, as for a birthday."
      },
      {
        "path": "steps",
        "depth": 0,
        "type": "object[]",
        "required": false,
        "description": "The steps of the flow. The first one is where a run starts.",
        "note": "Up to 200 items."
      },
      {
        "path": "steps[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "An id for the step, unique in the flow: letters, digits and underscores, starting with a letter."
      },
      {
        "path": "steps[].kind",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What the step does: `send_email`, `delay`, `wait_until`, `wait_for_event`, `condition`, `branch`, `split`, `update_contact`, `delete_contact`, `add_to_audience`, `remove_from_audience`, `webhook`, `send_event`, `ask_ai`, `loop` or `exit`.",
        "values": [
          "send_email",
          "delay",
          "wait_until",
          "wait_for_event",
          "condition",
          "branch",
          "split",
          "update_contact",
          "delete_contact",
          "add_to_audience",
          "remove_from_audience",
          "webhook",
          "send_event",
          "ask_ai",
          "loop",
          "exit"
        ]
      },
      {
        "path": "steps[].name",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "A name of your own for the step.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].next",
        "depth": 1,
        "type": "string | null",
        "required": false,
        "description": "The id of the step that follows, or `null` to end the run here. Without it the step after this one in the list follows. For `loop`: the step that follows once the run has gone back `times` times. `exit` and `delete_contact` always end the run."
      },
      {
        "path": "steps[].yes",
        "depth": 1,
        "type": "string | null",
        "required": false,
        "description": "For `condition`, `split` with `percent` and `wait_for_event`: the step that follows when the condition holds, the person lands in the first share, or the event arrives. `null` ends the run."
      },
      {
        "path": "steps[].no",
        "depth": 1,
        "type": "string | null",
        "required": false,
        "description": "For `condition`, `split` with `percent` and `wait_for_event`: the step that follows otherwise. For `branch`: the step that follows when no path holds. `null` ends the run."
      },
      {
        "path": "steps[].from",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the sender, on a verified domain, such as `Acme <hello@mail.example.com>`. With a template that has a sender it can be left out.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].to",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: another recipient than the person of the run, such as a team address.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].replyTo",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the address replies go to. Without it, the one of the template when it has one, then the default of the workspace.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].subject",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the subject line. `{{name}}` slots are filled in.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].html",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the message as HTML. `{{name}}` slots are filled in.",
        "note": "Up to 200,000 characters."
      },
      {
        "path": "steps[].text",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the message as plain text. With a template it replaces the plain text of the template.",
        "note": "Up to 200,000 characters."
      },
      {
        "path": "steps[].template",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the id or the alias of a published template, in place of `html`. A `subject` or `text` on the step replaces the one of the template. Not with `design`.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].design",
        "depth": 1,
        "type": "object",
        "required": false,
        "description": "For `send_email`: the message built from blocks, as a template takes it. The `html` and `text` of the step are made from it each time the flow is saved, so what you send in them is replaced. Not with `template`."
      },
      {
        "path": "steps[].design.preview",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The line a mail app shows beside the subject before the message is opened. `{{NAME}}` marks a variable.",
        "note": "Up to 256 characters."
      },
      {
        "path": "steps[].design.style",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS for the whole message, by property name. A background colour fills the page, a `maxWidth` centres the content, and `fontFamily`, `fontSize` and `lineHeight` are what text gets unless a block sets its own."
      },
      {
        "path": "steps[].design.dark",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "Colours for the whole message for a reader in dark mode, by property name: `backgroundColor` fills the page, and `color` and `borderColor` go to the content. It takes: color, backgroundColor, borderColor."
      },
      {
        "path": "steps[].design.fonts",
        "depth": 2,
        "type": "object[]",
        "required": false,
        "description": "Fonts the message loads from an address of your own, 4 at most. A block or the page uses one by naming its `family` in `fontFamily`, and gets its `fallback` added for the mail apps that load no web fonts."
      },
      {
        "path": "steps[].design.fonts[].family",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "The name of the font, such as `Inter`. A block or the page uses the font by naming it in `fontFamily`."
      },
      {
        "path": "steps[].design.fonts[].fallback",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "The fonts to use where this one does not load, the one you want most first, such as `Helvetica, Arial, sans-serif`. Pick fonts every device has."
      },
      {
        "path": "steps[].design.fonts[].url",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "The full `https` address of the font file: one this service serves, from an upload or one of the fonts it hosts, or one on your own domain or a CDN, which is copied here before mail links it. It cannot be a variable.",
        "note": "Up to 2,048 characters."
      },
      {
        "path": "steps[].design.fonts[].format",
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
        "path": "steps[].design.fonts[].weight",
        "depth": 3,
        "type": "number | string",
        "required": false,
        "description": "The weight this file holds: a number from 100 to 900 in hundreds, `normal` or `bold`, or for a variable font the lightest and the heaviest it draws, such as `100 900`. Without it, 400."
      },
      {
        "path": "steps[].design.fonts[].style",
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
        "path": "steps[].design.css",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "CSS of your own for the whole message, up to 20000 characters. It goes into the head after the rules the design makes, and reaches a block by its `className`. A rule that has to beat the style a block carries needs `!important`. `</style`, `@import`, `expression(`, `javascript:`, `behavior:`, `-moz-binding` are refused."
      },
      {
        "path": "steps[].design.body",
        "depth": 2,
        "type": "object[]",
        "required": true,
        "description": "The blocks of the message, from top to bottom. A design holds 500 blocks at most, counting the ones inside others, and they sit 8 deep at most."
      },
      {
        "path": "steps[].design.body[].kind",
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
        "path": "steps[].design.body[].id",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "A name for the block that no other block of the design has: lowercase letters, digits and hyphens. Leave it out and the block gets one."
      },
      {
        "path": "steps[].design.body[].style",
        "depth": 3,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS for the block, by property name, such as `{ \"fontSize\": \"16px\", \"color\": \"#111111\" }`. Only properties that work in mail are taken."
      },
      {
        "path": "steps[].design.body[].align",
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
        "path": "steps[].design.body[].className",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "Class names for the block, one or several with one space between them, such as `hero wide`, 200 characters at most. The `css` of the design reaches the block by them. A name cannot start with `r-`."
      },
      {
        "path": "steps[].design.body[].only",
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
        "path": "steps[].design.body[].phone",
        "depth": 3,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS that takes the place of the style of the block on a phone, a screen up to 600 pixels wide, by property name, such as `{ \"fontSize\": \"14px\", \"padding\": \"12px\" }`. It takes: fontSize, lineHeight, textAlign, padding, paddingTop, paddingRight, paddingBottom, paddingLeft, margin, marginTop, marginRight, marginBottom, marginLeft, width, maxWidth, height."
      },
      {
        "path": "steps[].design.body[].dark",
        "depth": 3,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "Colours that take the place of the ones of the block for a reader in dark mode, by property name, such as `{ \"color\": \"#f4f4f5\" }`. It takes: color, backgroundColor, borderColor."
      },
      {
        "path": "steps[].design.body[].text",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "The words of a block that holds text, up to 20000 characters. `{{NAME}}` marks a variable. A `Markdown` block takes Markdown here, a `CodeBlock` takes the code and an `Html` block takes its HTML, up to 60000 characters."
      },
      {
        "path": "steps[].design.body[].children",
        "depth": 3,
        "type": "unknown[]",
        "required": false,
        "description": "The blocks inside a `Section`, a `Row`, a `Column` or a `Container`, each shaped like a block of `body`. A `Row` takes `Column` blocks only, and a `Column` sits in a `Row` only.",
        "note": "Up to 500 items."
      },
      {
        "path": "steps[].design.body[].href",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "Where a `Button` or a `Link` leads: a full address, or one variable as the whole value, such as `{{URL}}`.",
        "note": "Up to 2,048 characters."
      },
      {
        "path": "steps[].design.body[].target",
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
        "path": "steps[].design.body[].src",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "The address of the picture of an `Img`: a full address, or one variable as the whole value.",
        "note": "Up to 2,048 characters."
      },
      {
        "path": "steps[].design.body[].alt",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "What the picture of an `Img` shows, in words, for someone who cannot see it.",
        "note": "Up to 512 characters."
      },
      {
        "path": "steps[].design.body[].width",
        "depth": 3,
        "type": "string | number",
        "required": false,
        "description": "The width of an `Img` or a `Column`: a number of pixels, or a length such as `50%`.",
        "note": "Up to 32 characters."
      },
      {
        "path": "steps[].design.body[].height",
        "depth": 3,
        "type": "string | number",
        "required": false,
        "description": "The height of an `Img`: a number of pixels, or a length.",
        "note": "Up to 32 characters."
      },
      {
        "path": "steps[].design.body[].valign",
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
        "path": "steps[].design.body[].as",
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
        "path": "steps[].design.body[].language",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "The language of a `CodeBlock`, such as `typescript` or `bash`. One it does not know is shown as plain text.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].design.body[].theme",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "The colours of a `CodeBlock`: `oneDark`, `oneLight`, `dracula`, `nord`, `vscDarkPlus`, `vs`, `ghcolors` or `materialLight`. Without it, or with a name it does not know, `oneDark`.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].design.body[].lineNumbers",
        "depth": 3,
        "type": "boolean",
        "required": false,
        "description": "Whether a `CodeBlock` numbers its lines."
      },
      {
        "path": "steps[].design.body[].stack",
        "depth": 3,
        "type": "boolean",
        "required": false,
        "description": "`true` puts the columns of a `Row` under each other on a phone. Only a `Row` takes it."
      },
      {
        "path": "steps[].variables",
        "depth": 1,
        "type": "Record<string, string>",
        "required": false,
        "description": "For `send_email`: values for `{{name}}` slots, by name. A value can hold slots of its own. A slot that nothing fills takes the default of the template, then the fallback of the contact property of that name. A slot still empty after that fails the run with `missing_variable`."
      },
      {
        "path": "steps[].topicId",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the id of a topic to send the email on. A person who does not get the topic is skipped at this step and the run goes on, an address that is no contact follows the default of the topic, and the unsubscribe link takes the reader out of that topic only. It is not applied when the step has `to`, or in a test run.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].amount",
        "depth": 1,
        "type": "integer",
        "required": false,
        "description": "For `delay`: how long to wait. For `wait_for_event`: how long to wait for the event before the `no` path is taken, 365 days without it. For `wait_until` with a `date`: how long before or after the date to go on. It can be at most 365 days.",
        "note": "From 1 to 525,600."
      },
      {
        "path": "steps[].unit",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "The unit of `amount`: `minutes`, `hours`, `days` or `weeks`.",
        "values": [
          "minutes",
          "hours",
          "days",
          "weeks"
        ]
      },
      {
        "path": "steps[].time",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `wait_until`: the time of day to go on at, as `HH:MM` in the time zone of the automation. With a `date` that has no time, the time on that day."
      },
      {
        "path": "steps[].date",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `wait_until`: a date to wait for, in place of a time of day. An ISO 8601 date or time such as `2026-12-24` or `2026-12-24T18:00:00Z`, a Unix time, or a slot that holds one, such as `{{starts_at}}`. A date that has passed lets the run go on at once. A date more than 365 days away, or one that cannot be read, fails the run.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].before",
        "depth": 1,
        "type": "boolean",
        "required": false,
        "description": "For `wait_until` with a `date` and an `amount`: `true` to go on that long before the date, such as a day before. Without it, that long after."
      },
      {
        "path": "steps[].days",
        "depth": 1,
        "type": "string[]",
        "required": false,
        "description": "For `wait_until`: the days of the week it may go on, such as `[\"mon\", \"tue\"]`. Without it, any day.",
        "values": [
          "sun",
          "mon",
          "tue",
          "wed",
          "thu",
          "fri",
          "sat"
        ],
        "note": "Up to 7 items."
      },
      {
        "path": "steps[].event",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `wait_for_event`: the name of the event to wait for. For `send_event`: the name of the event to send, one of your own."
      },
      {
        "path": "steps[].match",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "`all` when every condition has to hold, `any` when one is enough. Without it, all.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "steps[].conditions",
        "depth": 1,
        "type": "object[]",
        "required": false,
        "description": "For `condition`: the tests. For `wait_for_event`: tests the event has to pass, where `data` reads the event that arrives.",
        "note": "Up to 10 items."
      },
      {
        "path": "steps[].conditions[].kind",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "steps[].conditions[].field",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].conditions[].operator",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "steps[].conditions[].value",
        "depth": 2,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].conditions[].step",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "steps[].conditions[].status",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "steps[].conditions[].event",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "steps[].conditions[].withinDays",
        "depth": 2,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "steps[].conditions[].audienceId",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].conditions[].not",
        "depth": 2,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "steps[].conditions[].match",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `group`: `all` when every test inside has to hold, `any` when one is enough.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "steps[].conditions[].conditions",
        "depth": 2,
        "type": "object[]",
        "required": false,
        "description": "For `group`: the tests inside it.",
        "note": "Up to 10 items."
      },
      {
        "path": "steps[].conditions[].conditions[].kind",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "steps[].conditions[].conditions[].field",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].conditions[].conditions[].operator",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "steps[].conditions[].conditions[].value",
        "depth": 3,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].conditions[].conditions[].step",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "steps[].conditions[].conditions[].status",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "steps[].conditions[].conditions[].event",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "steps[].conditions[].conditions[].withinDays",
        "depth": 3,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "steps[].conditions[].conditions[].audienceId",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].conditions[].conditions[].not",
        "depth": 3,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "steps[].branches",
        "depth": 1,
        "type": "object[]",
        "required": false,
        "description": "For `branch`: two to eight paths, tested in order. A run takes the first one whose conditions hold, and the `no` path when none does.",
        "note": "Up to 8 items."
      },
      {
        "path": "steps[].branches[].name",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What the path is called. It shows on the canvas and in the run.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].branches[].match",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "`all` when every condition has to hold, `any` when one is enough. Without it, all.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "steps[].branches[].conditions",
        "depth": 2,
        "type": "object[]",
        "required": false,
        "description": "The tests a run has to pass to take this path, as on a `condition` step.",
        "note": "Up to 10 items."
      },
      {
        "path": "steps[].branches[].conditions[].kind",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].field",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].branches[].conditions[].operator",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].value",
        "depth": 3,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].branches[].conditions[].step",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "steps[].branches[].conditions[].status",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].event",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "steps[].branches[].conditions[].withinDays",
        "depth": 3,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "steps[].branches[].conditions[].audienceId",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].branches[].conditions[].not",
        "depth": 3,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "steps[].branches[].conditions[].match",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `group`: `all` when every test inside has to hold, `any` when one is enough.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].conditions",
        "depth": 3,
        "type": "object[]",
        "required": false,
        "description": "For `group`: the tests inside it.",
        "note": "Up to 10 items."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].kind",
        "depth": 4,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].field",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].operator",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].value",
        "depth": 4,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].step",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].status",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].event",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].withinDays",
        "depth": 4,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].audienceId",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].not",
        "depth": 4,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "steps[].branches[].to",
        "depth": 2,
        "type": "string | null",
        "required": false,
        "description": "The id of the step that follows when this path is taken. `null` ends the run."
      },
      {
        "path": "steps[].percent",
        "depth": 1,
        "type": "integer",
        "required": false,
        "description": "For `split` into two: the share of people, in percent, who take the `yes` path. The rest take `no`. Leave it out with `shares`.",
        "note": "From 1 to 99."
      },
      {
        "path": "steps[].shares",
        "depth": 1,
        "type": "object[]",
        "required": false,
        "description": "For `split` into more than two: two to eight shares, each with a name, a percent and the step it leads to, adding up to 100. A run that comes back to the split takes the same share, and a new run draws again. In place of `percent`, `yes` and `no`.",
        "note": "Up to 8 items."
      },
      {
        "path": "steps[].shares[].name",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What the share is called. It shows on the canvas and in the run.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].shares[].percent",
        "depth": 2,
        "type": "integer",
        "required": true,
        "description": "The part of the people who take this share, in percent. The shares add up to 100.",
        "note": "From 1 to 99."
      },
      {
        "path": "steps[].shares[].to",
        "depth": 2,
        "type": "string | null",
        "required": false,
        "description": "The id of the step that follows for this share. `null` ends the run."
      },
      {
        "path": "steps[].back",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `loop`: the id of an earlier step to go back to. Every way from it back to the loop has to pass a wait (`delay`, `wait_for_event`, or `wait_until` with a time of day)."
      },
      {
        "path": "steps[].times",
        "depth": 1,
        "type": "integer",
        "required": false,
        "description": "For `loop`: how many times a run goes back, from 1 to 100. After that it goes on to `next`, and the count starts again the next time the run reaches the loop."
      },
      {
        "path": "steps[].prompt",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `ask_ai`: what to ask the model. `{{name}}` slots are filled from the run, as in an email. The model sees this text and nothing else. A workspace asks the model at most 500 times a day, 20 on the free plan, tests included, and after that the step waits until midnight UTC, or fails in a test.",
        "note": "Up to 4,000 characters."
      },
      {
        "path": "steps[].save",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `ask_ai`: the name the answer is saved under in the data of the run, such as `opening_line`. Later steps use it as `{{opening_line}}`, and a condition reads it as data."
      },
      {
        "path": "steps[].choices",
        "depth": 1,
        "type": "string[]",
        "required": false,
        "description": "For `ask_ai`: two to eight answers the model has to choose from, such as `[\"billing\", \"support\", \"sales\"]`. The choice is saved as written here, or as an empty value when the model picks none of them, so a `branch` after it can follow it.",
        "note": "Up to 8 items."
      },
      {
        "path": "steps[].model",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `ask_ai`: which model answers. `standard` is the model of the assistant, `fast` a smaller one that answers sooner, for short answers and choices. Without it, `standard`.",
        "values": [
          "standard",
          "fast"
        ]
      },
      {
        "path": "steps[].firstName",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `update_contact`: a new first name.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].lastName",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `update_contact`: a new last name.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].properties",
        "depth": 1,
        "type": "Record<string, string | number | boolean | null>",
        "required": false,
        "description": "For `update_contact`: properties to set, by name. `null` removes one. Text can hold `{{name}}` slots."
      },
      {
        "path": "steps[].subscription",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `update_contact`: `subscribed` or `unsubscribed`.",
        "values": [
          "subscribed",
          "unsubscribed"
        ]
      },
      {
        "path": "steps[].audienceId",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `add_to_audience` and `remove_from_audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].webhookId",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `webhook`: the id of the webhook that gets an `automation.step` event.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].data",
        "depth": 1,
        "type": "Record<string, string | number | boolean>",
        "required": false,
        "description": "For `send_event`: values that go with the event, by name. Text can hold `{{name}}` slots."
      },
      {
        "path": "settings",
        "depth": 0,
        "type": "object",
        "required": false,
        "description": "The rules of the automation. What you leave out keeps its default: `timezone` `UTC`, `reentry` `after_exit` with `reentryAfterDays` 0, `respectUnsubscribes` `true`, no `exitOn` events, and `null` for `window`, `frequencyCap` and `timezoneProperty`."
      },
      {
        "path": "settings.timezone",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "The time zone its times are read in, such as `Europe/London`.",
        "note": "Up to 120 characters."
      },
      {
        "path": "settings.reentry",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "Whether a person can go through it again: `once` (never), `after_exit` (when they are not in it any more) or `always` (every time, even while they are in it).",
        "values": [
          "once",
          "after_exit",
          "always"
        ]
      },
      {
        "path": "settings.reentryAfterDays",
        "depth": 1,
        "type": "integer",
        "required": false,
        "description": "With `after_exit`: how many days have to pass after a run ends. 0 for none.",
        "note": "From 0 to 365."
      },
      {
        "path": "settings.window",
        "depth": 1,
        "type": "object | null",
        "required": false,
        "description": "The sending hours. An email that is due outside them waits until they open. `null` sends at any time."
      },
      {
        "path": "settings.window.days",
        "depth": 2,
        "type": "string[]",
        "required": true,
        "description": "The days emails may go out on, such as `[\"mon\", \"fri\"]`.",
        "values": [
          "sun",
          "mon",
          "tue",
          "wed",
          "thu",
          "fri",
          "sat"
        ],
        "note": "Up to 7 items."
      },
      {
        "path": "settings.window.from",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "When the sending hours open, as `HH:MM`."
      },
      {
        "path": "settings.window.to",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "When they close, as `HH:MM`."
      },
      {
        "path": "settings.exitOn",
        "depth": 1,
        "type": "string[]",
        "required": false,
        "description": "Events that take a person out of the automation when they arrive.",
        "note": "Up to 10 items."
      },
      {
        "path": "settings.respectUnsubscribes",
        "depth": 1,
        "type": "boolean",
        "required": false,
        "description": "`true` for marketing: triggers do not enter an unsubscribed contact (`automations.enroll` does), a run ends at its next email to the contact once the contact has unsubscribed, and emails to contacts carry the unsubscribe link. `false` for mail that always has to arrive, such as receipts."
      },
      {
        "path": "settings.frequencyCap",
        "depth": 1,
        "type": "object | null",
        "required": false,
        "description": "How many emails one person may get in a stretch of time before an email step of this automation holds back. `null` for no cap."
      },
      {
        "path": "settings.frequencyCap.emails",
        "depth": 2,
        "type": "integer",
        "required": true,
        "description": "How many emails a person may get in the stretch of time, from 1 to 50."
      },
      {
        "path": "settings.frequencyCap.within",
        "depth": 2,
        "type": "integer",
        "required": true,
        "description": "How long the stretch of time is, in `unit`s, up to 365 days.",
        "note": "From 1 to 525,600."
      },
      {
        "path": "settings.frequencyCap.unit",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The unit of `within`: `minutes`, `hours`, `days` or `weeks`.",
        "values": [
          "minutes",
          "hours",
          "days",
          "weeks"
        ]
      },
      {
        "path": "settings.frequencyCap.scope",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "Which emails count: `automation` for the ones this automation sent the person, `workspace` for the ones every automation of the workspace sent them, `all` for every email the workspace sent them, broadcasts and single emails included.",
        "values": [
          "automation",
          "workspace",
          "all"
        ]
      },
      {
        "path": "settings.frequencyCap.action",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What an email over the cap does: `skip` leaves it out and the run goes on, `wait` holds the run until the person is under the cap again.",
        "values": [
          "skip",
          "wait"
        ]
      },
      {
        "path": "settings.timezoneProperty",
        "depth": 1,
        "type": "string | null",
        "required": false,
        "description": "The contact property that holds each person's own time zone, such as `timezone` with `Europe/Paris` in it. When it is set, the sending hours, the times and dates of `wait_until` and the time of a schedule or date trigger are read in that zone, or in `timezone` for a person whose zone is missing or unknown. `null` reads every time in `timezone`."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"automation\"",
        "required": true,
        "description": "Always `automation`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the automation."
      },
      {
        "path": "name",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The name of the automation."
      },
      {
        "path": "description",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "A sentence about what it is for. Empty when none was given."
      },
      {
        "path": "status",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "`draft` until it is published, `active` while people can enter, `paused` when it is held.",
        "values": [
          "draft",
          "active",
          "paused"
        ]
      },
      {
        "path": "pausedReason",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "Why it is paused: `manual` when a person paused it, what stopped working (`sender`, `template`, `audience`, `webhook`, or `model` when no model is connected for an AI step), or `limit` when the plan has no emails left this month, which ends by itself once the month has turned, the plan is larger or an open invoice for extra emails is paid. `null` while it is not paused.",
        "values": [
          "manual",
          "sender",
          "template",
          "audience",
          "webhook",
          "limit",
          "model"
        ]
      },
      {
        "path": "pausedDetail",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "More about why it is paused. Empty when a person paused it."
      },
      {
        "path": "trigger",
        "depth": 0,
        "type": "object",
        "required": true,
        "description": "What starts a run, in the copy you edit."
      },
      {
        "path": "trigger.kind",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What starts a run: `event` (an event you send, or a built-in one), `schedule` (a time that repeats, for everyone in an audience), `date` (a date on each contact) or `manual` (only when you enrol someone).",
        "values": [
          "event",
          "schedule",
          "date",
          "manual"
        ]
      },
      {
        "path": "trigger.event",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `event`: the name of the event, such as `order.paid`. The built-in names are `contact.created`, `contact.updated`, `contact.subscribed`, `contact.unsubscribed`, `contact.joined`, `contact.left`, `email.delivered`, `email.opened`, `email.clicked`, `email.bounced`, `email.complained` and `email.received`."
      },
      {
        "path": "trigger.audienceId",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "The audience the automation is for. Needed for `schedule` and `date`. For `event` it limits the automation to contacts of that audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "trigger.match",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "`all` when every condition has to hold, `any` when one is enough. Without it, all.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "trigger.conditions",
        "depth": 1,
        "type": "object[]",
        "required": false,
        "description": "For `event`: tests the event and the person have to pass to start a run. Only `data`, `contact`, `audience`, `subscribed` and `group` tests can be used here.",
        "note": "Up to 10 items."
      },
      {
        "path": "trigger.conditions[].kind",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "trigger.conditions[].field",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "trigger.conditions[].operator",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "trigger.conditions[].value",
        "depth": 2,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "trigger.conditions[].step",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "trigger.conditions[].status",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "trigger.conditions[].event",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "trigger.conditions[].withinDays",
        "depth": 2,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "trigger.conditions[].audienceId",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "trigger.conditions[].not",
        "depth": 2,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "trigger.conditions[].match",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `group`: `all` when every test inside has to hold, `any` when one is enough.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "trigger.conditions[].conditions",
        "depth": 2,
        "type": "object[]",
        "required": false,
        "description": "For `group`: the tests inside it.",
        "note": "Up to 10 items."
      },
      {
        "path": "trigger.conditions[].conditions[].kind",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "trigger.conditions[].conditions[].field",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "trigger.conditions[].conditions[].operator",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "trigger.conditions[].conditions[].value",
        "depth": 3,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "trigger.conditions[].conditions[].step",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "trigger.conditions[].conditions[].status",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "trigger.conditions[].conditions[].event",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "trigger.conditions[].conditions[].withinDays",
        "depth": 3,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "trigger.conditions[].conditions[].audienceId",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "trigger.conditions[].conditions[].not",
        "depth": 3,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "trigger.every",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `schedule`: how often it repeats: `day`, `week` or `month`.",
        "values": [
          "day",
          "week",
          "month"
        ]
      },
      {
        "path": "trigger.time",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `schedule` and `date`: the time of day it starts, as `HH:MM` in the time zone of the automation."
      },
      {
        "path": "trigger.days",
        "depth": 1,
        "type": "string[]",
        "required": false,
        "description": "For a weekly `schedule`: the days it runs on, such as `[\"mon\", \"thu\"]`.",
        "values": [
          "sun",
          "mon",
          "tue",
          "wed",
          "thu",
          "fri",
          "sat"
        ],
        "note": "Up to 7 items."
      },
      {
        "path": "trigger.dayOfMonth",
        "depth": 1,
        "type": "integer",
        "required": false,
        "description": "For a monthly `schedule`: the day of the month, from 1 to 28."
      },
      {
        "path": "trigger.property",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `date`: the contact property that holds the date, such as `trial_ends_at`."
      },
      {
        "path": "trigger.offsetDays",
        "depth": 1,
        "type": "integer",
        "required": false,
        "description": "For `date`: how many days after the date to start. A negative number starts before it.",
        "note": "From -365 to 365."
      },
      {
        "path": "trigger.yearly",
        "depth": 1,
        "type": "boolean",
        "required": false,
        "description": "For `date`: `true` to start every year on that day, as for a birthday."
      },
      {
        "path": "settings",
        "depth": 0,
        "type": "object",
        "required": true,
        "description": "The rules of the automation, in the copy you edit."
      },
      {
        "path": "settings.timezone",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The time zone its times are read in, such as `Europe/London`.",
        "note": "Up to 120 characters."
      },
      {
        "path": "settings.reentry",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "Whether a person can go through it again: `once` (never), `after_exit` (when they are not in it any more) or `always` (every time, even while they are in it).",
        "values": [
          "once",
          "after_exit",
          "always"
        ]
      },
      {
        "path": "settings.reentryAfterDays",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "With `after_exit`: how many days have to pass after a run ends. 0 for none.",
        "note": "From 0 to 365."
      },
      {
        "path": "settings.window",
        "depth": 1,
        "type": "object | null",
        "required": true,
        "description": "The sending hours. An email that is due outside them waits until they open. `null` sends at any time."
      },
      {
        "path": "settings.window.days",
        "depth": 2,
        "type": "string[]",
        "required": true,
        "description": "The days emails may go out on, such as `[\"mon\", \"fri\"]`.",
        "values": [
          "sun",
          "mon",
          "tue",
          "wed",
          "thu",
          "fri",
          "sat"
        ],
        "note": "Up to 7 items."
      },
      {
        "path": "settings.window.from",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "When the sending hours open, as `HH:MM`."
      },
      {
        "path": "settings.window.to",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "When they close, as `HH:MM`."
      },
      {
        "path": "settings.exitOn",
        "depth": 1,
        "type": "string[]",
        "required": true,
        "description": "Events that take a person out of the automation when they arrive.",
        "note": "Up to 10 items."
      },
      {
        "path": "settings.respectUnsubscribes",
        "depth": 1,
        "type": "boolean",
        "required": true,
        "description": "`true` for marketing: triggers do not enter an unsubscribed contact (`automations.enroll` does), a run ends at its next email to the contact once the contact has unsubscribed, and emails to contacts carry the unsubscribe link. `false` for mail that always has to arrive, such as receipts."
      },
      {
        "path": "settings.frequencyCap",
        "depth": 1,
        "type": "object | null",
        "required": true,
        "description": "How many emails one person may get in a stretch of time before an email step of this automation holds back. `null` for no cap."
      },
      {
        "path": "settings.frequencyCap.emails",
        "depth": 2,
        "type": "integer",
        "required": true,
        "description": "How many emails a person may get in the stretch of time, from 1 to 50."
      },
      {
        "path": "settings.frequencyCap.within",
        "depth": 2,
        "type": "integer",
        "required": true,
        "description": "How long the stretch of time is, in `unit`s, up to 365 days.",
        "note": "From 1 to 525,600."
      },
      {
        "path": "settings.frequencyCap.unit",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The unit of `within`: `minutes`, `hours`, `days` or `weeks`.",
        "values": [
          "minutes",
          "hours",
          "days",
          "weeks"
        ]
      },
      {
        "path": "settings.frequencyCap.scope",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "Which emails count: `automation` for the ones this automation sent the person, `workspace` for the ones every automation of the workspace sent them, `all` for every email the workspace sent them, broadcasts and single emails included.",
        "values": [
          "automation",
          "workspace",
          "all"
        ]
      },
      {
        "path": "settings.frequencyCap.action",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What an email over the cap does: `skip` leaves it out and the run goes on, `wait` holds the run until the person is under the cap again.",
        "values": [
          "skip",
          "wait"
        ]
      },
      {
        "path": "settings.timezoneProperty",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The contact property that holds each person's own time zone, such as `timezone` with `Europe/Paris` in it. When it is set, the sending hours, the times and dates of `wait_until` and the time of a schedule or date trigger are read in that zone, or in `timezone` for a person whose zone is missing or unknown. `null` reads every time in `timezone`."
      },
      {
        "path": "stepCount",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "How many steps the copy you edit has."
      },
      {
        "path": "version",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "The number of the published version. 0 when it was never published."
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
        "description": "`true` when the copy you edit differs from the published one."
      },
      {
        "path": "stats",
        "depth": 0,
        "type": "object",
        "required": true,
        "description": "What its runs have done so far."
      },
      {
        "path": "stats.entered",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs have started."
      },
      {
        "path": "stats.active",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs are going on now."
      },
      {
        "path": "stats.completed",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs reached the end of their path."
      },
      {
        "path": "stats.exited",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs left early."
      },
      {
        "path": "stats.failed",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs ended on a step that failed."
      },
      {
        "path": "stats.canceled",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs were cancelled."
      },
      {
        "path": "stats.sent",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many emails its runs sent."
      },
      {
        "path": "stats.lastRunAt",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "When a run last started, or `null`."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the automation was made."
      },
      {
        "path": "updatedAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When it was last changed."
      },
      {
        "path": "steps",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "The steps of the copy you edit. The first one is where a run starts."
      },
      {
        "path": "steps[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "An id for the step, unique in the flow: letters, digits and underscores, starting with a letter."
      },
      {
        "path": "steps[].kind",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What the step does: `send_email`, `delay`, `wait_until`, `wait_for_event`, `condition`, `branch`, `split`, `update_contact`, `delete_contact`, `add_to_audience`, `remove_from_audience`, `webhook`, `send_event`, `ask_ai`, `loop` or `exit`.",
        "values": [
          "send_email",
          "delay",
          "wait_until",
          "wait_for_event",
          "condition",
          "branch",
          "split",
          "update_contact",
          "delete_contact",
          "add_to_audience",
          "remove_from_audience",
          "webhook",
          "send_event",
          "ask_ai",
          "loop",
          "exit"
        ]
      },
      {
        "path": "steps[].name",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "A name of your own for the step.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].next",
        "depth": 1,
        "type": "string | null",
        "required": false,
        "description": "The id of the step that follows, or `null` to end the run here. Without it the step after this one in the list follows. For `loop`: the step that follows once the run has gone back `times` times. `exit` and `delete_contact` always end the run."
      },
      {
        "path": "steps[].yes",
        "depth": 1,
        "type": "string | null",
        "required": false,
        "description": "For `condition`, `split` with `percent` and `wait_for_event`: the step that follows when the condition holds, the person lands in the first share, or the event arrives. `null` ends the run."
      },
      {
        "path": "steps[].no",
        "depth": 1,
        "type": "string | null",
        "required": false,
        "description": "For `condition`, `split` with `percent` and `wait_for_event`: the step that follows otherwise. For `branch`: the step that follows when no path holds. `null` ends the run."
      },
      {
        "path": "steps[].from",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the sender, on a verified domain, such as `Acme <hello@mail.example.com>`. With a template that has a sender it can be left out.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].to",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: another recipient than the person of the run, such as a team address.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].replyTo",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the address replies go to. Without it, the one of the template when it has one, then the default of the workspace.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].subject",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the subject line. `{{name}}` slots are filled in.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].html",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the message as HTML. `{{name}}` slots are filled in.",
        "note": "Up to 200,000 characters."
      },
      {
        "path": "steps[].text",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the message as plain text. With a template it replaces the plain text of the template.",
        "note": "Up to 200,000 characters."
      },
      {
        "path": "steps[].template",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the id or the alias of a published template, in place of `html`. A `subject` or `text` on the step replaces the one of the template. Not with `design`.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].design",
        "depth": 1,
        "type": "object",
        "required": false,
        "description": "For `send_email`: the message built from blocks, when the step has one."
      },
      {
        "path": "steps[].design.preview",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The line a mail app shows beside the subject before the message is opened. `{{NAME}}` marks a variable."
      },
      {
        "path": "steps[].design.style",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS for the whole message, by property name. A background colour fills the page, a `maxWidth` centres the content, and `fontFamily`, `fontSize` and `lineHeight` are what text gets unless a block sets its own."
      },
      {
        "path": "steps[].design.dark",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "Colours for the whole message for a reader in dark mode, by property name: `backgroundColor` fills the page, and `color` and `borderColor` go to the content. It takes: color, backgroundColor, borderColor."
      },
      {
        "path": "steps[].design.fonts",
        "depth": 2,
        "type": "object[]",
        "required": false,
        "description": "Fonts the message loads from an address of your own, 4 at most. A block or the page uses one by naming its `family` in `fontFamily`, and gets its `fallback` added for the mail apps that load no web fonts."
      },
      {
        "path": "steps[].design.fonts[].family",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "The name of the font, such as `Inter`. A block or the page uses the font by naming it in `fontFamily`."
      },
      {
        "path": "steps[].design.fonts[].fallback",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "The fonts to use where this one does not load, the one you want most first, such as `Helvetica, Arial, sans-serif`. Pick fonts every device has."
      },
      {
        "path": "steps[].design.fonts[].url",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "The full `https` address of the font file: one this service serves, from an upload or one of the fonts it hosts, or one on your own domain or a CDN, which is copied here before mail links it. It cannot be a variable."
      },
      {
        "path": "steps[].design.fonts[].format",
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
        "path": "steps[].design.fonts[].weight",
        "depth": 3,
        "type": "number | string",
        "required": false,
        "description": "The weight this file holds: a number from 100 to 900 in hundreds, `normal` or `bold`, or for a variable font the lightest and the heaviest it draws, such as `100 900`. Without it, 400."
      },
      {
        "path": "steps[].design.fonts[].style",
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
        "path": "steps[].design.css",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "CSS of your own for the whole message, up to 20000 characters. It goes into the head after the rules the design makes, and reaches a block by its `className`. A rule that has to beat the style a block carries needs `!important`. `</style`, `@import`, `expression(`, `javascript:`, `behavior:`, `-moz-binding` are refused."
      },
      {
        "path": "steps[].design.body",
        "depth": 2,
        "type": "object[]",
        "required": true,
        "description": "The blocks of the message, from top to bottom. A design holds 500 blocks at most, counting the ones inside others, and they sit 8 deep at most."
      },
      {
        "path": "steps[].design.body[].kind",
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
        "path": "steps[].design.body[].id",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "The id of the block. No other block of the design has it."
      },
      {
        "path": "steps[].design.body[].style",
        "depth": 3,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS for the block, by property name, such as `{ \"fontSize\": \"16px\", \"color\": \"#111111\" }`. Only properties that work in mail are taken."
      },
      {
        "path": "steps[].design.body[].align",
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
        "path": "steps[].design.body[].className",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "Class names for the block, one or several with one space between them, such as `hero wide`, 200 characters at most. The `css` of the design reaches the block by them. A name cannot start with `r-`."
      },
      {
        "path": "steps[].design.body[].only",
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
        "path": "steps[].design.body[].phone",
        "depth": 3,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS that takes the place of the style of the block on a phone, a screen up to 600 pixels wide, by property name, such as `{ \"fontSize\": \"14px\", \"padding\": \"12px\" }`. It takes: fontSize, lineHeight, textAlign, padding, paddingTop, paddingRight, paddingBottom, paddingLeft, margin, marginTop, marginRight, marginBottom, marginLeft, width, maxWidth, height."
      },
      {
        "path": "steps[].design.body[].dark",
        "depth": 3,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "Colours that take the place of the ones of the block for a reader in dark mode, by property name, such as `{ \"color\": \"#f4f4f5\" }`. It takes: color, backgroundColor, borderColor."
      },
      {
        "path": "steps[].design.body[].text",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "The words of a block that holds text, up to 20000 characters. `{{NAME}}` marks a variable. A `Markdown` block takes Markdown here, a `CodeBlock` takes the code and an `Html` block takes its HTML, up to 60000 characters."
      },
      {
        "path": "steps[].design.body[].children",
        "depth": 3,
        "type": "unknown[]",
        "required": false,
        "description": "The blocks inside a `Section`, a `Row`, a `Column` or a `Container`, each shaped like a block of `body`. A `Row` takes `Column` blocks only, and a `Column` sits in a `Row` only."
      },
      {
        "path": "steps[].design.body[].href",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "Where a `Button` or a `Link` leads: a full address, or one variable as the whole value, such as `{{URL}}`."
      },
      {
        "path": "steps[].design.body[].target",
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
        "path": "steps[].design.body[].src",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "The address of the picture of an `Img`: a full address, or one variable as the whole value."
      },
      {
        "path": "steps[].design.body[].alt",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "What the picture of an `Img` shows, in words, for someone who cannot see it."
      },
      {
        "path": "steps[].design.body[].width",
        "depth": 3,
        "type": "string | number",
        "required": false,
        "description": "The width of an `Img` or a `Column`: a number of pixels, or a length such as `50%`."
      },
      {
        "path": "steps[].design.body[].height",
        "depth": 3,
        "type": "string | number",
        "required": false,
        "description": "The height of an `Img`: a number of pixels, or a length."
      },
      {
        "path": "steps[].design.body[].valign",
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
        "path": "steps[].design.body[].as",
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
        "path": "steps[].design.body[].language",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "The language of a `CodeBlock`, such as `typescript` or `bash`. One it does not know is shown as plain text."
      },
      {
        "path": "steps[].design.body[].theme",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "The colours of a `CodeBlock`: `oneDark`, `oneLight`, `dracula`, `nord`, `vscDarkPlus`, `vs`, `ghcolors` or `materialLight`. Without it, or with a name it does not know, `oneDark`."
      },
      {
        "path": "steps[].design.body[].lineNumbers",
        "depth": 3,
        "type": "boolean",
        "required": false,
        "description": "Whether a `CodeBlock` numbers its lines."
      },
      {
        "path": "steps[].design.body[].stack",
        "depth": 3,
        "type": "boolean",
        "required": false,
        "description": "`true` puts the columns of a `Row` under each other on a phone. Only a `Row` takes it."
      },
      {
        "path": "steps[].variables",
        "depth": 1,
        "type": "Record<string, string>",
        "required": false,
        "description": "For `send_email`: values for `{{name}}` slots, by name. A value can hold slots of its own. A slot that nothing fills takes the default of the template, then the fallback of the contact property of that name. A slot still empty after that fails the run with `missing_variable`."
      },
      {
        "path": "steps[].topicId",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the id of a topic to send the email on. A person who does not get the topic is skipped at this step and the run goes on, an address that is no contact follows the default of the topic, and the unsubscribe link takes the reader out of that topic only. It is not applied when the step has `to`, or in a test run.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].amount",
        "depth": 1,
        "type": "integer",
        "required": false,
        "description": "For `delay`: how long to wait. For `wait_for_event`: how long to wait for the event before the `no` path is taken, 365 days without it. For `wait_until` with a `date`: how long before or after the date to go on. It can be at most 365 days.",
        "note": "From 1 to 525,600."
      },
      {
        "path": "steps[].unit",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "The unit of `amount`: `minutes`, `hours`, `days` or `weeks`.",
        "values": [
          "minutes",
          "hours",
          "days",
          "weeks"
        ]
      },
      {
        "path": "steps[].time",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `wait_until`: the time of day to go on at, as `HH:MM` in the time zone of the automation. With a `date` that has no time, the time on that day."
      },
      {
        "path": "steps[].date",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `wait_until`: a date to wait for, in place of a time of day. An ISO 8601 date or time such as `2026-12-24` or `2026-12-24T18:00:00Z`, a Unix time, or a slot that holds one, such as `{{starts_at}}`. A date that has passed lets the run go on at once. A date more than 365 days away, or one that cannot be read, fails the run.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].before",
        "depth": 1,
        "type": "boolean",
        "required": false,
        "description": "For `wait_until` with a `date` and an `amount`: `true` to go on that long before the date, such as a day before. Without it, that long after."
      },
      {
        "path": "steps[].days",
        "depth": 1,
        "type": "string[]",
        "required": false,
        "description": "For `wait_until`: the days of the week it may go on, such as `[\"mon\", \"tue\"]`. Without it, any day.",
        "values": [
          "sun",
          "mon",
          "tue",
          "wed",
          "thu",
          "fri",
          "sat"
        ],
        "note": "Up to 7 items."
      },
      {
        "path": "steps[].event",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `wait_for_event`: the name of the event to wait for. For `send_event`: the name of the event to send, one of your own."
      },
      {
        "path": "steps[].match",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "`all` when every condition has to hold, `any` when one is enough. Without it, all.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "steps[].conditions",
        "depth": 1,
        "type": "object[]",
        "required": false,
        "description": "For `condition`: the tests. For `wait_for_event`: tests the event has to pass, where `data` reads the event that arrives.",
        "note": "Up to 10 items."
      },
      {
        "path": "steps[].conditions[].kind",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "steps[].conditions[].field",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].conditions[].operator",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "steps[].conditions[].value",
        "depth": 2,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].conditions[].step",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "steps[].conditions[].status",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "steps[].conditions[].event",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "steps[].conditions[].withinDays",
        "depth": 2,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "steps[].conditions[].audienceId",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].conditions[].not",
        "depth": 2,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "steps[].conditions[].match",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `group`: `all` when every test inside has to hold, `any` when one is enough.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "steps[].conditions[].conditions",
        "depth": 2,
        "type": "object[]",
        "required": false,
        "description": "For `group`: the tests inside it.",
        "note": "Up to 10 items."
      },
      {
        "path": "steps[].conditions[].conditions[].kind",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "steps[].conditions[].conditions[].field",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].conditions[].conditions[].operator",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "steps[].conditions[].conditions[].value",
        "depth": 3,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].conditions[].conditions[].step",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "steps[].conditions[].conditions[].status",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "steps[].conditions[].conditions[].event",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "steps[].conditions[].conditions[].withinDays",
        "depth": 3,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "steps[].conditions[].conditions[].audienceId",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].conditions[].conditions[].not",
        "depth": 3,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "steps[].branches",
        "depth": 1,
        "type": "object[]",
        "required": false,
        "description": "For `branch`: two to eight paths, tested in order. A run takes the first one whose conditions hold, and the `no` path when none does.",
        "note": "Up to 8 items."
      },
      {
        "path": "steps[].branches[].name",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What the path is called. It shows on the canvas and in the run.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].branches[].match",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "`all` when every condition has to hold, `any` when one is enough. Without it, all.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "steps[].branches[].conditions",
        "depth": 2,
        "type": "object[]",
        "required": false,
        "description": "The tests a run has to pass to take this path, as on a `condition` step.",
        "note": "Up to 10 items."
      },
      {
        "path": "steps[].branches[].conditions[].kind",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].field",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].branches[].conditions[].operator",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].value",
        "depth": 3,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].branches[].conditions[].step",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "steps[].branches[].conditions[].status",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].event",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "steps[].branches[].conditions[].withinDays",
        "depth": 3,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "steps[].branches[].conditions[].audienceId",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].branches[].conditions[].not",
        "depth": 3,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "steps[].branches[].conditions[].match",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `group`: `all` when every test inside has to hold, `any` when one is enough.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].conditions",
        "depth": 3,
        "type": "object[]",
        "required": false,
        "description": "For `group`: the tests inside it.",
        "note": "Up to 10 items."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].kind",
        "depth": 4,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].field",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].operator",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].value",
        "depth": 4,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].step",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].status",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].event",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].withinDays",
        "depth": 4,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].audienceId",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].not",
        "depth": 4,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "steps[].branches[].to",
        "depth": 2,
        "type": "string | null",
        "required": false,
        "description": "The id of the step that follows when this path is taken. `null` ends the run."
      },
      {
        "path": "steps[].percent",
        "depth": 1,
        "type": "integer",
        "required": false,
        "description": "For `split` into two: the share of people, in percent, who take the `yes` path. The rest take `no`. Leave it out with `shares`.",
        "note": "From 1 to 99."
      },
      {
        "path": "steps[].shares",
        "depth": 1,
        "type": "object[]",
        "required": false,
        "description": "For `split` into more than two: two to eight shares, each with a name, a percent and the step it leads to, adding up to 100. A run that comes back to the split takes the same share, and a new run draws again. In place of `percent`, `yes` and `no`.",
        "note": "Up to 8 items."
      },
      {
        "path": "steps[].shares[].name",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What the share is called. It shows on the canvas and in the run.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].shares[].percent",
        "depth": 2,
        "type": "integer",
        "required": true,
        "description": "The part of the people who take this share, in percent. The shares add up to 100.",
        "note": "From 1 to 99."
      },
      {
        "path": "steps[].shares[].to",
        "depth": 2,
        "type": "string | null",
        "required": false,
        "description": "The id of the step that follows for this share. `null` ends the run."
      },
      {
        "path": "steps[].back",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `loop`: the id of an earlier step to go back to. Every way from it back to the loop has to pass a wait (`delay`, `wait_for_event`, or `wait_until` with a time of day)."
      },
      {
        "path": "steps[].times",
        "depth": 1,
        "type": "integer",
        "required": false,
        "description": "For `loop`: how many times a run goes back, from 1 to 100. After that it goes on to `next`, and the count starts again the next time the run reaches the loop."
      },
      {
        "path": "steps[].prompt",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `ask_ai`: what to ask the model. `{{name}}` slots are filled from the run, as in an email. The model sees this text and nothing else. A workspace asks the model at most 500 times a day, 20 on the free plan, tests included, and after that the step waits until midnight UTC, or fails in a test.",
        "note": "Up to 4,000 characters."
      },
      {
        "path": "steps[].save",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `ask_ai`: the name the answer is saved under in the data of the run, such as `opening_line`. Later steps use it as `{{opening_line}}`, and a condition reads it as data."
      },
      {
        "path": "steps[].choices",
        "depth": 1,
        "type": "string[]",
        "required": false,
        "description": "For `ask_ai`: two to eight answers the model has to choose from, such as `[\"billing\", \"support\", \"sales\"]`. The choice is saved as written here, or as an empty value when the model picks none of them, so a `branch` after it can follow it.",
        "note": "Up to 8 items."
      },
      {
        "path": "steps[].model",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `ask_ai`: which model answers. `standard` is the model of the assistant, `fast` a smaller one that answers sooner, for short answers and choices. Without it, `standard`.",
        "values": [
          "standard",
          "fast"
        ]
      },
      {
        "path": "steps[].firstName",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `update_contact`: a new first name.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].lastName",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `update_contact`: a new last name.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].properties",
        "depth": 1,
        "type": "Record<string, string | number | boolean | null>",
        "required": false,
        "description": "For `update_contact`: properties to set, by name. `null` removes one. Text can hold `{{name}}` slots."
      },
      {
        "path": "steps[].subscription",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `update_contact`: `subscribed` or `unsubscribed`.",
        "values": [
          "subscribed",
          "unsubscribed"
        ]
      },
      {
        "path": "steps[].audienceId",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `add_to_audience` and `remove_from_audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].webhookId",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `webhook`: the id of the webhook that gets an `automation.step` event.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].data",
        "depth": 1,
        "type": "Record<string, string | number | boolean>",
        "required": false,
        "description": "For `send_event`: values that go with the event, by name. Text can hold `{{name}}` slots."
      },
      {
        "path": "problems",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "What is missing or wrong in the copy you edit. Senders, templates, webhooks, audiences and the model of `ask_ai` steps are checked only when you publish or test, so a copy with no problems listed can still be refused."
      },
      {
        "path": "problems[].code",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What kind of problem it is: `missing`, `invalid`, `unknown_step`, `unreachable`, `loop` or `empty`.",
        "values": [
          "missing",
          "invalid",
          "unknown_step",
          "unreachable",
          "loop",
          "empty"
        ]
      },
      {
        "path": "problems[].step",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The id of the step it is about, or `null` for the trigger and the settings."
      },
      {
        "path": "problems[].field",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The field it is about, such as `subject` or `trigger.event`."
      },
      {
        "path": "problems[].message",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The problem in words."
      },
      {
        "path": "problems[].blocking",
        "depth": 1,
        "type": "boolean",
        "required": true,
        "description": "`true` when it has to be fixed before the automation can be published."
      },
      {
        "path": "stepStats",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "What happened at each step, by step id."
      },
      {
        "path": "stepStats[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the step."
      },
      {
        "path": "stepStats[].entered",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs got to this step."
      },
      {
        "path": "stepStats[].here",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs are waiting at this step now."
      },
      {
        "path": "stepStats[].done",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs went past it."
      },
      {
        "path": "stepStats[].failed",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs failed on it."
      },
      {
        "path": "stepStats[].skipped",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs skipped it."
      },
      {
        "path": "stepStats[].sent",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many emails it sent."
      },
      {
        "path": "stepStats[].delivered",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many of those were delivered."
      },
      {
        "path": "stepStats[].opened",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many were opened."
      },
      {
        "path": "stepStats[].clicked",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many had a link clicked."
      },
      {
        "path": "stepStats[].bounced",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many bounced."
      },
      {
        "path": "stepStats[].complained",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many were marked as spam."
      },
      {
        "path": "stepStats[].yes",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs took its `yes` path."
      },
      {
        "path": "stepStats[].no",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs took its `no` path."
      },
      {
        "path": "backfill",
        "depth": 0,
        "type": "object | null",
        "required": true,
        "description": "How far `automations.backfill` got the last time it entered the people who already qualified, or `null` when it never did."
      },
      {
        "path": "backfill.status",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "`running` while contacts are still being looked at, `done` once all of them were.",
        "values": [
          "running",
          "done"
        ]
      },
      {
        "path": "backfill.checked",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many contacts were looked at so far."
      },
      {
        "path": "backfill.entered",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many of them entered the automation."
      },
      {
        "path": "backfill.total",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many contacts there are to look at, as last counted."
      },
      {
        "path": "backfill.startedAt",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When it started."
      },
      {
        "path": "backfill.finishedAt",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "When it ended, or `null` while it runs."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_AUTOMATIONS_UPDATE,
    "call": "update",
    "scope": "automations:write",
    "alsoNeeds": null,
    "tool": "automations_update",
    "command": "opensend automations update",
    "sdk": true,
    "signedIn": false,
    "namespace": "automations",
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
        "path": "description",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "A new sentence about what it is for.",
        "note": "Up to 500 characters."
      },
      {
        "path": "trigger",
        "depth": 0,
        "type": "object",
        "required": false,
        "description": "What starts a run, as it should be saved."
      },
      {
        "path": "trigger.kind",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What starts a run: `event` (an event you send, or a built-in one), `schedule` (a time that repeats, for everyone in an audience), `date` (a date on each contact) or `manual` (only when you enrol someone).",
        "values": [
          "event",
          "schedule",
          "date",
          "manual"
        ]
      },
      {
        "path": "trigger.event",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `event`: the name of the event, such as `order.paid`. The built-in names are `contact.created`, `contact.updated`, `contact.subscribed`, `contact.unsubscribed`, `contact.joined`, `contact.left`, `email.delivered`, `email.opened`, `email.clicked`, `email.bounced`, `email.complained` and `email.received`."
      },
      {
        "path": "trigger.audienceId",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "The audience the automation is for. Needed for `schedule` and `date`. For `event` it limits the automation to contacts of that audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "trigger.match",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "`all` when every condition has to hold, `any` when one is enough. Without it, all.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "trigger.conditions",
        "depth": 1,
        "type": "object[]",
        "required": false,
        "description": "For `event`: tests the event and the person have to pass to start a run. Only `data`, `contact`, `audience`, `subscribed` and `group` tests can be used here.",
        "note": "Up to 10 items."
      },
      {
        "path": "trigger.conditions[].kind",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "trigger.conditions[].field",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "trigger.conditions[].operator",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "trigger.conditions[].value",
        "depth": 2,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "trigger.conditions[].step",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "trigger.conditions[].status",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "trigger.conditions[].event",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "trigger.conditions[].withinDays",
        "depth": 2,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "trigger.conditions[].audienceId",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "trigger.conditions[].not",
        "depth": 2,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "trigger.conditions[].match",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `group`: `all` when every test inside has to hold, `any` when one is enough.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "trigger.conditions[].conditions",
        "depth": 2,
        "type": "object[]",
        "required": false,
        "description": "For `group`: the tests inside it.",
        "note": "Up to 10 items."
      },
      {
        "path": "trigger.conditions[].conditions[].kind",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "trigger.conditions[].conditions[].field",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "trigger.conditions[].conditions[].operator",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "trigger.conditions[].conditions[].value",
        "depth": 3,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "trigger.conditions[].conditions[].step",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "trigger.conditions[].conditions[].status",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "trigger.conditions[].conditions[].event",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "trigger.conditions[].conditions[].withinDays",
        "depth": 3,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "trigger.conditions[].conditions[].audienceId",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "trigger.conditions[].conditions[].not",
        "depth": 3,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "trigger.every",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `schedule`: how often it repeats: `day`, `week` or `month`.",
        "values": [
          "day",
          "week",
          "month"
        ]
      },
      {
        "path": "trigger.time",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `schedule` and `date`: the time of day it starts, as `HH:MM` in the time zone of the automation."
      },
      {
        "path": "trigger.days",
        "depth": 1,
        "type": "string[]",
        "required": false,
        "description": "For a weekly `schedule`: the days it runs on, such as `[\"mon\", \"thu\"]`.",
        "values": [
          "sun",
          "mon",
          "tue",
          "wed",
          "thu",
          "fri",
          "sat"
        ],
        "note": "Up to 7 items."
      },
      {
        "path": "trigger.dayOfMonth",
        "depth": 1,
        "type": "integer",
        "required": false,
        "description": "For a monthly `schedule`: the day of the month, from 1 to 28."
      },
      {
        "path": "trigger.property",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `date`: the contact property that holds the date, such as `trial_ends_at`."
      },
      {
        "path": "trigger.offsetDays",
        "depth": 1,
        "type": "integer",
        "required": false,
        "description": "For `date`: how many days after the date to start. A negative number starts before it.",
        "note": "From -365 to 365."
      },
      {
        "path": "trigger.yearly",
        "depth": 1,
        "type": "boolean",
        "required": false,
        "description": "For `date`: `true` to start every year on that day, as for a birthday."
      },
      {
        "path": "steps",
        "depth": 0,
        "type": "object[]",
        "required": false,
        "description": "Every step of the flow, as it should be saved. The first one is where a run starts.",
        "note": "Up to 200 items."
      },
      {
        "path": "steps[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "An id for the step, unique in the flow: letters, digits and underscores, starting with a letter."
      },
      {
        "path": "steps[].kind",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What the step does: `send_email`, `delay`, `wait_until`, `wait_for_event`, `condition`, `branch`, `split`, `update_contact`, `delete_contact`, `add_to_audience`, `remove_from_audience`, `webhook`, `send_event`, `ask_ai`, `loop` or `exit`.",
        "values": [
          "send_email",
          "delay",
          "wait_until",
          "wait_for_event",
          "condition",
          "branch",
          "split",
          "update_contact",
          "delete_contact",
          "add_to_audience",
          "remove_from_audience",
          "webhook",
          "send_event",
          "ask_ai",
          "loop",
          "exit"
        ]
      },
      {
        "path": "steps[].name",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "A name of your own for the step.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].next",
        "depth": 1,
        "type": "string | null",
        "required": false,
        "description": "The id of the step that follows, or `null` to end the run here. Without it the step after this one in the list follows. For `loop`: the step that follows once the run has gone back `times` times. `exit` and `delete_contact` always end the run."
      },
      {
        "path": "steps[].yes",
        "depth": 1,
        "type": "string | null",
        "required": false,
        "description": "For `condition`, `split` with `percent` and `wait_for_event`: the step that follows when the condition holds, the person lands in the first share, or the event arrives. `null` ends the run."
      },
      {
        "path": "steps[].no",
        "depth": 1,
        "type": "string | null",
        "required": false,
        "description": "For `condition`, `split` with `percent` and `wait_for_event`: the step that follows otherwise. For `branch`: the step that follows when no path holds. `null` ends the run."
      },
      {
        "path": "steps[].from",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the sender, on a verified domain, such as `Acme <hello@mail.example.com>`. With a template that has a sender it can be left out.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].to",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: another recipient than the person of the run, such as a team address.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].replyTo",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the address replies go to. Without it, the one of the template when it has one, then the default of the workspace.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].subject",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the subject line. `{{name}}` slots are filled in.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].html",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the message as HTML. `{{name}}` slots are filled in.",
        "note": "Up to 200,000 characters."
      },
      {
        "path": "steps[].text",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the message as plain text. With a template it replaces the plain text of the template.",
        "note": "Up to 200,000 characters."
      },
      {
        "path": "steps[].template",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the id or the alias of a published template, in place of `html`. A `subject` or `text` on the step replaces the one of the template. Not with `design`.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].design",
        "depth": 1,
        "type": "object",
        "required": false,
        "description": "For `send_email`: the message built from blocks, as a template takes it. The `html` and `text` of the step are made from it each time the flow is saved, so what you send in them is replaced. Not with `template`."
      },
      {
        "path": "steps[].design.preview",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The line a mail app shows beside the subject before the message is opened. `{{NAME}}` marks a variable.",
        "note": "Up to 256 characters."
      },
      {
        "path": "steps[].design.style",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS for the whole message, by property name. A background colour fills the page, a `maxWidth` centres the content, and `fontFamily`, `fontSize` and `lineHeight` are what text gets unless a block sets its own."
      },
      {
        "path": "steps[].design.dark",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "Colours for the whole message for a reader in dark mode, by property name: `backgroundColor` fills the page, and `color` and `borderColor` go to the content. It takes: color, backgroundColor, borderColor."
      },
      {
        "path": "steps[].design.fonts",
        "depth": 2,
        "type": "object[]",
        "required": false,
        "description": "Fonts the message loads from an address of your own, 4 at most. A block or the page uses one by naming its `family` in `fontFamily`, and gets its `fallback` added for the mail apps that load no web fonts."
      },
      {
        "path": "steps[].design.fonts[].family",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "The name of the font, such as `Inter`. A block or the page uses the font by naming it in `fontFamily`."
      },
      {
        "path": "steps[].design.fonts[].fallback",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "The fonts to use where this one does not load, the one you want most first, such as `Helvetica, Arial, sans-serif`. Pick fonts every device has."
      },
      {
        "path": "steps[].design.fonts[].url",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "The full `https` address of the font file: one this service serves, from an upload or one of the fonts it hosts, or one on your own domain or a CDN, which is copied here before mail links it. It cannot be a variable.",
        "note": "Up to 2,048 characters."
      },
      {
        "path": "steps[].design.fonts[].format",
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
        "path": "steps[].design.fonts[].weight",
        "depth": 3,
        "type": "number | string",
        "required": false,
        "description": "The weight this file holds: a number from 100 to 900 in hundreds, `normal` or `bold`, or for a variable font the lightest and the heaviest it draws, such as `100 900`. Without it, 400."
      },
      {
        "path": "steps[].design.fonts[].style",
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
        "path": "steps[].design.css",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "CSS of your own for the whole message, up to 20000 characters. It goes into the head after the rules the design makes, and reaches a block by its `className`. A rule that has to beat the style a block carries needs `!important`. `</style`, `@import`, `expression(`, `javascript:`, `behavior:`, `-moz-binding` are refused."
      },
      {
        "path": "steps[].design.body",
        "depth": 2,
        "type": "object[]",
        "required": true,
        "description": "The blocks of the message, from top to bottom. A design holds 500 blocks at most, counting the ones inside others, and they sit 8 deep at most."
      },
      {
        "path": "steps[].design.body[].kind",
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
        "path": "steps[].design.body[].id",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "A name for the block that no other block of the design has: lowercase letters, digits and hyphens. Leave it out and the block gets one."
      },
      {
        "path": "steps[].design.body[].style",
        "depth": 3,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS for the block, by property name, such as `{ \"fontSize\": \"16px\", \"color\": \"#111111\" }`. Only properties that work in mail are taken."
      },
      {
        "path": "steps[].design.body[].align",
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
        "path": "steps[].design.body[].className",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "Class names for the block, one or several with one space between them, such as `hero wide`, 200 characters at most. The `css` of the design reaches the block by them. A name cannot start with `r-`."
      },
      {
        "path": "steps[].design.body[].only",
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
        "path": "steps[].design.body[].phone",
        "depth": 3,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS that takes the place of the style of the block on a phone, a screen up to 600 pixels wide, by property name, such as `{ \"fontSize\": \"14px\", \"padding\": \"12px\" }`. It takes: fontSize, lineHeight, textAlign, padding, paddingTop, paddingRight, paddingBottom, paddingLeft, margin, marginTop, marginRight, marginBottom, marginLeft, width, maxWidth, height."
      },
      {
        "path": "steps[].design.body[].dark",
        "depth": 3,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "Colours that take the place of the ones of the block for a reader in dark mode, by property name, such as `{ \"color\": \"#f4f4f5\" }`. It takes: color, backgroundColor, borderColor."
      },
      {
        "path": "steps[].design.body[].text",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "The words of a block that holds text, up to 20000 characters. `{{NAME}}` marks a variable. A `Markdown` block takes Markdown here, a `CodeBlock` takes the code and an `Html` block takes its HTML, up to 60000 characters."
      },
      {
        "path": "steps[].design.body[].children",
        "depth": 3,
        "type": "unknown[]",
        "required": false,
        "description": "The blocks inside a `Section`, a `Row`, a `Column` or a `Container`, each shaped like a block of `body`. A `Row` takes `Column` blocks only, and a `Column` sits in a `Row` only.",
        "note": "Up to 500 items."
      },
      {
        "path": "steps[].design.body[].href",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "Where a `Button` or a `Link` leads: a full address, or one variable as the whole value, such as `{{URL}}`.",
        "note": "Up to 2,048 characters."
      },
      {
        "path": "steps[].design.body[].target",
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
        "path": "steps[].design.body[].src",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "The address of the picture of an `Img`: a full address, or one variable as the whole value.",
        "note": "Up to 2,048 characters."
      },
      {
        "path": "steps[].design.body[].alt",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "What the picture of an `Img` shows, in words, for someone who cannot see it.",
        "note": "Up to 512 characters."
      },
      {
        "path": "steps[].design.body[].width",
        "depth": 3,
        "type": "string | number",
        "required": false,
        "description": "The width of an `Img` or a `Column`: a number of pixels, or a length such as `50%`.",
        "note": "Up to 32 characters."
      },
      {
        "path": "steps[].design.body[].height",
        "depth": 3,
        "type": "string | number",
        "required": false,
        "description": "The height of an `Img`: a number of pixels, or a length.",
        "note": "Up to 32 characters."
      },
      {
        "path": "steps[].design.body[].valign",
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
        "path": "steps[].design.body[].as",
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
        "path": "steps[].design.body[].language",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "The language of a `CodeBlock`, such as `typescript` or `bash`. One it does not know is shown as plain text.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].design.body[].theme",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "The colours of a `CodeBlock`: `oneDark`, `oneLight`, `dracula`, `nord`, `vscDarkPlus`, `vs`, `ghcolors` or `materialLight`. Without it, or with a name it does not know, `oneDark`.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].design.body[].lineNumbers",
        "depth": 3,
        "type": "boolean",
        "required": false,
        "description": "Whether a `CodeBlock` numbers its lines."
      },
      {
        "path": "steps[].design.body[].stack",
        "depth": 3,
        "type": "boolean",
        "required": false,
        "description": "`true` puts the columns of a `Row` under each other on a phone. Only a `Row` takes it."
      },
      {
        "path": "steps[].variables",
        "depth": 1,
        "type": "Record<string, string>",
        "required": false,
        "description": "For `send_email`: values for `{{name}}` slots, by name. A value can hold slots of its own. A slot that nothing fills takes the default of the template, then the fallback of the contact property of that name. A slot still empty after that fails the run with `missing_variable`."
      },
      {
        "path": "steps[].topicId",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the id of a topic to send the email on. A person who does not get the topic is skipped at this step and the run goes on, an address that is no contact follows the default of the topic, and the unsubscribe link takes the reader out of that topic only. It is not applied when the step has `to`, or in a test run.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].amount",
        "depth": 1,
        "type": "integer",
        "required": false,
        "description": "For `delay`: how long to wait. For `wait_for_event`: how long to wait for the event before the `no` path is taken, 365 days without it. For `wait_until` with a `date`: how long before or after the date to go on. It can be at most 365 days.",
        "note": "From 1 to 525,600."
      },
      {
        "path": "steps[].unit",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "The unit of `amount`: `minutes`, `hours`, `days` or `weeks`.",
        "values": [
          "minutes",
          "hours",
          "days",
          "weeks"
        ]
      },
      {
        "path": "steps[].time",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `wait_until`: the time of day to go on at, as `HH:MM` in the time zone of the automation. With a `date` that has no time, the time on that day."
      },
      {
        "path": "steps[].date",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `wait_until`: a date to wait for, in place of a time of day. An ISO 8601 date or time such as `2026-12-24` or `2026-12-24T18:00:00Z`, a Unix time, or a slot that holds one, such as `{{starts_at}}`. A date that has passed lets the run go on at once. A date more than 365 days away, or one that cannot be read, fails the run.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].before",
        "depth": 1,
        "type": "boolean",
        "required": false,
        "description": "For `wait_until` with a `date` and an `amount`: `true` to go on that long before the date, such as a day before. Without it, that long after."
      },
      {
        "path": "steps[].days",
        "depth": 1,
        "type": "string[]",
        "required": false,
        "description": "For `wait_until`: the days of the week it may go on, such as `[\"mon\", \"tue\"]`. Without it, any day.",
        "values": [
          "sun",
          "mon",
          "tue",
          "wed",
          "thu",
          "fri",
          "sat"
        ],
        "note": "Up to 7 items."
      },
      {
        "path": "steps[].event",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `wait_for_event`: the name of the event to wait for. For `send_event`: the name of the event to send, one of your own."
      },
      {
        "path": "steps[].match",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "`all` when every condition has to hold, `any` when one is enough. Without it, all.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "steps[].conditions",
        "depth": 1,
        "type": "object[]",
        "required": false,
        "description": "For `condition`: the tests. For `wait_for_event`: tests the event has to pass, where `data` reads the event that arrives.",
        "note": "Up to 10 items."
      },
      {
        "path": "steps[].conditions[].kind",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "steps[].conditions[].field",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].conditions[].operator",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "steps[].conditions[].value",
        "depth": 2,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].conditions[].step",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "steps[].conditions[].status",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "steps[].conditions[].event",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "steps[].conditions[].withinDays",
        "depth": 2,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "steps[].conditions[].audienceId",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].conditions[].not",
        "depth": 2,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "steps[].conditions[].match",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `group`: `all` when every test inside has to hold, `any` when one is enough.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "steps[].conditions[].conditions",
        "depth": 2,
        "type": "object[]",
        "required": false,
        "description": "For `group`: the tests inside it.",
        "note": "Up to 10 items."
      },
      {
        "path": "steps[].conditions[].conditions[].kind",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "steps[].conditions[].conditions[].field",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].conditions[].conditions[].operator",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "steps[].conditions[].conditions[].value",
        "depth": 3,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].conditions[].conditions[].step",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "steps[].conditions[].conditions[].status",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "steps[].conditions[].conditions[].event",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "steps[].conditions[].conditions[].withinDays",
        "depth": 3,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "steps[].conditions[].conditions[].audienceId",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].conditions[].conditions[].not",
        "depth": 3,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "steps[].branches",
        "depth": 1,
        "type": "object[]",
        "required": false,
        "description": "For `branch`: two to eight paths, tested in order. A run takes the first one whose conditions hold, and the `no` path when none does.",
        "note": "Up to 8 items."
      },
      {
        "path": "steps[].branches[].name",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What the path is called. It shows on the canvas and in the run.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].branches[].match",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "`all` when every condition has to hold, `any` when one is enough. Without it, all.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "steps[].branches[].conditions",
        "depth": 2,
        "type": "object[]",
        "required": false,
        "description": "The tests a run has to pass to take this path, as on a `condition` step.",
        "note": "Up to 10 items."
      },
      {
        "path": "steps[].branches[].conditions[].kind",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].field",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].branches[].conditions[].operator",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].value",
        "depth": 3,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].branches[].conditions[].step",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "steps[].branches[].conditions[].status",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].event",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "steps[].branches[].conditions[].withinDays",
        "depth": 3,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "steps[].branches[].conditions[].audienceId",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].branches[].conditions[].not",
        "depth": 3,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "steps[].branches[].conditions[].match",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `group`: `all` when every test inside has to hold, `any` when one is enough.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].conditions",
        "depth": 3,
        "type": "object[]",
        "required": false,
        "description": "For `group`: the tests inside it.",
        "note": "Up to 10 items."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].kind",
        "depth": 4,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].field",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].operator",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].value",
        "depth": 4,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].step",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].status",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].event",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].withinDays",
        "depth": 4,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].audienceId",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].not",
        "depth": 4,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "steps[].branches[].to",
        "depth": 2,
        "type": "string | null",
        "required": false,
        "description": "The id of the step that follows when this path is taken. `null` ends the run."
      },
      {
        "path": "steps[].percent",
        "depth": 1,
        "type": "integer",
        "required": false,
        "description": "For `split` into two: the share of people, in percent, who take the `yes` path. The rest take `no`. Leave it out with `shares`.",
        "note": "From 1 to 99."
      },
      {
        "path": "steps[].shares",
        "depth": 1,
        "type": "object[]",
        "required": false,
        "description": "For `split` into more than two: two to eight shares, each with a name, a percent and the step it leads to, adding up to 100. A run that comes back to the split takes the same share, and a new run draws again. In place of `percent`, `yes` and `no`.",
        "note": "Up to 8 items."
      },
      {
        "path": "steps[].shares[].name",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What the share is called. It shows on the canvas and in the run.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].shares[].percent",
        "depth": 2,
        "type": "integer",
        "required": true,
        "description": "The part of the people who take this share, in percent. The shares add up to 100.",
        "note": "From 1 to 99."
      },
      {
        "path": "steps[].shares[].to",
        "depth": 2,
        "type": "string | null",
        "required": false,
        "description": "The id of the step that follows for this share. `null` ends the run."
      },
      {
        "path": "steps[].back",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `loop`: the id of an earlier step to go back to. Every way from it back to the loop has to pass a wait (`delay`, `wait_for_event`, or `wait_until` with a time of day)."
      },
      {
        "path": "steps[].times",
        "depth": 1,
        "type": "integer",
        "required": false,
        "description": "For `loop`: how many times a run goes back, from 1 to 100. After that it goes on to `next`, and the count starts again the next time the run reaches the loop."
      },
      {
        "path": "steps[].prompt",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `ask_ai`: what to ask the model. `{{name}}` slots are filled from the run, as in an email. The model sees this text and nothing else. A workspace asks the model at most 500 times a day, 20 on the free plan, tests included, and after that the step waits until midnight UTC, or fails in a test.",
        "note": "Up to 4,000 characters."
      },
      {
        "path": "steps[].save",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `ask_ai`: the name the answer is saved under in the data of the run, such as `opening_line`. Later steps use it as `{{opening_line}}`, and a condition reads it as data."
      },
      {
        "path": "steps[].choices",
        "depth": 1,
        "type": "string[]",
        "required": false,
        "description": "For `ask_ai`: two to eight answers the model has to choose from, such as `[\"billing\", \"support\", \"sales\"]`. The choice is saved as written here, or as an empty value when the model picks none of them, so a `branch` after it can follow it.",
        "note": "Up to 8 items."
      },
      {
        "path": "steps[].model",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `ask_ai`: which model answers. `standard` is the model of the assistant, `fast` a smaller one that answers sooner, for short answers and choices. Without it, `standard`.",
        "values": [
          "standard",
          "fast"
        ]
      },
      {
        "path": "steps[].firstName",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `update_contact`: a new first name.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].lastName",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `update_contact`: a new last name.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].properties",
        "depth": 1,
        "type": "Record<string, string | number | boolean | null>",
        "required": false,
        "description": "For `update_contact`: properties to set, by name. `null` removes one. Text can hold `{{name}}` slots."
      },
      {
        "path": "steps[].subscription",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `update_contact`: `subscribed` or `unsubscribed`.",
        "values": [
          "subscribed",
          "unsubscribed"
        ]
      },
      {
        "path": "steps[].audienceId",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `add_to_audience` and `remove_from_audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].webhookId",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `webhook`: the id of the webhook that gets an `automation.step` event.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].data",
        "depth": 1,
        "type": "Record<string, string | number | boolean>",
        "required": false,
        "description": "For `send_event`: values that go with the event, by name. Text can hold `{{name}}` slots."
      },
      {
        "path": "settings",
        "depth": 0,
        "type": "object",
        "required": false,
        "description": "The rules to change. What you leave out stays as it is."
      },
      {
        "path": "settings.timezone",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "The time zone its times are read in, such as `Europe/London`.",
        "note": "Up to 120 characters."
      },
      {
        "path": "settings.reentry",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "Whether a person can go through it again: `once` (never), `after_exit` (when they are not in it any more) or `always` (every time, even while they are in it).",
        "values": [
          "once",
          "after_exit",
          "always"
        ]
      },
      {
        "path": "settings.reentryAfterDays",
        "depth": 1,
        "type": "integer",
        "required": false,
        "description": "With `after_exit`: how many days have to pass after a run ends. 0 for none.",
        "note": "From 0 to 365."
      },
      {
        "path": "settings.window",
        "depth": 1,
        "type": "object | null",
        "required": false,
        "description": "The sending hours. An email that is due outside them waits until they open. `null` sends at any time."
      },
      {
        "path": "settings.window.days",
        "depth": 2,
        "type": "string[]",
        "required": true,
        "description": "The days emails may go out on, such as `[\"mon\", \"fri\"]`.",
        "values": [
          "sun",
          "mon",
          "tue",
          "wed",
          "thu",
          "fri",
          "sat"
        ],
        "note": "Up to 7 items."
      },
      {
        "path": "settings.window.from",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "When the sending hours open, as `HH:MM`."
      },
      {
        "path": "settings.window.to",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "When they close, as `HH:MM`."
      },
      {
        "path": "settings.exitOn",
        "depth": 1,
        "type": "string[]",
        "required": false,
        "description": "Events that take a person out of the automation when they arrive.",
        "note": "Up to 10 items."
      },
      {
        "path": "settings.respectUnsubscribes",
        "depth": 1,
        "type": "boolean",
        "required": false,
        "description": "`true` for marketing: triggers do not enter an unsubscribed contact (`automations.enroll` does), a run ends at its next email to the contact once the contact has unsubscribed, and emails to contacts carry the unsubscribe link. `false` for mail that always has to arrive, such as receipts."
      },
      {
        "path": "settings.frequencyCap",
        "depth": 1,
        "type": "object | null",
        "required": false,
        "description": "How many emails one person may get in a stretch of time before an email step of this automation holds back. `null` for no cap."
      },
      {
        "path": "settings.frequencyCap.emails",
        "depth": 2,
        "type": "integer",
        "required": true,
        "description": "How many emails a person may get in the stretch of time, from 1 to 50."
      },
      {
        "path": "settings.frequencyCap.within",
        "depth": 2,
        "type": "integer",
        "required": true,
        "description": "How long the stretch of time is, in `unit`s, up to 365 days.",
        "note": "From 1 to 525,600."
      },
      {
        "path": "settings.frequencyCap.unit",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The unit of `within`: `minutes`, `hours`, `days` or `weeks`.",
        "values": [
          "minutes",
          "hours",
          "days",
          "weeks"
        ]
      },
      {
        "path": "settings.frequencyCap.scope",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "Which emails count: `automation` for the ones this automation sent the person, `workspace` for the ones every automation of the workspace sent them, `all` for every email the workspace sent them, broadcasts and single emails included.",
        "values": [
          "automation",
          "workspace",
          "all"
        ]
      },
      {
        "path": "settings.frequencyCap.action",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What an email over the cap does: `skip` leaves it out and the run goes on, `wait` holds the run until the person is under the cap again.",
        "values": [
          "skip",
          "wait"
        ]
      },
      {
        "path": "settings.timezoneProperty",
        "depth": 1,
        "type": "string | null",
        "required": false,
        "description": "The contact property that holds each person's own time zone, such as `timezone` with `Europe/Paris` in it. When it is set, the sending hours, the times and dates of `wait_until` and the time of a schedule or date trigger are read in that zone, or in `timezone` for a person whose zone is missing or unknown. `null` reads every time in `timezone`."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"automation\"",
        "required": true,
        "description": "Always `automation`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the automation."
      },
      {
        "path": "name",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The name of the automation."
      },
      {
        "path": "description",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "A sentence about what it is for. Empty when none was given."
      },
      {
        "path": "status",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "`draft` until it is published, `active` while people can enter, `paused` when it is held.",
        "values": [
          "draft",
          "active",
          "paused"
        ]
      },
      {
        "path": "pausedReason",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "Why it is paused: `manual` when a person paused it, what stopped working (`sender`, `template`, `audience`, `webhook`, or `model` when no model is connected for an AI step), or `limit` when the plan has no emails left this month, which ends by itself once the month has turned, the plan is larger or an open invoice for extra emails is paid. `null` while it is not paused.",
        "values": [
          "manual",
          "sender",
          "template",
          "audience",
          "webhook",
          "limit",
          "model"
        ]
      },
      {
        "path": "pausedDetail",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "More about why it is paused. Empty when a person paused it."
      },
      {
        "path": "trigger",
        "depth": 0,
        "type": "object",
        "required": true,
        "description": "What starts a run, in the copy you edit."
      },
      {
        "path": "trigger.kind",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What starts a run: `event` (an event you send, or a built-in one), `schedule` (a time that repeats, for everyone in an audience), `date` (a date on each contact) or `manual` (only when you enrol someone).",
        "values": [
          "event",
          "schedule",
          "date",
          "manual"
        ]
      },
      {
        "path": "trigger.event",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `event`: the name of the event, such as `order.paid`. The built-in names are `contact.created`, `contact.updated`, `contact.subscribed`, `contact.unsubscribed`, `contact.joined`, `contact.left`, `email.delivered`, `email.opened`, `email.clicked`, `email.bounced`, `email.complained` and `email.received`."
      },
      {
        "path": "trigger.audienceId",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "The audience the automation is for. Needed for `schedule` and `date`. For `event` it limits the automation to contacts of that audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "trigger.match",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "`all` when every condition has to hold, `any` when one is enough. Without it, all.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "trigger.conditions",
        "depth": 1,
        "type": "object[]",
        "required": false,
        "description": "For `event`: tests the event and the person have to pass to start a run. Only `data`, `contact`, `audience`, `subscribed` and `group` tests can be used here.",
        "note": "Up to 10 items."
      },
      {
        "path": "trigger.conditions[].kind",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "trigger.conditions[].field",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "trigger.conditions[].operator",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "trigger.conditions[].value",
        "depth": 2,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "trigger.conditions[].step",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "trigger.conditions[].status",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "trigger.conditions[].event",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "trigger.conditions[].withinDays",
        "depth": 2,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "trigger.conditions[].audienceId",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "trigger.conditions[].not",
        "depth": 2,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "trigger.conditions[].match",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `group`: `all` when every test inside has to hold, `any` when one is enough.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "trigger.conditions[].conditions",
        "depth": 2,
        "type": "object[]",
        "required": false,
        "description": "For `group`: the tests inside it.",
        "note": "Up to 10 items."
      },
      {
        "path": "trigger.conditions[].conditions[].kind",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "trigger.conditions[].conditions[].field",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "trigger.conditions[].conditions[].operator",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "trigger.conditions[].conditions[].value",
        "depth": 3,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "trigger.conditions[].conditions[].step",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "trigger.conditions[].conditions[].status",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "trigger.conditions[].conditions[].event",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "trigger.conditions[].conditions[].withinDays",
        "depth": 3,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "trigger.conditions[].conditions[].audienceId",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "trigger.conditions[].conditions[].not",
        "depth": 3,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "trigger.every",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `schedule`: how often it repeats: `day`, `week` or `month`.",
        "values": [
          "day",
          "week",
          "month"
        ]
      },
      {
        "path": "trigger.time",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `schedule` and `date`: the time of day it starts, as `HH:MM` in the time zone of the automation."
      },
      {
        "path": "trigger.days",
        "depth": 1,
        "type": "string[]",
        "required": false,
        "description": "For a weekly `schedule`: the days it runs on, such as `[\"mon\", \"thu\"]`.",
        "values": [
          "sun",
          "mon",
          "tue",
          "wed",
          "thu",
          "fri",
          "sat"
        ],
        "note": "Up to 7 items."
      },
      {
        "path": "trigger.dayOfMonth",
        "depth": 1,
        "type": "integer",
        "required": false,
        "description": "For a monthly `schedule`: the day of the month, from 1 to 28."
      },
      {
        "path": "trigger.property",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `date`: the contact property that holds the date, such as `trial_ends_at`."
      },
      {
        "path": "trigger.offsetDays",
        "depth": 1,
        "type": "integer",
        "required": false,
        "description": "For `date`: how many days after the date to start. A negative number starts before it.",
        "note": "From -365 to 365."
      },
      {
        "path": "trigger.yearly",
        "depth": 1,
        "type": "boolean",
        "required": false,
        "description": "For `date`: `true` to start every year on that day, as for a birthday."
      },
      {
        "path": "settings",
        "depth": 0,
        "type": "object",
        "required": true,
        "description": "The rules of the automation, in the copy you edit."
      },
      {
        "path": "settings.timezone",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The time zone its times are read in, such as `Europe/London`.",
        "note": "Up to 120 characters."
      },
      {
        "path": "settings.reentry",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "Whether a person can go through it again: `once` (never), `after_exit` (when they are not in it any more) or `always` (every time, even while they are in it).",
        "values": [
          "once",
          "after_exit",
          "always"
        ]
      },
      {
        "path": "settings.reentryAfterDays",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "With `after_exit`: how many days have to pass after a run ends. 0 for none.",
        "note": "From 0 to 365."
      },
      {
        "path": "settings.window",
        "depth": 1,
        "type": "object | null",
        "required": true,
        "description": "The sending hours. An email that is due outside them waits until they open. `null` sends at any time."
      },
      {
        "path": "settings.window.days",
        "depth": 2,
        "type": "string[]",
        "required": true,
        "description": "The days emails may go out on, such as `[\"mon\", \"fri\"]`.",
        "values": [
          "sun",
          "mon",
          "tue",
          "wed",
          "thu",
          "fri",
          "sat"
        ],
        "note": "Up to 7 items."
      },
      {
        "path": "settings.window.from",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "When the sending hours open, as `HH:MM`."
      },
      {
        "path": "settings.window.to",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "When they close, as `HH:MM`."
      },
      {
        "path": "settings.exitOn",
        "depth": 1,
        "type": "string[]",
        "required": true,
        "description": "Events that take a person out of the automation when they arrive.",
        "note": "Up to 10 items."
      },
      {
        "path": "settings.respectUnsubscribes",
        "depth": 1,
        "type": "boolean",
        "required": true,
        "description": "`true` for marketing: triggers do not enter an unsubscribed contact (`automations.enroll` does), a run ends at its next email to the contact once the contact has unsubscribed, and emails to contacts carry the unsubscribe link. `false` for mail that always has to arrive, such as receipts."
      },
      {
        "path": "settings.frequencyCap",
        "depth": 1,
        "type": "object | null",
        "required": true,
        "description": "How many emails one person may get in a stretch of time before an email step of this automation holds back. `null` for no cap."
      },
      {
        "path": "settings.frequencyCap.emails",
        "depth": 2,
        "type": "integer",
        "required": true,
        "description": "How many emails a person may get in the stretch of time, from 1 to 50."
      },
      {
        "path": "settings.frequencyCap.within",
        "depth": 2,
        "type": "integer",
        "required": true,
        "description": "How long the stretch of time is, in `unit`s, up to 365 days.",
        "note": "From 1 to 525,600."
      },
      {
        "path": "settings.frequencyCap.unit",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The unit of `within`: `minutes`, `hours`, `days` or `weeks`.",
        "values": [
          "minutes",
          "hours",
          "days",
          "weeks"
        ]
      },
      {
        "path": "settings.frequencyCap.scope",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "Which emails count: `automation` for the ones this automation sent the person, `workspace` for the ones every automation of the workspace sent them, `all` for every email the workspace sent them, broadcasts and single emails included.",
        "values": [
          "automation",
          "workspace",
          "all"
        ]
      },
      {
        "path": "settings.frequencyCap.action",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What an email over the cap does: `skip` leaves it out and the run goes on, `wait` holds the run until the person is under the cap again.",
        "values": [
          "skip",
          "wait"
        ]
      },
      {
        "path": "settings.timezoneProperty",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The contact property that holds each person's own time zone, such as `timezone` with `Europe/Paris` in it. When it is set, the sending hours, the times and dates of `wait_until` and the time of a schedule or date trigger are read in that zone, or in `timezone` for a person whose zone is missing or unknown. `null` reads every time in `timezone`."
      },
      {
        "path": "stepCount",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "How many steps the copy you edit has."
      },
      {
        "path": "version",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "The number of the published version. 0 when it was never published."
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
        "description": "`true` when the copy you edit differs from the published one."
      },
      {
        "path": "stats",
        "depth": 0,
        "type": "object",
        "required": true,
        "description": "What its runs have done so far."
      },
      {
        "path": "stats.entered",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs have started."
      },
      {
        "path": "stats.active",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs are going on now."
      },
      {
        "path": "stats.completed",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs reached the end of their path."
      },
      {
        "path": "stats.exited",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs left early."
      },
      {
        "path": "stats.failed",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs ended on a step that failed."
      },
      {
        "path": "stats.canceled",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs were cancelled."
      },
      {
        "path": "stats.sent",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many emails its runs sent."
      },
      {
        "path": "stats.lastRunAt",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "When a run last started, or `null`."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the automation was made."
      },
      {
        "path": "updatedAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When it was last changed."
      },
      {
        "path": "steps",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "The steps of the copy you edit. The first one is where a run starts."
      },
      {
        "path": "steps[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "An id for the step, unique in the flow: letters, digits and underscores, starting with a letter."
      },
      {
        "path": "steps[].kind",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What the step does: `send_email`, `delay`, `wait_until`, `wait_for_event`, `condition`, `branch`, `split`, `update_contact`, `delete_contact`, `add_to_audience`, `remove_from_audience`, `webhook`, `send_event`, `ask_ai`, `loop` or `exit`.",
        "values": [
          "send_email",
          "delay",
          "wait_until",
          "wait_for_event",
          "condition",
          "branch",
          "split",
          "update_contact",
          "delete_contact",
          "add_to_audience",
          "remove_from_audience",
          "webhook",
          "send_event",
          "ask_ai",
          "loop",
          "exit"
        ]
      },
      {
        "path": "steps[].name",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "A name of your own for the step.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].next",
        "depth": 1,
        "type": "string | null",
        "required": false,
        "description": "The id of the step that follows, or `null` to end the run here. Without it the step after this one in the list follows. For `loop`: the step that follows once the run has gone back `times` times. `exit` and `delete_contact` always end the run."
      },
      {
        "path": "steps[].yes",
        "depth": 1,
        "type": "string | null",
        "required": false,
        "description": "For `condition`, `split` with `percent` and `wait_for_event`: the step that follows when the condition holds, the person lands in the first share, or the event arrives. `null` ends the run."
      },
      {
        "path": "steps[].no",
        "depth": 1,
        "type": "string | null",
        "required": false,
        "description": "For `condition`, `split` with `percent` and `wait_for_event`: the step that follows otherwise. For `branch`: the step that follows when no path holds. `null` ends the run."
      },
      {
        "path": "steps[].from",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the sender, on a verified domain, such as `Acme <hello@mail.example.com>`. With a template that has a sender it can be left out.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].to",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: another recipient than the person of the run, such as a team address.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].replyTo",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the address replies go to. Without it, the one of the template when it has one, then the default of the workspace.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].subject",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the subject line. `{{name}}` slots are filled in.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].html",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the message as HTML. `{{name}}` slots are filled in.",
        "note": "Up to 200,000 characters."
      },
      {
        "path": "steps[].text",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the message as plain text. With a template it replaces the plain text of the template.",
        "note": "Up to 200,000 characters."
      },
      {
        "path": "steps[].template",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the id or the alias of a published template, in place of `html`. A `subject` or `text` on the step replaces the one of the template. Not with `design`.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].design",
        "depth": 1,
        "type": "object",
        "required": false,
        "description": "For `send_email`: the message built from blocks, when the step has one."
      },
      {
        "path": "steps[].design.preview",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The line a mail app shows beside the subject before the message is opened. `{{NAME}}` marks a variable."
      },
      {
        "path": "steps[].design.style",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS for the whole message, by property name. A background colour fills the page, a `maxWidth` centres the content, and `fontFamily`, `fontSize` and `lineHeight` are what text gets unless a block sets its own."
      },
      {
        "path": "steps[].design.dark",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "Colours for the whole message for a reader in dark mode, by property name: `backgroundColor` fills the page, and `color` and `borderColor` go to the content. It takes: color, backgroundColor, borderColor."
      },
      {
        "path": "steps[].design.fonts",
        "depth": 2,
        "type": "object[]",
        "required": false,
        "description": "Fonts the message loads from an address of your own, 4 at most. A block or the page uses one by naming its `family` in `fontFamily`, and gets its `fallback` added for the mail apps that load no web fonts."
      },
      {
        "path": "steps[].design.fonts[].family",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "The name of the font, such as `Inter`. A block or the page uses the font by naming it in `fontFamily`."
      },
      {
        "path": "steps[].design.fonts[].fallback",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "The fonts to use where this one does not load, the one you want most first, such as `Helvetica, Arial, sans-serif`. Pick fonts every device has."
      },
      {
        "path": "steps[].design.fonts[].url",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "The full `https` address of the font file: one this service serves, from an upload or one of the fonts it hosts, or one on your own domain or a CDN, which is copied here before mail links it. It cannot be a variable."
      },
      {
        "path": "steps[].design.fonts[].format",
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
        "path": "steps[].design.fonts[].weight",
        "depth": 3,
        "type": "number | string",
        "required": false,
        "description": "The weight this file holds: a number from 100 to 900 in hundreds, `normal` or `bold`, or for a variable font the lightest and the heaviest it draws, such as `100 900`. Without it, 400."
      },
      {
        "path": "steps[].design.fonts[].style",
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
        "path": "steps[].design.css",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "CSS of your own for the whole message, up to 20000 characters. It goes into the head after the rules the design makes, and reaches a block by its `className`. A rule that has to beat the style a block carries needs `!important`. `</style`, `@import`, `expression(`, `javascript:`, `behavior:`, `-moz-binding` are refused."
      },
      {
        "path": "steps[].design.body",
        "depth": 2,
        "type": "object[]",
        "required": true,
        "description": "The blocks of the message, from top to bottom. A design holds 500 blocks at most, counting the ones inside others, and they sit 8 deep at most."
      },
      {
        "path": "steps[].design.body[].kind",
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
        "path": "steps[].design.body[].id",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "The id of the block. No other block of the design has it."
      },
      {
        "path": "steps[].design.body[].style",
        "depth": 3,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS for the block, by property name, such as `{ \"fontSize\": \"16px\", \"color\": \"#111111\" }`. Only properties that work in mail are taken."
      },
      {
        "path": "steps[].design.body[].align",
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
        "path": "steps[].design.body[].className",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "Class names for the block, one or several with one space between them, such as `hero wide`, 200 characters at most. The `css` of the design reaches the block by them. A name cannot start with `r-`."
      },
      {
        "path": "steps[].design.body[].only",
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
        "path": "steps[].design.body[].phone",
        "depth": 3,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS that takes the place of the style of the block on a phone, a screen up to 600 pixels wide, by property name, such as `{ \"fontSize\": \"14px\", \"padding\": \"12px\" }`. It takes: fontSize, lineHeight, textAlign, padding, paddingTop, paddingRight, paddingBottom, paddingLeft, margin, marginTop, marginRight, marginBottom, marginLeft, width, maxWidth, height."
      },
      {
        "path": "steps[].design.body[].dark",
        "depth": 3,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "Colours that take the place of the ones of the block for a reader in dark mode, by property name, such as `{ \"color\": \"#f4f4f5\" }`. It takes: color, backgroundColor, borderColor."
      },
      {
        "path": "steps[].design.body[].text",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "The words of a block that holds text, up to 20000 characters. `{{NAME}}` marks a variable. A `Markdown` block takes Markdown here, a `CodeBlock` takes the code and an `Html` block takes its HTML, up to 60000 characters."
      },
      {
        "path": "steps[].design.body[].children",
        "depth": 3,
        "type": "unknown[]",
        "required": false,
        "description": "The blocks inside a `Section`, a `Row`, a `Column` or a `Container`, each shaped like a block of `body`. A `Row` takes `Column` blocks only, and a `Column` sits in a `Row` only."
      },
      {
        "path": "steps[].design.body[].href",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "Where a `Button` or a `Link` leads: a full address, or one variable as the whole value, such as `{{URL}}`."
      },
      {
        "path": "steps[].design.body[].target",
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
        "path": "steps[].design.body[].src",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "The address of the picture of an `Img`: a full address, or one variable as the whole value."
      },
      {
        "path": "steps[].design.body[].alt",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "What the picture of an `Img` shows, in words, for someone who cannot see it."
      },
      {
        "path": "steps[].design.body[].width",
        "depth": 3,
        "type": "string | number",
        "required": false,
        "description": "The width of an `Img` or a `Column`: a number of pixels, or a length such as `50%`."
      },
      {
        "path": "steps[].design.body[].height",
        "depth": 3,
        "type": "string | number",
        "required": false,
        "description": "The height of an `Img`: a number of pixels, or a length."
      },
      {
        "path": "steps[].design.body[].valign",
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
        "path": "steps[].design.body[].as",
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
        "path": "steps[].design.body[].language",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "The language of a `CodeBlock`, such as `typescript` or `bash`. One it does not know is shown as plain text."
      },
      {
        "path": "steps[].design.body[].theme",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "The colours of a `CodeBlock`: `oneDark`, `oneLight`, `dracula`, `nord`, `vscDarkPlus`, `vs`, `ghcolors` or `materialLight`. Without it, or with a name it does not know, `oneDark`."
      },
      {
        "path": "steps[].design.body[].lineNumbers",
        "depth": 3,
        "type": "boolean",
        "required": false,
        "description": "Whether a `CodeBlock` numbers its lines."
      },
      {
        "path": "steps[].design.body[].stack",
        "depth": 3,
        "type": "boolean",
        "required": false,
        "description": "`true` puts the columns of a `Row` under each other on a phone. Only a `Row` takes it."
      },
      {
        "path": "steps[].variables",
        "depth": 1,
        "type": "Record<string, string>",
        "required": false,
        "description": "For `send_email`: values for `{{name}}` slots, by name. A value can hold slots of its own. A slot that nothing fills takes the default of the template, then the fallback of the contact property of that name. A slot still empty after that fails the run with `missing_variable`."
      },
      {
        "path": "steps[].topicId",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the id of a topic to send the email on. A person who does not get the topic is skipped at this step and the run goes on, an address that is no contact follows the default of the topic, and the unsubscribe link takes the reader out of that topic only. It is not applied when the step has `to`, or in a test run.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].amount",
        "depth": 1,
        "type": "integer",
        "required": false,
        "description": "For `delay`: how long to wait. For `wait_for_event`: how long to wait for the event before the `no` path is taken, 365 days without it. For `wait_until` with a `date`: how long before or after the date to go on. It can be at most 365 days.",
        "note": "From 1 to 525,600."
      },
      {
        "path": "steps[].unit",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "The unit of `amount`: `minutes`, `hours`, `days` or `weeks`.",
        "values": [
          "minutes",
          "hours",
          "days",
          "weeks"
        ]
      },
      {
        "path": "steps[].time",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `wait_until`: the time of day to go on at, as `HH:MM` in the time zone of the automation. With a `date` that has no time, the time on that day."
      },
      {
        "path": "steps[].date",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `wait_until`: a date to wait for, in place of a time of day. An ISO 8601 date or time such as `2026-12-24` or `2026-12-24T18:00:00Z`, a Unix time, or a slot that holds one, such as `{{starts_at}}`. A date that has passed lets the run go on at once. A date more than 365 days away, or one that cannot be read, fails the run.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].before",
        "depth": 1,
        "type": "boolean",
        "required": false,
        "description": "For `wait_until` with a `date` and an `amount`: `true` to go on that long before the date, such as a day before. Without it, that long after."
      },
      {
        "path": "steps[].days",
        "depth": 1,
        "type": "string[]",
        "required": false,
        "description": "For `wait_until`: the days of the week it may go on, such as `[\"mon\", \"tue\"]`. Without it, any day.",
        "values": [
          "sun",
          "mon",
          "tue",
          "wed",
          "thu",
          "fri",
          "sat"
        ],
        "note": "Up to 7 items."
      },
      {
        "path": "steps[].event",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `wait_for_event`: the name of the event to wait for. For `send_event`: the name of the event to send, one of your own."
      },
      {
        "path": "steps[].match",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "`all` when every condition has to hold, `any` when one is enough. Without it, all.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "steps[].conditions",
        "depth": 1,
        "type": "object[]",
        "required": false,
        "description": "For `condition`: the tests. For `wait_for_event`: tests the event has to pass, where `data` reads the event that arrives.",
        "note": "Up to 10 items."
      },
      {
        "path": "steps[].conditions[].kind",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "steps[].conditions[].field",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].conditions[].operator",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "steps[].conditions[].value",
        "depth": 2,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].conditions[].step",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "steps[].conditions[].status",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "steps[].conditions[].event",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "steps[].conditions[].withinDays",
        "depth": 2,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "steps[].conditions[].audienceId",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].conditions[].not",
        "depth": 2,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "steps[].conditions[].match",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `group`: `all` when every test inside has to hold, `any` when one is enough.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "steps[].conditions[].conditions",
        "depth": 2,
        "type": "object[]",
        "required": false,
        "description": "For `group`: the tests inside it.",
        "note": "Up to 10 items."
      },
      {
        "path": "steps[].conditions[].conditions[].kind",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "steps[].conditions[].conditions[].field",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].conditions[].conditions[].operator",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "steps[].conditions[].conditions[].value",
        "depth": 3,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].conditions[].conditions[].step",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "steps[].conditions[].conditions[].status",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "steps[].conditions[].conditions[].event",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "steps[].conditions[].conditions[].withinDays",
        "depth": 3,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "steps[].conditions[].conditions[].audienceId",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].conditions[].conditions[].not",
        "depth": 3,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "steps[].branches",
        "depth": 1,
        "type": "object[]",
        "required": false,
        "description": "For `branch`: two to eight paths, tested in order. A run takes the first one whose conditions hold, and the `no` path when none does.",
        "note": "Up to 8 items."
      },
      {
        "path": "steps[].branches[].name",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What the path is called. It shows on the canvas and in the run.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].branches[].match",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "`all` when every condition has to hold, `any` when one is enough. Without it, all.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "steps[].branches[].conditions",
        "depth": 2,
        "type": "object[]",
        "required": false,
        "description": "The tests a run has to pass to take this path, as on a `condition` step.",
        "note": "Up to 10 items."
      },
      {
        "path": "steps[].branches[].conditions[].kind",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].field",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].branches[].conditions[].operator",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].value",
        "depth": 3,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].branches[].conditions[].step",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "steps[].branches[].conditions[].status",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].event",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "steps[].branches[].conditions[].withinDays",
        "depth": 3,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "steps[].branches[].conditions[].audienceId",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].branches[].conditions[].not",
        "depth": 3,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "steps[].branches[].conditions[].match",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `group`: `all` when every test inside has to hold, `any` when one is enough.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].conditions",
        "depth": 3,
        "type": "object[]",
        "required": false,
        "description": "For `group`: the tests inside it.",
        "note": "Up to 10 items."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].kind",
        "depth": 4,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].field",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].operator",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].value",
        "depth": 4,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].step",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].status",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].event",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].withinDays",
        "depth": 4,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].audienceId",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].not",
        "depth": 4,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "steps[].branches[].to",
        "depth": 2,
        "type": "string | null",
        "required": false,
        "description": "The id of the step that follows when this path is taken. `null` ends the run."
      },
      {
        "path": "steps[].percent",
        "depth": 1,
        "type": "integer",
        "required": false,
        "description": "For `split` into two: the share of people, in percent, who take the `yes` path. The rest take `no`. Leave it out with `shares`.",
        "note": "From 1 to 99."
      },
      {
        "path": "steps[].shares",
        "depth": 1,
        "type": "object[]",
        "required": false,
        "description": "For `split` into more than two: two to eight shares, each with a name, a percent and the step it leads to, adding up to 100. A run that comes back to the split takes the same share, and a new run draws again. In place of `percent`, `yes` and `no`.",
        "note": "Up to 8 items."
      },
      {
        "path": "steps[].shares[].name",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What the share is called. It shows on the canvas and in the run.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].shares[].percent",
        "depth": 2,
        "type": "integer",
        "required": true,
        "description": "The part of the people who take this share, in percent. The shares add up to 100.",
        "note": "From 1 to 99."
      },
      {
        "path": "steps[].shares[].to",
        "depth": 2,
        "type": "string | null",
        "required": false,
        "description": "The id of the step that follows for this share. `null` ends the run."
      },
      {
        "path": "steps[].back",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `loop`: the id of an earlier step to go back to. Every way from it back to the loop has to pass a wait (`delay`, `wait_for_event`, or `wait_until` with a time of day)."
      },
      {
        "path": "steps[].times",
        "depth": 1,
        "type": "integer",
        "required": false,
        "description": "For `loop`: how many times a run goes back, from 1 to 100. After that it goes on to `next`, and the count starts again the next time the run reaches the loop."
      },
      {
        "path": "steps[].prompt",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `ask_ai`: what to ask the model. `{{name}}` slots are filled from the run, as in an email. The model sees this text and nothing else. A workspace asks the model at most 500 times a day, 20 on the free plan, tests included, and after that the step waits until midnight UTC, or fails in a test.",
        "note": "Up to 4,000 characters."
      },
      {
        "path": "steps[].save",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `ask_ai`: the name the answer is saved under in the data of the run, such as `opening_line`. Later steps use it as `{{opening_line}}`, and a condition reads it as data."
      },
      {
        "path": "steps[].choices",
        "depth": 1,
        "type": "string[]",
        "required": false,
        "description": "For `ask_ai`: two to eight answers the model has to choose from, such as `[\"billing\", \"support\", \"sales\"]`. The choice is saved as written here, or as an empty value when the model picks none of them, so a `branch` after it can follow it.",
        "note": "Up to 8 items."
      },
      {
        "path": "steps[].model",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `ask_ai`: which model answers. `standard` is the model of the assistant, `fast` a smaller one that answers sooner, for short answers and choices. Without it, `standard`.",
        "values": [
          "standard",
          "fast"
        ]
      },
      {
        "path": "steps[].firstName",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `update_contact`: a new first name.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].lastName",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `update_contact`: a new last name.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].properties",
        "depth": 1,
        "type": "Record<string, string | number | boolean | null>",
        "required": false,
        "description": "For `update_contact`: properties to set, by name. `null` removes one. Text can hold `{{name}}` slots."
      },
      {
        "path": "steps[].subscription",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `update_contact`: `subscribed` or `unsubscribed`.",
        "values": [
          "subscribed",
          "unsubscribed"
        ]
      },
      {
        "path": "steps[].audienceId",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `add_to_audience` and `remove_from_audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].webhookId",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `webhook`: the id of the webhook that gets an `automation.step` event.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].data",
        "depth": 1,
        "type": "Record<string, string | number | boolean>",
        "required": false,
        "description": "For `send_event`: values that go with the event, by name. Text can hold `{{name}}` slots."
      },
      {
        "path": "problems",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "What is missing or wrong in the copy you edit. Senders, templates, webhooks, audiences and the model of `ask_ai` steps are checked only when you publish or test, so a copy with no problems listed can still be refused."
      },
      {
        "path": "problems[].code",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What kind of problem it is: `missing`, `invalid`, `unknown_step`, `unreachable`, `loop` or `empty`.",
        "values": [
          "missing",
          "invalid",
          "unknown_step",
          "unreachable",
          "loop",
          "empty"
        ]
      },
      {
        "path": "problems[].step",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The id of the step it is about, or `null` for the trigger and the settings."
      },
      {
        "path": "problems[].field",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The field it is about, such as `subject` or `trigger.event`."
      },
      {
        "path": "problems[].message",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The problem in words."
      },
      {
        "path": "problems[].blocking",
        "depth": 1,
        "type": "boolean",
        "required": true,
        "description": "`true` when it has to be fixed before the automation can be published."
      },
      {
        "path": "stepStats",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "What happened at each step, by step id."
      },
      {
        "path": "stepStats[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the step."
      },
      {
        "path": "stepStats[].entered",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs got to this step."
      },
      {
        "path": "stepStats[].here",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs are waiting at this step now."
      },
      {
        "path": "stepStats[].done",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs went past it."
      },
      {
        "path": "stepStats[].failed",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs failed on it."
      },
      {
        "path": "stepStats[].skipped",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs skipped it."
      },
      {
        "path": "stepStats[].sent",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many emails it sent."
      },
      {
        "path": "stepStats[].delivered",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many of those were delivered."
      },
      {
        "path": "stepStats[].opened",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many were opened."
      },
      {
        "path": "stepStats[].clicked",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many had a link clicked."
      },
      {
        "path": "stepStats[].bounced",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many bounced."
      },
      {
        "path": "stepStats[].complained",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many were marked as spam."
      },
      {
        "path": "stepStats[].yes",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs took its `yes` path."
      },
      {
        "path": "stepStats[].no",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs took its `no` path."
      },
      {
        "path": "backfill",
        "depth": 0,
        "type": "object | null",
        "required": true,
        "description": "How far `automations.backfill` got the last time it entered the people who already qualified, or `null` when it never did."
      },
      {
        "path": "backfill.status",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "`running` while contacts are still being looked at, `done` once all of them were.",
        "values": [
          "running",
          "done"
        ]
      },
      {
        "path": "backfill.checked",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many contacts were looked at so far."
      },
      {
        "path": "backfill.entered",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many of them entered the automation."
      },
      {
        "path": "backfill.total",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many contacts there are to look at, as last counted."
      },
      {
        "path": "backfill.startedAt",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When it started."
      },
      {
        "path": "backfill.finishedAt",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "When it ended, or `null` while it runs."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_AUTOMATIONS_PUBLISH,
    "call": "publish",
    "scope": "automations:write",
    "alsoNeeds": null,
    "tool": "automations_publish",
    "command": "opensend automations publish",
    "sdk": true,
    "signedIn": false,
    "namespace": "automations",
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
        "type": "\"automation\"",
        "required": true,
        "description": "Always `automation`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the automation."
      },
      {
        "path": "name",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The name of the automation."
      },
      {
        "path": "description",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "A sentence about what it is for. Empty when none was given."
      },
      {
        "path": "status",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "`draft` until it is published, `active` while people can enter, `paused` when it is held.",
        "values": [
          "draft",
          "active",
          "paused"
        ]
      },
      {
        "path": "pausedReason",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "Why it is paused: `manual` when a person paused it, what stopped working (`sender`, `template`, `audience`, `webhook`, or `model` when no model is connected for an AI step), or `limit` when the plan has no emails left this month, which ends by itself once the month has turned, the plan is larger or an open invoice for extra emails is paid. `null` while it is not paused.",
        "values": [
          "manual",
          "sender",
          "template",
          "audience",
          "webhook",
          "limit",
          "model"
        ]
      },
      {
        "path": "pausedDetail",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "More about why it is paused. Empty when a person paused it."
      },
      {
        "path": "trigger",
        "depth": 0,
        "type": "object",
        "required": true,
        "description": "What starts a run, in the copy you edit."
      },
      {
        "path": "trigger.kind",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What starts a run: `event` (an event you send, or a built-in one), `schedule` (a time that repeats, for everyone in an audience), `date` (a date on each contact) or `manual` (only when you enrol someone).",
        "values": [
          "event",
          "schedule",
          "date",
          "manual"
        ]
      },
      {
        "path": "trigger.event",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `event`: the name of the event, such as `order.paid`. The built-in names are `contact.created`, `contact.updated`, `contact.subscribed`, `contact.unsubscribed`, `contact.joined`, `contact.left`, `email.delivered`, `email.opened`, `email.clicked`, `email.bounced`, `email.complained` and `email.received`."
      },
      {
        "path": "trigger.audienceId",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "The audience the automation is for. Needed for `schedule` and `date`. For `event` it limits the automation to contacts of that audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "trigger.match",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "`all` when every condition has to hold, `any` when one is enough. Without it, all.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "trigger.conditions",
        "depth": 1,
        "type": "object[]",
        "required": false,
        "description": "For `event`: tests the event and the person have to pass to start a run. Only `data`, `contact`, `audience`, `subscribed` and `group` tests can be used here.",
        "note": "Up to 10 items."
      },
      {
        "path": "trigger.conditions[].kind",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "trigger.conditions[].field",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "trigger.conditions[].operator",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "trigger.conditions[].value",
        "depth": 2,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "trigger.conditions[].step",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "trigger.conditions[].status",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "trigger.conditions[].event",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "trigger.conditions[].withinDays",
        "depth": 2,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "trigger.conditions[].audienceId",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "trigger.conditions[].not",
        "depth": 2,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "trigger.conditions[].match",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `group`: `all` when every test inside has to hold, `any` when one is enough.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "trigger.conditions[].conditions",
        "depth": 2,
        "type": "object[]",
        "required": false,
        "description": "For `group`: the tests inside it.",
        "note": "Up to 10 items."
      },
      {
        "path": "trigger.conditions[].conditions[].kind",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "trigger.conditions[].conditions[].field",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "trigger.conditions[].conditions[].operator",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "trigger.conditions[].conditions[].value",
        "depth": 3,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "trigger.conditions[].conditions[].step",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "trigger.conditions[].conditions[].status",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "trigger.conditions[].conditions[].event",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "trigger.conditions[].conditions[].withinDays",
        "depth": 3,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "trigger.conditions[].conditions[].audienceId",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "trigger.conditions[].conditions[].not",
        "depth": 3,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "trigger.every",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `schedule`: how often it repeats: `day`, `week` or `month`.",
        "values": [
          "day",
          "week",
          "month"
        ]
      },
      {
        "path": "trigger.time",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `schedule` and `date`: the time of day it starts, as `HH:MM` in the time zone of the automation."
      },
      {
        "path": "trigger.days",
        "depth": 1,
        "type": "string[]",
        "required": false,
        "description": "For a weekly `schedule`: the days it runs on, such as `[\"mon\", \"thu\"]`.",
        "values": [
          "sun",
          "mon",
          "tue",
          "wed",
          "thu",
          "fri",
          "sat"
        ],
        "note": "Up to 7 items."
      },
      {
        "path": "trigger.dayOfMonth",
        "depth": 1,
        "type": "integer",
        "required": false,
        "description": "For a monthly `schedule`: the day of the month, from 1 to 28."
      },
      {
        "path": "trigger.property",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `date`: the contact property that holds the date, such as `trial_ends_at`."
      },
      {
        "path": "trigger.offsetDays",
        "depth": 1,
        "type": "integer",
        "required": false,
        "description": "For `date`: how many days after the date to start. A negative number starts before it.",
        "note": "From -365 to 365."
      },
      {
        "path": "trigger.yearly",
        "depth": 1,
        "type": "boolean",
        "required": false,
        "description": "For `date`: `true` to start every year on that day, as for a birthday."
      },
      {
        "path": "settings",
        "depth": 0,
        "type": "object",
        "required": true,
        "description": "The rules of the automation, in the copy you edit."
      },
      {
        "path": "settings.timezone",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The time zone its times are read in, such as `Europe/London`.",
        "note": "Up to 120 characters."
      },
      {
        "path": "settings.reentry",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "Whether a person can go through it again: `once` (never), `after_exit` (when they are not in it any more) or `always` (every time, even while they are in it).",
        "values": [
          "once",
          "after_exit",
          "always"
        ]
      },
      {
        "path": "settings.reentryAfterDays",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "With `after_exit`: how many days have to pass after a run ends. 0 for none.",
        "note": "From 0 to 365."
      },
      {
        "path": "settings.window",
        "depth": 1,
        "type": "object | null",
        "required": true,
        "description": "The sending hours. An email that is due outside them waits until they open. `null` sends at any time."
      },
      {
        "path": "settings.window.days",
        "depth": 2,
        "type": "string[]",
        "required": true,
        "description": "The days emails may go out on, such as `[\"mon\", \"fri\"]`.",
        "values": [
          "sun",
          "mon",
          "tue",
          "wed",
          "thu",
          "fri",
          "sat"
        ],
        "note": "Up to 7 items."
      },
      {
        "path": "settings.window.from",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "When the sending hours open, as `HH:MM`."
      },
      {
        "path": "settings.window.to",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "When they close, as `HH:MM`."
      },
      {
        "path": "settings.exitOn",
        "depth": 1,
        "type": "string[]",
        "required": true,
        "description": "Events that take a person out of the automation when they arrive.",
        "note": "Up to 10 items."
      },
      {
        "path": "settings.respectUnsubscribes",
        "depth": 1,
        "type": "boolean",
        "required": true,
        "description": "`true` for marketing: triggers do not enter an unsubscribed contact (`automations.enroll` does), a run ends at its next email to the contact once the contact has unsubscribed, and emails to contacts carry the unsubscribe link. `false` for mail that always has to arrive, such as receipts."
      },
      {
        "path": "settings.frequencyCap",
        "depth": 1,
        "type": "object | null",
        "required": true,
        "description": "How many emails one person may get in a stretch of time before an email step of this automation holds back. `null` for no cap."
      },
      {
        "path": "settings.frequencyCap.emails",
        "depth": 2,
        "type": "integer",
        "required": true,
        "description": "How many emails a person may get in the stretch of time, from 1 to 50."
      },
      {
        "path": "settings.frequencyCap.within",
        "depth": 2,
        "type": "integer",
        "required": true,
        "description": "How long the stretch of time is, in `unit`s, up to 365 days.",
        "note": "From 1 to 525,600."
      },
      {
        "path": "settings.frequencyCap.unit",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The unit of `within`: `minutes`, `hours`, `days` or `weeks`.",
        "values": [
          "minutes",
          "hours",
          "days",
          "weeks"
        ]
      },
      {
        "path": "settings.frequencyCap.scope",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "Which emails count: `automation` for the ones this automation sent the person, `workspace` for the ones every automation of the workspace sent them, `all` for every email the workspace sent them, broadcasts and single emails included.",
        "values": [
          "automation",
          "workspace",
          "all"
        ]
      },
      {
        "path": "settings.frequencyCap.action",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What an email over the cap does: `skip` leaves it out and the run goes on, `wait` holds the run until the person is under the cap again.",
        "values": [
          "skip",
          "wait"
        ]
      },
      {
        "path": "settings.timezoneProperty",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The contact property that holds each person's own time zone, such as `timezone` with `Europe/Paris` in it. When it is set, the sending hours, the times and dates of `wait_until` and the time of a schedule or date trigger are read in that zone, or in `timezone` for a person whose zone is missing or unknown. `null` reads every time in `timezone`."
      },
      {
        "path": "stepCount",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "How many steps the copy you edit has."
      },
      {
        "path": "version",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "The number of the published version. 0 when it was never published."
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
        "description": "`true` when the copy you edit differs from the published one."
      },
      {
        "path": "stats",
        "depth": 0,
        "type": "object",
        "required": true,
        "description": "What its runs have done so far."
      },
      {
        "path": "stats.entered",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs have started."
      },
      {
        "path": "stats.active",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs are going on now."
      },
      {
        "path": "stats.completed",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs reached the end of their path."
      },
      {
        "path": "stats.exited",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs left early."
      },
      {
        "path": "stats.failed",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs ended on a step that failed."
      },
      {
        "path": "stats.canceled",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs were cancelled."
      },
      {
        "path": "stats.sent",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many emails its runs sent."
      },
      {
        "path": "stats.lastRunAt",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "When a run last started, or `null`."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the automation was made."
      },
      {
        "path": "updatedAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When it was last changed."
      },
      {
        "path": "steps",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "The steps of the copy you edit. The first one is where a run starts."
      },
      {
        "path": "steps[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "An id for the step, unique in the flow: letters, digits and underscores, starting with a letter."
      },
      {
        "path": "steps[].kind",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What the step does: `send_email`, `delay`, `wait_until`, `wait_for_event`, `condition`, `branch`, `split`, `update_contact`, `delete_contact`, `add_to_audience`, `remove_from_audience`, `webhook`, `send_event`, `ask_ai`, `loop` or `exit`.",
        "values": [
          "send_email",
          "delay",
          "wait_until",
          "wait_for_event",
          "condition",
          "branch",
          "split",
          "update_contact",
          "delete_contact",
          "add_to_audience",
          "remove_from_audience",
          "webhook",
          "send_event",
          "ask_ai",
          "loop",
          "exit"
        ]
      },
      {
        "path": "steps[].name",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "A name of your own for the step.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].next",
        "depth": 1,
        "type": "string | null",
        "required": false,
        "description": "The id of the step that follows, or `null` to end the run here. Without it the step after this one in the list follows. For `loop`: the step that follows once the run has gone back `times` times. `exit` and `delete_contact` always end the run."
      },
      {
        "path": "steps[].yes",
        "depth": 1,
        "type": "string | null",
        "required": false,
        "description": "For `condition`, `split` with `percent` and `wait_for_event`: the step that follows when the condition holds, the person lands in the first share, or the event arrives. `null` ends the run."
      },
      {
        "path": "steps[].no",
        "depth": 1,
        "type": "string | null",
        "required": false,
        "description": "For `condition`, `split` with `percent` and `wait_for_event`: the step that follows otherwise. For `branch`: the step that follows when no path holds. `null` ends the run."
      },
      {
        "path": "steps[].from",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the sender, on a verified domain, such as `Acme <hello@mail.example.com>`. With a template that has a sender it can be left out.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].to",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: another recipient than the person of the run, such as a team address.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].replyTo",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the address replies go to. Without it, the one of the template when it has one, then the default of the workspace.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].subject",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the subject line. `{{name}}` slots are filled in.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].html",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the message as HTML. `{{name}}` slots are filled in.",
        "note": "Up to 200,000 characters."
      },
      {
        "path": "steps[].text",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the message as plain text. With a template it replaces the plain text of the template.",
        "note": "Up to 200,000 characters."
      },
      {
        "path": "steps[].template",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the id or the alias of a published template, in place of `html`. A `subject` or `text` on the step replaces the one of the template. Not with `design`.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].design",
        "depth": 1,
        "type": "object",
        "required": false,
        "description": "For `send_email`: the message built from blocks, when the step has one."
      },
      {
        "path": "steps[].design.preview",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The line a mail app shows beside the subject before the message is opened. `{{NAME}}` marks a variable."
      },
      {
        "path": "steps[].design.style",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS for the whole message, by property name. A background colour fills the page, a `maxWidth` centres the content, and `fontFamily`, `fontSize` and `lineHeight` are what text gets unless a block sets its own."
      },
      {
        "path": "steps[].design.dark",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "Colours for the whole message for a reader in dark mode, by property name: `backgroundColor` fills the page, and `color` and `borderColor` go to the content. It takes: color, backgroundColor, borderColor."
      },
      {
        "path": "steps[].design.fonts",
        "depth": 2,
        "type": "object[]",
        "required": false,
        "description": "Fonts the message loads from an address of your own, 4 at most. A block or the page uses one by naming its `family` in `fontFamily`, and gets its `fallback` added for the mail apps that load no web fonts."
      },
      {
        "path": "steps[].design.fonts[].family",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "The name of the font, such as `Inter`. A block or the page uses the font by naming it in `fontFamily`."
      },
      {
        "path": "steps[].design.fonts[].fallback",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "The fonts to use where this one does not load, the one you want most first, such as `Helvetica, Arial, sans-serif`. Pick fonts every device has."
      },
      {
        "path": "steps[].design.fonts[].url",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "The full `https` address of the font file: one this service serves, from an upload or one of the fonts it hosts, or one on your own domain or a CDN, which is copied here before mail links it. It cannot be a variable."
      },
      {
        "path": "steps[].design.fonts[].format",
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
        "path": "steps[].design.fonts[].weight",
        "depth": 3,
        "type": "number | string",
        "required": false,
        "description": "The weight this file holds: a number from 100 to 900 in hundreds, `normal` or `bold`, or for a variable font the lightest and the heaviest it draws, such as `100 900`. Without it, 400."
      },
      {
        "path": "steps[].design.fonts[].style",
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
        "path": "steps[].design.css",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "CSS of your own for the whole message, up to 20000 characters. It goes into the head after the rules the design makes, and reaches a block by its `className`. A rule that has to beat the style a block carries needs `!important`. `</style`, `@import`, `expression(`, `javascript:`, `behavior:`, `-moz-binding` are refused."
      },
      {
        "path": "steps[].design.body",
        "depth": 2,
        "type": "object[]",
        "required": true,
        "description": "The blocks of the message, from top to bottom. A design holds 500 blocks at most, counting the ones inside others, and they sit 8 deep at most."
      },
      {
        "path": "steps[].design.body[].kind",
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
        "path": "steps[].design.body[].id",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "The id of the block. No other block of the design has it."
      },
      {
        "path": "steps[].design.body[].style",
        "depth": 3,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS for the block, by property name, such as `{ \"fontSize\": \"16px\", \"color\": \"#111111\" }`. Only properties that work in mail are taken."
      },
      {
        "path": "steps[].design.body[].align",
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
        "path": "steps[].design.body[].className",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "Class names for the block, one or several with one space between them, such as `hero wide`, 200 characters at most. The `css` of the design reaches the block by them. A name cannot start with `r-`."
      },
      {
        "path": "steps[].design.body[].only",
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
        "path": "steps[].design.body[].phone",
        "depth": 3,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS that takes the place of the style of the block on a phone, a screen up to 600 pixels wide, by property name, such as `{ \"fontSize\": \"14px\", \"padding\": \"12px\" }`. It takes: fontSize, lineHeight, textAlign, padding, paddingTop, paddingRight, paddingBottom, paddingLeft, margin, marginTop, marginRight, marginBottom, marginLeft, width, maxWidth, height."
      },
      {
        "path": "steps[].design.body[].dark",
        "depth": 3,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "Colours that take the place of the ones of the block for a reader in dark mode, by property name, such as `{ \"color\": \"#f4f4f5\" }`. It takes: color, backgroundColor, borderColor."
      },
      {
        "path": "steps[].design.body[].text",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "The words of a block that holds text, up to 20000 characters. `{{NAME}}` marks a variable. A `Markdown` block takes Markdown here, a `CodeBlock` takes the code and an `Html` block takes its HTML, up to 60000 characters."
      },
      {
        "path": "steps[].design.body[].children",
        "depth": 3,
        "type": "unknown[]",
        "required": false,
        "description": "The blocks inside a `Section`, a `Row`, a `Column` or a `Container`, each shaped like a block of `body`. A `Row` takes `Column` blocks only, and a `Column` sits in a `Row` only."
      },
      {
        "path": "steps[].design.body[].href",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "Where a `Button` or a `Link` leads: a full address, or one variable as the whole value, such as `{{URL}}`."
      },
      {
        "path": "steps[].design.body[].target",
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
        "path": "steps[].design.body[].src",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "The address of the picture of an `Img`: a full address, or one variable as the whole value."
      },
      {
        "path": "steps[].design.body[].alt",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "What the picture of an `Img` shows, in words, for someone who cannot see it."
      },
      {
        "path": "steps[].design.body[].width",
        "depth": 3,
        "type": "string | number",
        "required": false,
        "description": "The width of an `Img` or a `Column`: a number of pixels, or a length such as `50%`."
      },
      {
        "path": "steps[].design.body[].height",
        "depth": 3,
        "type": "string | number",
        "required": false,
        "description": "The height of an `Img`: a number of pixels, or a length."
      },
      {
        "path": "steps[].design.body[].valign",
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
        "path": "steps[].design.body[].as",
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
        "path": "steps[].design.body[].language",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "The language of a `CodeBlock`, such as `typescript` or `bash`. One it does not know is shown as plain text."
      },
      {
        "path": "steps[].design.body[].theme",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "The colours of a `CodeBlock`: `oneDark`, `oneLight`, `dracula`, `nord`, `vscDarkPlus`, `vs`, `ghcolors` or `materialLight`. Without it, or with a name it does not know, `oneDark`."
      },
      {
        "path": "steps[].design.body[].lineNumbers",
        "depth": 3,
        "type": "boolean",
        "required": false,
        "description": "Whether a `CodeBlock` numbers its lines."
      },
      {
        "path": "steps[].design.body[].stack",
        "depth": 3,
        "type": "boolean",
        "required": false,
        "description": "`true` puts the columns of a `Row` under each other on a phone. Only a `Row` takes it."
      },
      {
        "path": "steps[].variables",
        "depth": 1,
        "type": "Record<string, string>",
        "required": false,
        "description": "For `send_email`: values for `{{name}}` slots, by name. A value can hold slots of its own. A slot that nothing fills takes the default of the template, then the fallback of the contact property of that name. A slot still empty after that fails the run with `missing_variable`."
      },
      {
        "path": "steps[].topicId",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the id of a topic to send the email on. A person who does not get the topic is skipped at this step and the run goes on, an address that is no contact follows the default of the topic, and the unsubscribe link takes the reader out of that topic only. It is not applied when the step has `to`, or in a test run.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].amount",
        "depth": 1,
        "type": "integer",
        "required": false,
        "description": "For `delay`: how long to wait. For `wait_for_event`: how long to wait for the event before the `no` path is taken, 365 days without it. For `wait_until` with a `date`: how long before or after the date to go on. It can be at most 365 days.",
        "note": "From 1 to 525,600."
      },
      {
        "path": "steps[].unit",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "The unit of `amount`: `minutes`, `hours`, `days` or `weeks`.",
        "values": [
          "minutes",
          "hours",
          "days",
          "weeks"
        ]
      },
      {
        "path": "steps[].time",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `wait_until`: the time of day to go on at, as `HH:MM` in the time zone of the automation. With a `date` that has no time, the time on that day."
      },
      {
        "path": "steps[].date",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `wait_until`: a date to wait for, in place of a time of day. An ISO 8601 date or time such as `2026-12-24` or `2026-12-24T18:00:00Z`, a Unix time, or a slot that holds one, such as `{{starts_at}}`. A date that has passed lets the run go on at once. A date more than 365 days away, or one that cannot be read, fails the run.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].before",
        "depth": 1,
        "type": "boolean",
        "required": false,
        "description": "For `wait_until` with a `date` and an `amount`: `true` to go on that long before the date, such as a day before. Without it, that long after."
      },
      {
        "path": "steps[].days",
        "depth": 1,
        "type": "string[]",
        "required": false,
        "description": "For `wait_until`: the days of the week it may go on, such as `[\"mon\", \"tue\"]`. Without it, any day.",
        "values": [
          "sun",
          "mon",
          "tue",
          "wed",
          "thu",
          "fri",
          "sat"
        ],
        "note": "Up to 7 items."
      },
      {
        "path": "steps[].event",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `wait_for_event`: the name of the event to wait for. For `send_event`: the name of the event to send, one of your own."
      },
      {
        "path": "steps[].match",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "`all` when every condition has to hold, `any` when one is enough. Without it, all.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "steps[].conditions",
        "depth": 1,
        "type": "object[]",
        "required": false,
        "description": "For `condition`: the tests. For `wait_for_event`: tests the event has to pass, where `data` reads the event that arrives.",
        "note": "Up to 10 items."
      },
      {
        "path": "steps[].conditions[].kind",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "steps[].conditions[].field",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].conditions[].operator",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "steps[].conditions[].value",
        "depth": 2,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].conditions[].step",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "steps[].conditions[].status",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "steps[].conditions[].event",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "steps[].conditions[].withinDays",
        "depth": 2,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "steps[].conditions[].audienceId",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].conditions[].not",
        "depth": 2,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "steps[].conditions[].match",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `group`: `all` when every test inside has to hold, `any` when one is enough.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "steps[].conditions[].conditions",
        "depth": 2,
        "type": "object[]",
        "required": false,
        "description": "For `group`: the tests inside it.",
        "note": "Up to 10 items."
      },
      {
        "path": "steps[].conditions[].conditions[].kind",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "steps[].conditions[].conditions[].field",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].conditions[].conditions[].operator",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "steps[].conditions[].conditions[].value",
        "depth": 3,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].conditions[].conditions[].step",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "steps[].conditions[].conditions[].status",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "steps[].conditions[].conditions[].event",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "steps[].conditions[].conditions[].withinDays",
        "depth": 3,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "steps[].conditions[].conditions[].audienceId",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].conditions[].conditions[].not",
        "depth": 3,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "steps[].branches",
        "depth": 1,
        "type": "object[]",
        "required": false,
        "description": "For `branch`: two to eight paths, tested in order. A run takes the first one whose conditions hold, and the `no` path when none does.",
        "note": "Up to 8 items."
      },
      {
        "path": "steps[].branches[].name",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What the path is called. It shows on the canvas and in the run.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].branches[].match",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "`all` when every condition has to hold, `any` when one is enough. Without it, all.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "steps[].branches[].conditions",
        "depth": 2,
        "type": "object[]",
        "required": false,
        "description": "The tests a run has to pass to take this path, as on a `condition` step.",
        "note": "Up to 10 items."
      },
      {
        "path": "steps[].branches[].conditions[].kind",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].field",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].branches[].conditions[].operator",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].value",
        "depth": 3,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].branches[].conditions[].step",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "steps[].branches[].conditions[].status",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].event",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "steps[].branches[].conditions[].withinDays",
        "depth": 3,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "steps[].branches[].conditions[].audienceId",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].branches[].conditions[].not",
        "depth": 3,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "steps[].branches[].conditions[].match",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `group`: `all` when every test inside has to hold, `any` when one is enough.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].conditions",
        "depth": 3,
        "type": "object[]",
        "required": false,
        "description": "For `group`: the tests inside it.",
        "note": "Up to 10 items."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].kind",
        "depth": 4,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].field",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].operator",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].value",
        "depth": 4,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].step",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].status",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].event",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].withinDays",
        "depth": 4,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].audienceId",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].not",
        "depth": 4,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "steps[].branches[].to",
        "depth": 2,
        "type": "string | null",
        "required": false,
        "description": "The id of the step that follows when this path is taken. `null` ends the run."
      },
      {
        "path": "steps[].percent",
        "depth": 1,
        "type": "integer",
        "required": false,
        "description": "For `split` into two: the share of people, in percent, who take the `yes` path. The rest take `no`. Leave it out with `shares`.",
        "note": "From 1 to 99."
      },
      {
        "path": "steps[].shares",
        "depth": 1,
        "type": "object[]",
        "required": false,
        "description": "For `split` into more than two: two to eight shares, each with a name, a percent and the step it leads to, adding up to 100. A run that comes back to the split takes the same share, and a new run draws again. In place of `percent`, `yes` and `no`.",
        "note": "Up to 8 items."
      },
      {
        "path": "steps[].shares[].name",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What the share is called. It shows on the canvas and in the run.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].shares[].percent",
        "depth": 2,
        "type": "integer",
        "required": true,
        "description": "The part of the people who take this share, in percent. The shares add up to 100.",
        "note": "From 1 to 99."
      },
      {
        "path": "steps[].shares[].to",
        "depth": 2,
        "type": "string | null",
        "required": false,
        "description": "The id of the step that follows for this share. `null` ends the run."
      },
      {
        "path": "steps[].back",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `loop`: the id of an earlier step to go back to. Every way from it back to the loop has to pass a wait (`delay`, `wait_for_event`, or `wait_until` with a time of day)."
      },
      {
        "path": "steps[].times",
        "depth": 1,
        "type": "integer",
        "required": false,
        "description": "For `loop`: how many times a run goes back, from 1 to 100. After that it goes on to `next`, and the count starts again the next time the run reaches the loop."
      },
      {
        "path": "steps[].prompt",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `ask_ai`: what to ask the model. `{{name}}` slots are filled from the run, as in an email. The model sees this text and nothing else. A workspace asks the model at most 500 times a day, 20 on the free plan, tests included, and after that the step waits until midnight UTC, or fails in a test.",
        "note": "Up to 4,000 characters."
      },
      {
        "path": "steps[].save",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `ask_ai`: the name the answer is saved under in the data of the run, such as `opening_line`. Later steps use it as `{{opening_line}}`, and a condition reads it as data."
      },
      {
        "path": "steps[].choices",
        "depth": 1,
        "type": "string[]",
        "required": false,
        "description": "For `ask_ai`: two to eight answers the model has to choose from, such as `[\"billing\", \"support\", \"sales\"]`. The choice is saved as written here, or as an empty value when the model picks none of them, so a `branch` after it can follow it.",
        "note": "Up to 8 items."
      },
      {
        "path": "steps[].model",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `ask_ai`: which model answers. `standard` is the model of the assistant, `fast` a smaller one that answers sooner, for short answers and choices. Without it, `standard`.",
        "values": [
          "standard",
          "fast"
        ]
      },
      {
        "path": "steps[].firstName",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `update_contact`: a new first name.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].lastName",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `update_contact`: a new last name.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].properties",
        "depth": 1,
        "type": "Record<string, string | number | boolean | null>",
        "required": false,
        "description": "For `update_contact`: properties to set, by name. `null` removes one. Text can hold `{{name}}` slots."
      },
      {
        "path": "steps[].subscription",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `update_contact`: `subscribed` or `unsubscribed`.",
        "values": [
          "subscribed",
          "unsubscribed"
        ]
      },
      {
        "path": "steps[].audienceId",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `add_to_audience` and `remove_from_audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].webhookId",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `webhook`: the id of the webhook that gets an `automation.step` event.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].data",
        "depth": 1,
        "type": "Record<string, string | number | boolean>",
        "required": false,
        "description": "For `send_event`: values that go with the event, by name. Text can hold `{{name}}` slots."
      },
      {
        "path": "problems",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "What is missing or wrong in the copy you edit. Senders, templates, webhooks, audiences and the model of `ask_ai` steps are checked only when you publish or test, so a copy with no problems listed can still be refused."
      },
      {
        "path": "problems[].code",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What kind of problem it is: `missing`, `invalid`, `unknown_step`, `unreachable`, `loop` or `empty`.",
        "values": [
          "missing",
          "invalid",
          "unknown_step",
          "unreachable",
          "loop",
          "empty"
        ]
      },
      {
        "path": "problems[].step",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The id of the step it is about, or `null` for the trigger and the settings."
      },
      {
        "path": "problems[].field",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The field it is about, such as `subject` or `trigger.event`."
      },
      {
        "path": "problems[].message",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The problem in words."
      },
      {
        "path": "problems[].blocking",
        "depth": 1,
        "type": "boolean",
        "required": true,
        "description": "`true` when it has to be fixed before the automation can be published."
      },
      {
        "path": "stepStats",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "What happened at each step, by step id."
      },
      {
        "path": "stepStats[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the step."
      },
      {
        "path": "stepStats[].entered",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs got to this step."
      },
      {
        "path": "stepStats[].here",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs are waiting at this step now."
      },
      {
        "path": "stepStats[].done",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs went past it."
      },
      {
        "path": "stepStats[].failed",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs failed on it."
      },
      {
        "path": "stepStats[].skipped",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs skipped it."
      },
      {
        "path": "stepStats[].sent",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many emails it sent."
      },
      {
        "path": "stepStats[].delivered",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many of those were delivered."
      },
      {
        "path": "stepStats[].opened",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many were opened."
      },
      {
        "path": "stepStats[].clicked",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many had a link clicked."
      },
      {
        "path": "stepStats[].bounced",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many bounced."
      },
      {
        "path": "stepStats[].complained",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many were marked as spam."
      },
      {
        "path": "stepStats[].yes",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs took its `yes` path."
      },
      {
        "path": "stepStats[].no",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs took its `no` path."
      },
      {
        "path": "backfill",
        "depth": 0,
        "type": "object | null",
        "required": true,
        "description": "How far `automations.backfill` got the last time it entered the people who already qualified, or `null` when it never did."
      },
      {
        "path": "backfill.status",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "`running` while contacts are still being looked at, `done` once all of them were.",
        "values": [
          "running",
          "done"
        ]
      },
      {
        "path": "backfill.checked",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many contacts were looked at so far."
      },
      {
        "path": "backfill.entered",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many of them entered the automation."
      },
      {
        "path": "backfill.total",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many contacts there are to look at, as last counted."
      },
      {
        "path": "backfill.startedAt",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When it started."
      },
      {
        "path": "backfill.finishedAt",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "When it ended, or `null` while it runs."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_AUTOMATIONS_PAUSE,
    "call": "pause",
    "scope": "automations:write",
    "alsoNeeds": null,
    "tool": "automations_pause",
    "command": "opensend automations pause",
    "sdk": true,
    "signedIn": false,
    "namespace": "automations",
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
        "path": "runs",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "What happens to the people already in it: `hold` keeps them where they are until you resume, `finish` lets them go on to the end, `cancel` ends each run at its next step, so a waiting run ends when its wait is over. Without it they are held.",
        "values": [
          "hold",
          "finish",
          "cancel"
        ]
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"automation\"",
        "required": true,
        "description": "Always `automation`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the automation."
      },
      {
        "path": "name",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The name of the automation."
      },
      {
        "path": "description",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "A sentence about what it is for. Empty when none was given."
      },
      {
        "path": "status",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "`draft` until it is published, `active` while people can enter, `paused` when it is held.",
        "values": [
          "draft",
          "active",
          "paused"
        ]
      },
      {
        "path": "pausedReason",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "Why it is paused: `manual` when a person paused it, what stopped working (`sender`, `template`, `audience`, `webhook`, or `model` when no model is connected for an AI step), or `limit` when the plan has no emails left this month, which ends by itself once the month has turned, the plan is larger or an open invoice for extra emails is paid. `null` while it is not paused.",
        "values": [
          "manual",
          "sender",
          "template",
          "audience",
          "webhook",
          "limit",
          "model"
        ]
      },
      {
        "path": "pausedDetail",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "More about why it is paused. Empty when a person paused it."
      },
      {
        "path": "trigger",
        "depth": 0,
        "type": "object",
        "required": true,
        "description": "What starts a run, in the copy you edit."
      },
      {
        "path": "trigger.kind",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What starts a run: `event` (an event you send, or a built-in one), `schedule` (a time that repeats, for everyone in an audience), `date` (a date on each contact) or `manual` (only when you enrol someone).",
        "values": [
          "event",
          "schedule",
          "date",
          "manual"
        ]
      },
      {
        "path": "trigger.event",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `event`: the name of the event, such as `order.paid`. The built-in names are `contact.created`, `contact.updated`, `contact.subscribed`, `contact.unsubscribed`, `contact.joined`, `contact.left`, `email.delivered`, `email.opened`, `email.clicked`, `email.bounced`, `email.complained` and `email.received`."
      },
      {
        "path": "trigger.audienceId",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "The audience the automation is for. Needed for `schedule` and `date`. For `event` it limits the automation to contacts of that audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "trigger.match",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "`all` when every condition has to hold, `any` when one is enough. Without it, all.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "trigger.conditions",
        "depth": 1,
        "type": "object[]",
        "required": false,
        "description": "For `event`: tests the event and the person have to pass to start a run. Only `data`, `contact`, `audience`, `subscribed` and `group` tests can be used here.",
        "note": "Up to 10 items."
      },
      {
        "path": "trigger.conditions[].kind",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "trigger.conditions[].field",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "trigger.conditions[].operator",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "trigger.conditions[].value",
        "depth": 2,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "trigger.conditions[].step",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "trigger.conditions[].status",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "trigger.conditions[].event",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "trigger.conditions[].withinDays",
        "depth": 2,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "trigger.conditions[].audienceId",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "trigger.conditions[].not",
        "depth": 2,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "trigger.conditions[].match",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `group`: `all` when every test inside has to hold, `any` when one is enough.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "trigger.conditions[].conditions",
        "depth": 2,
        "type": "object[]",
        "required": false,
        "description": "For `group`: the tests inside it.",
        "note": "Up to 10 items."
      },
      {
        "path": "trigger.conditions[].conditions[].kind",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "trigger.conditions[].conditions[].field",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "trigger.conditions[].conditions[].operator",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "trigger.conditions[].conditions[].value",
        "depth": 3,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "trigger.conditions[].conditions[].step",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "trigger.conditions[].conditions[].status",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "trigger.conditions[].conditions[].event",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "trigger.conditions[].conditions[].withinDays",
        "depth": 3,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "trigger.conditions[].conditions[].audienceId",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "trigger.conditions[].conditions[].not",
        "depth": 3,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "trigger.every",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `schedule`: how often it repeats: `day`, `week` or `month`.",
        "values": [
          "day",
          "week",
          "month"
        ]
      },
      {
        "path": "trigger.time",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `schedule` and `date`: the time of day it starts, as `HH:MM` in the time zone of the automation."
      },
      {
        "path": "trigger.days",
        "depth": 1,
        "type": "string[]",
        "required": false,
        "description": "For a weekly `schedule`: the days it runs on, such as `[\"mon\", \"thu\"]`.",
        "values": [
          "sun",
          "mon",
          "tue",
          "wed",
          "thu",
          "fri",
          "sat"
        ],
        "note": "Up to 7 items."
      },
      {
        "path": "trigger.dayOfMonth",
        "depth": 1,
        "type": "integer",
        "required": false,
        "description": "For a monthly `schedule`: the day of the month, from 1 to 28."
      },
      {
        "path": "trigger.property",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `date`: the contact property that holds the date, such as `trial_ends_at`."
      },
      {
        "path": "trigger.offsetDays",
        "depth": 1,
        "type": "integer",
        "required": false,
        "description": "For `date`: how many days after the date to start. A negative number starts before it.",
        "note": "From -365 to 365."
      },
      {
        "path": "trigger.yearly",
        "depth": 1,
        "type": "boolean",
        "required": false,
        "description": "For `date`: `true` to start every year on that day, as for a birthday."
      },
      {
        "path": "settings",
        "depth": 0,
        "type": "object",
        "required": true,
        "description": "The rules of the automation, in the copy you edit."
      },
      {
        "path": "settings.timezone",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The time zone its times are read in, such as `Europe/London`.",
        "note": "Up to 120 characters."
      },
      {
        "path": "settings.reentry",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "Whether a person can go through it again: `once` (never), `after_exit` (when they are not in it any more) or `always` (every time, even while they are in it).",
        "values": [
          "once",
          "after_exit",
          "always"
        ]
      },
      {
        "path": "settings.reentryAfterDays",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "With `after_exit`: how many days have to pass after a run ends. 0 for none.",
        "note": "From 0 to 365."
      },
      {
        "path": "settings.window",
        "depth": 1,
        "type": "object | null",
        "required": true,
        "description": "The sending hours. An email that is due outside them waits until they open. `null` sends at any time."
      },
      {
        "path": "settings.window.days",
        "depth": 2,
        "type": "string[]",
        "required": true,
        "description": "The days emails may go out on, such as `[\"mon\", \"fri\"]`.",
        "values": [
          "sun",
          "mon",
          "tue",
          "wed",
          "thu",
          "fri",
          "sat"
        ],
        "note": "Up to 7 items."
      },
      {
        "path": "settings.window.from",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "When the sending hours open, as `HH:MM`."
      },
      {
        "path": "settings.window.to",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "When they close, as `HH:MM`."
      },
      {
        "path": "settings.exitOn",
        "depth": 1,
        "type": "string[]",
        "required": true,
        "description": "Events that take a person out of the automation when they arrive.",
        "note": "Up to 10 items."
      },
      {
        "path": "settings.respectUnsubscribes",
        "depth": 1,
        "type": "boolean",
        "required": true,
        "description": "`true` for marketing: triggers do not enter an unsubscribed contact (`automations.enroll` does), a run ends at its next email to the contact once the contact has unsubscribed, and emails to contacts carry the unsubscribe link. `false` for mail that always has to arrive, such as receipts."
      },
      {
        "path": "settings.frequencyCap",
        "depth": 1,
        "type": "object | null",
        "required": true,
        "description": "How many emails one person may get in a stretch of time before an email step of this automation holds back. `null` for no cap."
      },
      {
        "path": "settings.frequencyCap.emails",
        "depth": 2,
        "type": "integer",
        "required": true,
        "description": "How many emails a person may get in the stretch of time, from 1 to 50."
      },
      {
        "path": "settings.frequencyCap.within",
        "depth": 2,
        "type": "integer",
        "required": true,
        "description": "How long the stretch of time is, in `unit`s, up to 365 days.",
        "note": "From 1 to 525,600."
      },
      {
        "path": "settings.frequencyCap.unit",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The unit of `within`: `minutes`, `hours`, `days` or `weeks`.",
        "values": [
          "minutes",
          "hours",
          "days",
          "weeks"
        ]
      },
      {
        "path": "settings.frequencyCap.scope",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "Which emails count: `automation` for the ones this automation sent the person, `workspace` for the ones every automation of the workspace sent them, `all` for every email the workspace sent them, broadcasts and single emails included.",
        "values": [
          "automation",
          "workspace",
          "all"
        ]
      },
      {
        "path": "settings.frequencyCap.action",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What an email over the cap does: `skip` leaves it out and the run goes on, `wait` holds the run until the person is under the cap again.",
        "values": [
          "skip",
          "wait"
        ]
      },
      {
        "path": "settings.timezoneProperty",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The contact property that holds each person's own time zone, such as `timezone` with `Europe/Paris` in it. When it is set, the sending hours, the times and dates of `wait_until` and the time of a schedule or date trigger are read in that zone, or in `timezone` for a person whose zone is missing or unknown. `null` reads every time in `timezone`."
      },
      {
        "path": "stepCount",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "How many steps the copy you edit has."
      },
      {
        "path": "version",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "The number of the published version. 0 when it was never published."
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
        "description": "`true` when the copy you edit differs from the published one."
      },
      {
        "path": "stats",
        "depth": 0,
        "type": "object",
        "required": true,
        "description": "What its runs have done so far."
      },
      {
        "path": "stats.entered",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs have started."
      },
      {
        "path": "stats.active",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs are going on now."
      },
      {
        "path": "stats.completed",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs reached the end of their path."
      },
      {
        "path": "stats.exited",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs left early."
      },
      {
        "path": "stats.failed",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs ended on a step that failed."
      },
      {
        "path": "stats.canceled",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs were cancelled."
      },
      {
        "path": "stats.sent",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many emails its runs sent."
      },
      {
        "path": "stats.lastRunAt",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "When a run last started, or `null`."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the automation was made."
      },
      {
        "path": "updatedAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When it was last changed."
      },
      {
        "path": "steps",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "The steps of the copy you edit. The first one is where a run starts."
      },
      {
        "path": "steps[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "An id for the step, unique in the flow: letters, digits and underscores, starting with a letter."
      },
      {
        "path": "steps[].kind",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What the step does: `send_email`, `delay`, `wait_until`, `wait_for_event`, `condition`, `branch`, `split`, `update_contact`, `delete_contact`, `add_to_audience`, `remove_from_audience`, `webhook`, `send_event`, `ask_ai`, `loop` or `exit`.",
        "values": [
          "send_email",
          "delay",
          "wait_until",
          "wait_for_event",
          "condition",
          "branch",
          "split",
          "update_contact",
          "delete_contact",
          "add_to_audience",
          "remove_from_audience",
          "webhook",
          "send_event",
          "ask_ai",
          "loop",
          "exit"
        ]
      },
      {
        "path": "steps[].name",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "A name of your own for the step.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].next",
        "depth": 1,
        "type": "string | null",
        "required": false,
        "description": "The id of the step that follows, or `null` to end the run here. Without it the step after this one in the list follows. For `loop`: the step that follows once the run has gone back `times` times. `exit` and `delete_contact` always end the run."
      },
      {
        "path": "steps[].yes",
        "depth": 1,
        "type": "string | null",
        "required": false,
        "description": "For `condition`, `split` with `percent` and `wait_for_event`: the step that follows when the condition holds, the person lands in the first share, or the event arrives. `null` ends the run."
      },
      {
        "path": "steps[].no",
        "depth": 1,
        "type": "string | null",
        "required": false,
        "description": "For `condition`, `split` with `percent` and `wait_for_event`: the step that follows otherwise. For `branch`: the step that follows when no path holds. `null` ends the run."
      },
      {
        "path": "steps[].from",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the sender, on a verified domain, such as `Acme <hello@mail.example.com>`. With a template that has a sender it can be left out.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].to",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: another recipient than the person of the run, such as a team address.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].replyTo",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the address replies go to. Without it, the one of the template when it has one, then the default of the workspace.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].subject",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the subject line. `{{name}}` slots are filled in.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].html",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the message as HTML. `{{name}}` slots are filled in.",
        "note": "Up to 200,000 characters."
      },
      {
        "path": "steps[].text",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the message as plain text. With a template it replaces the plain text of the template.",
        "note": "Up to 200,000 characters."
      },
      {
        "path": "steps[].template",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the id or the alias of a published template, in place of `html`. A `subject` or `text` on the step replaces the one of the template. Not with `design`.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].design",
        "depth": 1,
        "type": "object",
        "required": false,
        "description": "For `send_email`: the message built from blocks, when the step has one."
      },
      {
        "path": "steps[].design.preview",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The line a mail app shows beside the subject before the message is opened. `{{NAME}}` marks a variable."
      },
      {
        "path": "steps[].design.style",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS for the whole message, by property name. A background colour fills the page, a `maxWidth` centres the content, and `fontFamily`, `fontSize` and `lineHeight` are what text gets unless a block sets its own."
      },
      {
        "path": "steps[].design.dark",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "Colours for the whole message for a reader in dark mode, by property name: `backgroundColor` fills the page, and `color` and `borderColor` go to the content. It takes: color, backgroundColor, borderColor."
      },
      {
        "path": "steps[].design.fonts",
        "depth": 2,
        "type": "object[]",
        "required": false,
        "description": "Fonts the message loads from an address of your own, 4 at most. A block or the page uses one by naming its `family` in `fontFamily`, and gets its `fallback` added for the mail apps that load no web fonts."
      },
      {
        "path": "steps[].design.fonts[].family",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "The name of the font, such as `Inter`. A block or the page uses the font by naming it in `fontFamily`."
      },
      {
        "path": "steps[].design.fonts[].fallback",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "The fonts to use where this one does not load, the one you want most first, such as `Helvetica, Arial, sans-serif`. Pick fonts every device has."
      },
      {
        "path": "steps[].design.fonts[].url",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "The full `https` address of the font file: one this service serves, from an upload or one of the fonts it hosts, or one on your own domain or a CDN, which is copied here before mail links it. It cannot be a variable."
      },
      {
        "path": "steps[].design.fonts[].format",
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
        "path": "steps[].design.fonts[].weight",
        "depth": 3,
        "type": "number | string",
        "required": false,
        "description": "The weight this file holds: a number from 100 to 900 in hundreds, `normal` or `bold`, or for a variable font the lightest and the heaviest it draws, such as `100 900`. Without it, 400."
      },
      {
        "path": "steps[].design.fonts[].style",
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
        "path": "steps[].design.css",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "CSS of your own for the whole message, up to 20000 characters. It goes into the head after the rules the design makes, and reaches a block by its `className`. A rule that has to beat the style a block carries needs `!important`. `</style`, `@import`, `expression(`, `javascript:`, `behavior:`, `-moz-binding` are refused."
      },
      {
        "path": "steps[].design.body",
        "depth": 2,
        "type": "object[]",
        "required": true,
        "description": "The blocks of the message, from top to bottom. A design holds 500 blocks at most, counting the ones inside others, and they sit 8 deep at most."
      },
      {
        "path": "steps[].design.body[].kind",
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
        "path": "steps[].design.body[].id",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "The id of the block. No other block of the design has it."
      },
      {
        "path": "steps[].design.body[].style",
        "depth": 3,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS for the block, by property name, such as `{ \"fontSize\": \"16px\", \"color\": \"#111111\" }`. Only properties that work in mail are taken."
      },
      {
        "path": "steps[].design.body[].align",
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
        "path": "steps[].design.body[].className",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "Class names for the block, one or several with one space between them, such as `hero wide`, 200 characters at most. The `css` of the design reaches the block by them. A name cannot start with `r-`."
      },
      {
        "path": "steps[].design.body[].only",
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
        "path": "steps[].design.body[].phone",
        "depth": 3,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS that takes the place of the style of the block on a phone, a screen up to 600 pixels wide, by property name, such as `{ \"fontSize\": \"14px\", \"padding\": \"12px\" }`. It takes: fontSize, lineHeight, textAlign, padding, paddingTop, paddingRight, paddingBottom, paddingLeft, margin, marginTop, marginRight, marginBottom, marginLeft, width, maxWidth, height."
      },
      {
        "path": "steps[].design.body[].dark",
        "depth": 3,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "Colours that take the place of the ones of the block for a reader in dark mode, by property name, such as `{ \"color\": \"#f4f4f5\" }`. It takes: color, backgroundColor, borderColor."
      },
      {
        "path": "steps[].design.body[].text",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "The words of a block that holds text, up to 20000 characters. `{{NAME}}` marks a variable. A `Markdown` block takes Markdown here, a `CodeBlock` takes the code and an `Html` block takes its HTML, up to 60000 characters."
      },
      {
        "path": "steps[].design.body[].children",
        "depth": 3,
        "type": "unknown[]",
        "required": false,
        "description": "The blocks inside a `Section`, a `Row`, a `Column` or a `Container`, each shaped like a block of `body`. A `Row` takes `Column` blocks only, and a `Column` sits in a `Row` only."
      },
      {
        "path": "steps[].design.body[].href",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "Where a `Button` or a `Link` leads: a full address, or one variable as the whole value, such as `{{URL}}`."
      },
      {
        "path": "steps[].design.body[].target",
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
        "path": "steps[].design.body[].src",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "The address of the picture of an `Img`: a full address, or one variable as the whole value."
      },
      {
        "path": "steps[].design.body[].alt",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "What the picture of an `Img` shows, in words, for someone who cannot see it."
      },
      {
        "path": "steps[].design.body[].width",
        "depth": 3,
        "type": "string | number",
        "required": false,
        "description": "The width of an `Img` or a `Column`: a number of pixels, or a length such as `50%`."
      },
      {
        "path": "steps[].design.body[].height",
        "depth": 3,
        "type": "string | number",
        "required": false,
        "description": "The height of an `Img`: a number of pixels, or a length."
      },
      {
        "path": "steps[].design.body[].valign",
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
        "path": "steps[].design.body[].as",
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
        "path": "steps[].design.body[].language",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "The language of a `CodeBlock`, such as `typescript` or `bash`. One it does not know is shown as plain text."
      },
      {
        "path": "steps[].design.body[].theme",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "The colours of a `CodeBlock`: `oneDark`, `oneLight`, `dracula`, `nord`, `vscDarkPlus`, `vs`, `ghcolors` or `materialLight`. Without it, or with a name it does not know, `oneDark`."
      },
      {
        "path": "steps[].design.body[].lineNumbers",
        "depth": 3,
        "type": "boolean",
        "required": false,
        "description": "Whether a `CodeBlock` numbers its lines."
      },
      {
        "path": "steps[].design.body[].stack",
        "depth": 3,
        "type": "boolean",
        "required": false,
        "description": "`true` puts the columns of a `Row` under each other on a phone. Only a `Row` takes it."
      },
      {
        "path": "steps[].variables",
        "depth": 1,
        "type": "Record<string, string>",
        "required": false,
        "description": "For `send_email`: values for `{{name}}` slots, by name. A value can hold slots of its own. A slot that nothing fills takes the default of the template, then the fallback of the contact property of that name. A slot still empty after that fails the run with `missing_variable`."
      },
      {
        "path": "steps[].topicId",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the id of a topic to send the email on. A person who does not get the topic is skipped at this step and the run goes on, an address that is no contact follows the default of the topic, and the unsubscribe link takes the reader out of that topic only. It is not applied when the step has `to`, or in a test run.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].amount",
        "depth": 1,
        "type": "integer",
        "required": false,
        "description": "For `delay`: how long to wait. For `wait_for_event`: how long to wait for the event before the `no` path is taken, 365 days without it. For `wait_until` with a `date`: how long before or after the date to go on. It can be at most 365 days.",
        "note": "From 1 to 525,600."
      },
      {
        "path": "steps[].unit",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "The unit of `amount`: `minutes`, `hours`, `days` or `weeks`.",
        "values": [
          "minutes",
          "hours",
          "days",
          "weeks"
        ]
      },
      {
        "path": "steps[].time",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `wait_until`: the time of day to go on at, as `HH:MM` in the time zone of the automation. With a `date` that has no time, the time on that day."
      },
      {
        "path": "steps[].date",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `wait_until`: a date to wait for, in place of a time of day. An ISO 8601 date or time such as `2026-12-24` or `2026-12-24T18:00:00Z`, a Unix time, or a slot that holds one, such as `{{starts_at}}`. A date that has passed lets the run go on at once. A date more than 365 days away, or one that cannot be read, fails the run.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].before",
        "depth": 1,
        "type": "boolean",
        "required": false,
        "description": "For `wait_until` with a `date` and an `amount`: `true` to go on that long before the date, such as a day before. Without it, that long after."
      },
      {
        "path": "steps[].days",
        "depth": 1,
        "type": "string[]",
        "required": false,
        "description": "For `wait_until`: the days of the week it may go on, such as `[\"mon\", \"tue\"]`. Without it, any day.",
        "values": [
          "sun",
          "mon",
          "tue",
          "wed",
          "thu",
          "fri",
          "sat"
        ],
        "note": "Up to 7 items."
      },
      {
        "path": "steps[].event",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `wait_for_event`: the name of the event to wait for. For `send_event`: the name of the event to send, one of your own."
      },
      {
        "path": "steps[].match",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "`all` when every condition has to hold, `any` when one is enough. Without it, all.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "steps[].conditions",
        "depth": 1,
        "type": "object[]",
        "required": false,
        "description": "For `condition`: the tests. For `wait_for_event`: tests the event has to pass, where `data` reads the event that arrives.",
        "note": "Up to 10 items."
      },
      {
        "path": "steps[].conditions[].kind",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "steps[].conditions[].field",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].conditions[].operator",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "steps[].conditions[].value",
        "depth": 2,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].conditions[].step",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "steps[].conditions[].status",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "steps[].conditions[].event",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "steps[].conditions[].withinDays",
        "depth": 2,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "steps[].conditions[].audienceId",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].conditions[].not",
        "depth": 2,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "steps[].conditions[].match",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `group`: `all` when every test inside has to hold, `any` when one is enough.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "steps[].conditions[].conditions",
        "depth": 2,
        "type": "object[]",
        "required": false,
        "description": "For `group`: the tests inside it.",
        "note": "Up to 10 items."
      },
      {
        "path": "steps[].conditions[].conditions[].kind",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "steps[].conditions[].conditions[].field",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].conditions[].conditions[].operator",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "steps[].conditions[].conditions[].value",
        "depth": 3,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].conditions[].conditions[].step",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "steps[].conditions[].conditions[].status",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "steps[].conditions[].conditions[].event",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "steps[].conditions[].conditions[].withinDays",
        "depth": 3,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "steps[].conditions[].conditions[].audienceId",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].conditions[].conditions[].not",
        "depth": 3,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "steps[].branches",
        "depth": 1,
        "type": "object[]",
        "required": false,
        "description": "For `branch`: two to eight paths, tested in order. A run takes the first one whose conditions hold, and the `no` path when none does.",
        "note": "Up to 8 items."
      },
      {
        "path": "steps[].branches[].name",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What the path is called. It shows on the canvas and in the run.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].branches[].match",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "`all` when every condition has to hold, `any` when one is enough. Without it, all.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "steps[].branches[].conditions",
        "depth": 2,
        "type": "object[]",
        "required": false,
        "description": "The tests a run has to pass to take this path, as on a `condition` step.",
        "note": "Up to 10 items."
      },
      {
        "path": "steps[].branches[].conditions[].kind",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].field",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].branches[].conditions[].operator",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].value",
        "depth": 3,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].branches[].conditions[].step",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "steps[].branches[].conditions[].status",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].event",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "steps[].branches[].conditions[].withinDays",
        "depth": 3,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "steps[].branches[].conditions[].audienceId",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].branches[].conditions[].not",
        "depth": 3,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "steps[].branches[].conditions[].match",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `group`: `all` when every test inside has to hold, `any` when one is enough.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].conditions",
        "depth": 3,
        "type": "object[]",
        "required": false,
        "description": "For `group`: the tests inside it.",
        "note": "Up to 10 items."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].kind",
        "depth": 4,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].field",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].operator",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].value",
        "depth": 4,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].step",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].status",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].event",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].withinDays",
        "depth": 4,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].audienceId",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].not",
        "depth": 4,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "steps[].branches[].to",
        "depth": 2,
        "type": "string | null",
        "required": false,
        "description": "The id of the step that follows when this path is taken. `null` ends the run."
      },
      {
        "path": "steps[].percent",
        "depth": 1,
        "type": "integer",
        "required": false,
        "description": "For `split` into two: the share of people, in percent, who take the `yes` path. The rest take `no`. Leave it out with `shares`.",
        "note": "From 1 to 99."
      },
      {
        "path": "steps[].shares",
        "depth": 1,
        "type": "object[]",
        "required": false,
        "description": "For `split` into more than two: two to eight shares, each with a name, a percent and the step it leads to, adding up to 100. A run that comes back to the split takes the same share, and a new run draws again. In place of `percent`, `yes` and `no`.",
        "note": "Up to 8 items."
      },
      {
        "path": "steps[].shares[].name",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What the share is called. It shows on the canvas and in the run.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].shares[].percent",
        "depth": 2,
        "type": "integer",
        "required": true,
        "description": "The part of the people who take this share, in percent. The shares add up to 100.",
        "note": "From 1 to 99."
      },
      {
        "path": "steps[].shares[].to",
        "depth": 2,
        "type": "string | null",
        "required": false,
        "description": "The id of the step that follows for this share. `null` ends the run."
      },
      {
        "path": "steps[].back",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `loop`: the id of an earlier step to go back to. Every way from it back to the loop has to pass a wait (`delay`, `wait_for_event`, or `wait_until` with a time of day)."
      },
      {
        "path": "steps[].times",
        "depth": 1,
        "type": "integer",
        "required": false,
        "description": "For `loop`: how many times a run goes back, from 1 to 100. After that it goes on to `next`, and the count starts again the next time the run reaches the loop."
      },
      {
        "path": "steps[].prompt",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `ask_ai`: what to ask the model. `{{name}}` slots are filled from the run, as in an email. The model sees this text and nothing else. A workspace asks the model at most 500 times a day, 20 on the free plan, tests included, and after that the step waits until midnight UTC, or fails in a test.",
        "note": "Up to 4,000 characters."
      },
      {
        "path": "steps[].save",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `ask_ai`: the name the answer is saved under in the data of the run, such as `opening_line`. Later steps use it as `{{opening_line}}`, and a condition reads it as data."
      },
      {
        "path": "steps[].choices",
        "depth": 1,
        "type": "string[]",
        "required": false,
        "description": "For `ask_ai`: two to eight answers the model has to choose from, such as `[\"billing\", \"support\", \"sales\"]`. The choice is saved as written here, or as an empty value when the model picks none of them, so a `branch` after it can follow it.",
        "note": "Up to 8 items."
      },
      {
        "path": "steps[].model",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `ask_ai`: which model answers. `standard` is the model of the assistant, `fast` a smaller one that answers sooner, for short answers and choices. Without it, `standard`.",
        "values": [
          "standard",
          "fast"
        ]
      },
      {
        "path": "steps[].firstName",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `update_contact`: a new first name.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].lastName",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `update_contact`: a new last name.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].properties",
        "depth": 1,
        "type": "Record<string, string | number | boolean | null>",
        "required": false,
        "description": "For `update_contact`: properties to set, by name. `null` removes one. Text can hold `{{name}}` slots."
      },
      {
        "path": "steps[].subscription",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `update_contact`: `subscribed` or `unsubscribed`.",
        "values": [
          "subscribed",
          "unsubscribed"
        ]
      },
      {
        "path": "steps[].audienceId",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `add_to_audience` and `remove_from_audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].webhookId",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `webhook`: the id of the webhook that gets an `automation.step` event.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].data",
        "depth": 1,
        "type": "Record<string, string | number | boolean>",
        "required": false,
        "description": "For `send_event`: values that go with the event, by name. Text can hold `{{name}}` slots."
      },
      {
        "path": "problems",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "What is missing or wrong in the copy you edit. Senders, templates, webhooks, audiences and the model of `ask_ai` steps are checked only when you publish or test, so a copy with no problems listed can still be refused."
      },
      {
        "path": "problems[].code",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What kind of problem it is: `missing`, `invalid`, `unknown_step`, `unreachable`, `loop` or `empty`.",
        "values": [
          "missing",
          "invalid",
          "unknown_step",
          "unreachable",
          "loop",
          "empty"
        ]
      },
      {
        "path": "problems[].step",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The id of the step it is about, or `null` for the trigger and the settings."
      },
      {
        "path": "problems[].field",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The field it is about, such as `subject` or `trigger.event`."
      },
      {
        "path": "problems[].message",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The problem in words."
      },
      {
        "path": "problems[].blocking",
        "depth": 1,
        "type": "boolean",
        "required": true,
        "description": "`true` when it has to be fixed before the automation can be published."
      },
      {
        "path": "stepStats",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "What happened at each step, by step id."
      },
      {
        "path": "stepStats[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the step."
      },
      {
        "path": "stepStats[].entered",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs got to this step."
      },
      {
        "path": "stepStats[].here",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs are waiting at this step now."
      },
      {
        "path": "stepStats[].done",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs went past it."
      },
      {
        "path": "stepStats[].failed",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs failed on it."
      },
      {
        "path": "stepStats[].skipped",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs skipped it."
      },
      {
        "path": "stepStats[].sent",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many emails it sent."
      },
      {
        "path": "stepStats[].delivered",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many of those were delivered."
      },
      {
        "path": "stepStats[].opened",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many were opened."
      },
      {
        "path": "stepStats[].clicked",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many had a link clicked."
      },
      {
        "path": "stepStats[].bounced",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many bounced."
      },
      {
        "path": "stepStats[].complained",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many were marked as spam."
      },
      {
        "path": "stepStats[].yes",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs took its `yes` path."
      },
      {
        "path": "stepStats[].no",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs took its `no` path."
      },
      {
        "path": "backfill",
        "depth": 0,
        "type": "object | null",
        "required": true,
        "description": "How far `automations.backfill` got the last time it entered the people who already qualified, or `null` when it never did."
      },
      {
        "path": "backfill.status",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "`running` while contacts are still being looked at, `done` once all of them were.",
        "values": [
          "running",
          "done"
        ]
      },
      {
        "path": "backfill.checked",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many contacts were looked at so far."
      },
      {
        "path": "backfill.entered",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many of them entered the automation."
      },
      {
        "path": "backfill.total",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many contacts there are to look at, as last counted."
      },
      {
        "path": "backfill.startedAt",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When it started."
      },
      {
        "path": "backfill.finishedAt",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "When it ended, or `null` while it runs."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_AUTOMATIONS_RESUME,
    "call": "resume",
    "scope": "automations:write",
    "alsoNeeds": null,
    "tool": "automations_resume",
    "command": "opensend automations resume",
    "sdk": true,
    "signedIn": false,
    "namespace": "automations",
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
        "type": "\"automation\"",
        "required": true,
        "description": "Always `automation`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the automation."
      },
      {
        "path": "name",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The name of the automation."
      },
      {
        "path": "description",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "A sentence about what it is for. Empty when none was given."
      },
      {
        "path": "status",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "`draft` until it is published, `active` while people can enter, `paused` when it is held.",
        "values": [
          "draft",
          "active",
          "paused"
        ]
      },
      {
        "path": "pausedReason",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "Why it is paused: `manual` when a person paused it, what stopped working (`sender`, `template`, `audience`, `webhook`, or `model` when no model is connected for an AI step), or `limit` when the plan has no emails left this month, which ends by itself once the month has turned, the plan is larger or an open invoice for extra emails is paid. `null` while it is not paused.",
        "values": [
          "manual",
          "sender",
          "template",
          "audience",
          "webhook",
          "limit",
          "model"
        ]
      },
      {
        "path": "pausedDetail",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "More about why it is paused. Empty when a person paused it."
      },
      {
        "path": "trigger",
        "depth": 0,
        "type": "object",
        "required": true,
        "description": "What starts a run, in the copy you edit."
      },
      {
        "path": "trigger.kind",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What starts a run: `event` (an event you send, or a built-in one), `schedule` (a time that repeats, for everyone in an audience), `date` (a date on each contact) or `manual` (only when you enrol someone).",
        "values": [
          "event",
          "schedule",
          "date",
          "manual"
        ]
      },
      {
        "path": "trigger.event",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `event`: the name of the event, such as `order.paid`. The built-in names are `contact.created`, `contact.updated`, `contact.subscribed`, `contact.unsubscribed`, `contact.joined`, `contact.left`, `email.delivered`, `email.opened`, `email.clicked`, `email.bounced`, `email.complained` and `email.received`."
      },
      {
        "path": "trigger.audienceId",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "The audience the automation is for. Needed for `schedule` and `date`. For `event` it limits the automation to contacts of that audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "trigger.match",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "`all` when every condition has to hold, `any` when one is enough. Without it, all.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "trigger.conditions",
        "depth": 1,
        "type": "object[]",
        "required": false,
        "description": "For `event`: tests the event and the person have to pass to start a run. Only `data`, `contact`, `audience`, `subscribed` and `group` tests can be used here.",
        "note": "Up to 10 items."
      },
      {
        "path": "trigger.conditions[].kind",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "trigger.conditions[].field",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "trigger.conditions[].operator",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "trigger.conditions[].value",
        "depth": 2,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "trigger.conditions[].step",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "trigger.conditions[].status",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "trigger.conditions[].event",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "trigger.conditions[].withinDays",
        "depth": 2,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "trigger.conditions[].audienceId",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "trigger.conditions[].not",
        "depth": 2,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "trigger.conditions[].match",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `group`: `all` when every test inside has to hold, `any` when one is enough.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "trigger.conditions[].conditions",
        "depth": 2,
        "type": "object[]",
        "required": false,
        "description": "For `group`: the tests inside it.",
        "note": "Up to 10 items."
      },
      {
        "path": "trigger.conditions[].conditions[].kind",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "trigger.conditions[].conditions[].field",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "trigger.conditions[].conditions[].operator",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "trigger.conditions[].conditions[].value",
        "depth": 3,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "trigger.conditions[].conditions[].step",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "trigger.conditions[].conditions[].status",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "trigger.conditions[].conditions[].event",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "trigger.conditions[].conditions[].withinDays",
        "depth": 3,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "trigger.conditions[].conditions[].audienceId",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "trigger.conditions[].conditions[].not",
        "depth": 3,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "trigger.every",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `schedule`: how often it repeats: `day`, `week` or `month`.",
        "values": [
          "day",
          "week",
          "month"
        ]
      },
      {
        "path": "trigger.time",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `schedule` and `date`: the time of day it starts, as `HH:MM` in the time zone of the automation."
      },
      {
        "path": "trigger.days",
        "depth": 1,
        "type": "string[]",
        "required": false,
        "description": "For a weekly `schedule`: the days it runs on, such as `[\"mon\", \"thu\"]`.",
        "values": [
          "sun",
          "mon",
          "tue",
          "wed",
          "thu",
          "fri",
          "sat"
        ],
        "note": "Up to 7 items."
      },
      {
        "path": "trigger.dayOfMonth",
        "depth": 1,
        "type": "integer",
        "required": false,
        "description": "For a monthly `schedule`: the day of the month, from 1 to 28."
      },
      {
        "path": "trigger.property",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `date`: the contact property that holds the date, such as `trial_ends_at`."
      },
      {
        "path": "trigger.offsetDays",
        "depth": 1,
        "type": "integer",
        "required": false,
        "description": "For `date`: how many days after the date to start. A negative number starts before it.",
        "note": "From -365 to 365."
      },
      {
        "path": "trigger.yearly",
        "depth": 1,
        "type": "boolean",
        "required": false,
        "description": "For `date`: `true` to start every year on that day, as for a birthday."
      },
      {
        "path": "settings",
        "depth": 0,
        "type": "object",
        "required": true,
        "description": "The rules of the automation, in the copy you edit."
      },
      {
        "path": "settings.timezone",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The time zone its times are read in, such as `Europe/London`.",
        "note": "Up to 120 characters."
      },
      {
        "path": "settings.reentry",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "Whether a person can go through it again: `once` (never), `after_exit` (when they are not in it any more) or `always` (every time, even while they are in it).",
        "values": [
          "once",
          "after_exit",
          "always"
        ]
      },
      {
        "path": "settings.reentryAfterDays",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "With `after_exit`: how many days have to pass after a run ends. 0 for none.",
        "note": "From 0 to 365."
      },
      {
        "path": "settings.window",
        "depth": 1,
        "type": "object | null",
        "required": true,
        "description": "The sending hours. An email that is due outside them waits until they open. `null` sends at any time."
      },
      {
        "path": "settings.window.days",
        "depth": 2,
        "type": "string[]",
        "required": true,
        "description": "The days emails may go out on, such as `[\"mon\", \"fri\"]`.",
        "values": [
          "sun",
          "mon",
          "tue",
          "wed",
          "thu",
          "fri",
          "sat"
        ],
        "note": "Up to 7 items."
      },
      {
        "path": "settings.window.from",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "When the sending hours open, as `HH:MM`."
      },
      {
        "path": "settings.window.to",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "When they close, as `HH:MM`."
      },
      {
        "path": "settings.exitOn",
        "depth": 1,
        "type": "string[]",
        "required": true,
        "description": "Events that take a person out of the automation when they arrive.",
        "note": "Up to 10 items."
      },
      {
        "path": "settings.respectUnsubscribes",
        "depth": 1,
        "type": "boolean",
        "required": true,
        "description": "`true` for marketing: triggers do not enter an unsubscribed contact (`automations.enroll` does), a run ends at its next email to the contact once the contact has unsubscribed, and emails to contacts carry the unsubscribe link. `false` for mail that always has to arrive, such as receipts."
      },
      {
        "path": "settings.frequencyCap",
        "depth": 1,
        "type": "object | null",
        "required": true,
        "description": "How many emails one person may get in a stretch of time before an email step of this automation holds back. `null` for no cap."
      },
      {
        "path": "settings.frequencyCap.emails",
        "depth": 2,
        "type": "integer",
        "required": true,
        "description": "How many emails a person may get in the stretch of time, from 1 to 50."
      },
      {
        "path": "settings.frequencyCap.within",
        "depth": 2,
        "type": "integer",
        "required": true,
        "description": "How long the stretch of time is, in `unit`s, up to 365 days.",
        "note": "From 1 to 525,600."
      },
      {
        "path": "settings.frequencyCap.unit",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The unit of `within`: `minutes`, `hours`, `days` or `weeks`.",
        "values": [
          "minutes",
          "hours",
          "days",
          "weeks"
        ]
      },
      {
        "path": "settings.frequencyCap.scope",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "Which emails count: `automation` for the ones this automation sent the person, `workspace` for the ones every automation of the workspace sent them, `all` for every email the workspace sent them, broadcasts and single emails included.",
        "values": [
          "automation",
          "workspace",
          "all"
        ]
      },
      {
        "path": "settings.frequencyCap.action",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What an email over the cap does: `skip` leaves it out and the run goes on, `wait` holds the run until the person is under the cap again.",
        "values": [
          "skip",
          "wait"
        ]
      },
      {
        "path": "settings.timezoneProperty",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The contact property that holds each person's own time zone, such as `timezone` with `Europe/Paris` in it. When it is set, the sending hours, the times and dates of `wait_until` and the time of a schedule or date trigger are read in that zone, or in `timezone` for a person whose zone is missing or unknown. `null` reads every time in `timezone`."
      },
      {
        "path": "stepCount",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "How many steps the copy you edit has."
      },
      {
        "path": "version",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "The number of the published version. 0 when it was never published."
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
        "description": "`true` when the copy you edit differs from the published one."
      },
      {
        "path": "stats",
        "depth": 0,
        "type": "object",
        "required": true,
        "description": "What its runs have done so far."
      },
      {
        "path": "stats.entered",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs have started."
      },
      {
        "path": "stats.active",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs are going on now."
      },
      {
        "path": "stats.completed",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs reached the end of their path."
      },
      {
        "path": "stats.exited",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs left early."
      },
      {
        "path": "stats.failed",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs ended on a step that failed."
      },
      {
        "path": "stats.canceled",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs were cancelled."
      },
      {
        "path": "stats.sent",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many emails its runs sent."
      },
      {
        "path": "stats.lastRunAt",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "When a run last started, or `null`."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the automation was made."
      },
      {
        "path": "updatedAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When it was last changed."
      },
      {
        "path": "steps",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "The steps of the copy you edit. The first one is where a run starts."
      },
      {
        "path": "steps[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "An id for the step, unique in the flow: letters, digits and underscores, starting with a letter."
      },
      {
        "path": "steps[].kind",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What the step does: `send_email`, `delay`, `wait_until`, `wait_for_event`, `condition`, `branch`, `split`, `update_contact`, `delete_contact`, `add_to_audience`, `remove_from_audience`, `webhook`, `send_event`, `ask_ai`, `loop` or `exit`.",
        "values": [
          "send_email",
          "delay",
          "wait_until",
          "wait_for_event",
          "condition",
          "branch",
          "split",
          "update_contact",
          "delete_contact",
          "add_to_audience",
          "remove_from_audience",
          "webhook",
          "send_event",
          "ask_ai",
          "loop",
          "exit"
        ]
      },
      {
        "path": "steps[].name",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "A name of your own for the step.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].next",
        "depth": 1,
        "type": "string | null",
        "required": false,
        "description": "The id of the step that follows, or `null` to end the run here. Without it the step after this one in the list follows. For `loop`: the step that follows once the run has gone back `times` times. `exit` and `delete_contact` always end the run."
      },
      {
        "path": "steps[].yes",
        "depth": 1,
        "type": "string | null",
        "required": false,
        "description": "For `condition`, `split` with `percent` and `wait_for_event`: the step that follows when the condition holds, the person lands in the first share, or the event arrives. `null` ends the run."
      },
      {
        "path": "steps[].no",
        "depth": 1,
        "type": "string | null",
        "required": false,
        "description": "For `condition`, `split` with `percent` and `wait_for_event`: the step that follows otherwise. For `branch`: the step that follows when no path holds. `null` ends the run."
      },
      {
        "path": "steps[].from",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the sender, on a verified domain, such as `Acme <hello@mail.example.com>`. With a template that has a sender it can be left out.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].to",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: another recipient than the person of the run, such as a team address.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].replyTo",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the address replies go to. Without it, the one of the template when it has one, then the default of the workspace.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].subject",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the subject line. `{{name}}` slots are filled in.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].html",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the message as HTML. `{{name}}` slots are filled in.",
        "note": "Up to 200,000 characters."
      },
      {
        "path": "steps[].text",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the message as plain text. With a template it replaces the plain text of the template.",
        "note": "Up to 200,000 characters."
      },
      {
        "path": "steps[].template",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the id or the alias of a published template, in place of `html`. A `subject` or `text` on the step replaces the one of the template. Not with `design`.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].design",
        "depth": 1,
        "type": "object",
        "required": false,
        "description": "For `send_email`: the message built from blocks, when the step has one."
      },
      {
        "path": "steps[].design.preview",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The line a mail app shows beside the subject before the message is opened. `{{NAME}}` marks a variable."
      },
      {
        "path": "steps[].design.style",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS for the whole message, by property name. A background colour fills the page, a `maxWidth` centres the content, and `fontFamily`, `fontSize` and `lineHeight` are what text gets unless a block sets its own."
      },
      {
        "path": "steps[].design.dark",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "Colours for the whole message for a reader in dark mode, by property name: `backgroundColor` fills the page, and `color` and `borderColor` go to the content. It takes: color, backgroundColor, borderColor."
      },
      {
        "path": "steps[].design.fonts",
        "depth": 2,
        "type": "object[]",
        "required": false,
        "description": "Fonts the message loads from an address of your own, 4 at most. A block or the page uses one by naming its `family` in `fontFamily`, and gets its `fallback` added for the mail apps that load no web fonts."
      },
      {
        "path": "steps[].design.fonts[].family",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "The name of the font, such as `Inter`. A block or the page uses the font by naming it in `fontFamily`."
      },
      {
        "path": "steps[].design.fonts[].fallback",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "The fonts to use where this one does not load, the one you want most first, such as `Helvetica, Arial, sans-serif`. Pick fonts every device has."
      },
      {
        "path": "steps[].design.fonts[].url",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "The full `https` address of the font file: one this service serves, from an upload or one of the fonts it hosts, or one on your own domain or a CDN, which is copied here before mail links it. It cannot be a variable."
      },
      {
        "path": "steps[].design.fonts[].format",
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
        "path": "steps[].design.fonts[].weight",
        "depth": 3,
        "type": "number | string",
        "required": false,
        "description": "The weight this file holds: a number from 100 to 900 in hundreds, `normal` or `bold`, or for a variable font the lightest and the heaviest it draws, such as `100 900`. Without it, 400."
      },
      {
        "path": "steps[].design.fonts[].style",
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
        "path": "steps[].design.css",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "CSS of your own for the whole message, up to 20000 characters. It goes into the head after the rules the design makes, and reaches a block by its `className`. A rule that has to beat the style a block carries needs `!important`. `</style`, `@import`, `expression(`, `javascript:`, `behavior:`, `-moz-binding` are refused."
      },
      {
        "path": "steps[].design.body",
        "depth": 2,
        "type": "object[]",
        "required": true,
        "description": "The blocks of the message, from top to bottom. A design holds 500 blocks at most, counting the ones inside others, and they sit 8 deep at most."
      },
      {
        "path": "steps[].design.body[].kind",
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
        "path": "steps[].design.body[].id",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "The id of the block. No other block of the design has it."
      },
      {
        "path": "steps[].design.body[].style",
        "depth": 3,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS for the block, by property name, such as `{ \"fontSize\": \"16px\", \"color\": \"#111111\" }`. Only properties that work in mail are taken."
      },
      {
        "path": "steps[].design.body[].align",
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
        "path": "steps[].design.body[].className",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "Class names for the block, one or several with one space between them, such as `hero wide`, 200 characters at most. The `css` of the design reaches the block by them. A name cannot start with `r-`."
      },
      {
        "path": "steps[].design.body[].only",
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
        "path": "steps[].design.body[].phone",
        "depth": 3,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS that takes the place of the style of the block on a phone, a screen up to 600 pixels wide, by property name, such as `{ \"fontSize\": \"14px\", \"padding\": \"12px\" }`. It takes: fontSize, lineHeight, textAlign, padding, paddingTop, paddingRight, paddingBottom, paddingLeft, margin, marginTop, marginRight, marginBottom, marginLeft, width, maxWidth, height."
      },
      {
        "path": "steps[].design.body[].dark",
        "depth": 3,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "Colours that take the place of the ones of the block for a reader in dark mode, by property name, such as `{ \"color\": \"#f4f4f5\" }`. It takes: color, backgroundColor, borderColor."
      },
      {
        "path": "steps[].design.body[].text",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "The words of a block that holds text, up to 20000 characters. `{{NAME}}` marks a variable. A `Markdown` block takes Markdown here, a `CodeBlock` takes the code and an `Html` block takes its HTML, up to 60000 characters."
      },
      {
        "path": "steps[].design.body[].children",
        "depth": 3,
        "type": "unknown[]",
        "required": false,
        "description": "The blocks inside a `Section`, a `Row`, a `Column` or a `Container`, each shaped like a block of `body`. A `Row` takes `Column` blocks only, and a `Column` sits in a `Row` only."
      },
      {
        "path": "steps[].design.body[].href",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "Where a `Button` or a `Link` leads: a full address, or one variable as the whole value, such as `{{URL}}`."
      },
      {
        "path": "steps[].design.body[].target",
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
        "path": "steps[].design.body[].src",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "The address of the picture of an `Img`: a full address, or one variable as the whole value."
      },
      {
        "path": "steps[].design.body[].alt",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "What the picture of an `Img` shows, in words, for someone who cannot see it."
      },
      {
        "path": "steps[].design.body[].width",
        "depth": 3,
        "type": "string | number",
        "required": false,
        "description": "The width of an `Img` or a `Column`: a number of pixels, or a length such as `50%`."
      },
      {
        "path": "steps[].design.body[].height",
        "depth": 3,
        "type": "string | number",
        "required": false,
        "description": "The height of an `Img`: a number of pixels, or a length."
      },
      {
        "path": "steps[].design.body[].valign",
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
        "path": "steps[].design.body[].as",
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
        "path": "steps[].design.body[].language",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "The language of a `CodeBlock`, such as `typescript` or `bash`. One it does not know is shown as plain text."
      },
      {
        "path": "steps[].design.body[].theme",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "The colours of a `CodeBlock`: `oneDark`, `oneLight`, `dracula`, `nord`, `vscDarkPlus`, `vs`, `ghcolors` or `materialLight`. Without it, or with a name it does not know, `oneDark`."
      },
      {
        "path": "steps[].design.body[].lineNumbers",
        "depth": 3,
        "type": "boolean",
        "required": false,
        "description": "Whether a `CodeBlock` numbers its lines."
      },
      {
        "path": "steps[].design.body[].stack",
        "depth": 3,
        "type": "boolean",
        "required": false,
        "description": "`true` puts the columns of a `Row` under each other on a phone. Only a `Row` takes it."
      },
      {
        "path": "steps[].variables",
        "depth": 1,
        "type": "Record<string, string>",
        "required": false,
        "description": "For `send_email`: values for `{{name}}` slots, by name. A value can hold slots of its own. A slot that nothing fills takes the default of the template, then the fallback of the contact property of that name. A slot still empty after that fails the run with `missing_variable`."
      },
      {
        "path": "steps[].topicId",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the id of a topic to send the email on. A person who does not get the topic is skipped at this step and the run goes on, an address that is no contact follows the default of the topic, and the unsubscribe link takes the reader out of that topic only. It is not applied when the step has `to`, or in a test run.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].amount",
        "depth": 1,
        "type": "integer",
        "required": false,
        "description": "For `delay`: how long to wait. For `wait_for_event`: how long to wait for the event before the `no` path is taken, 365 days without it. For `wait_until` with a `date`: how long before or after the date to go on. It can be at most 365 days.",
        "note": "From 1 to 525,600."
      },
      {
        "path": "steps[].unit",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "The unit of `amount`: `minutes`, `hours`, `days` or `weeks`.",
        "values": [
          "minutes",
          "hours",
          "days",
          "weeks"
        ]
      },
      {
        "path": "steps[].time",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `wait_until`: the time of day to go on at, as `HH:MM` in the time zone of the automation. With a `date` that has no time, the time on that day."
      },
      {
        "path": "steps[].date",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `wait_until`: a date to wait for, in place of a time of day. An ISO 8601 date or time such as `2026-12-24` or `2026-12-24T18:00:00Z`, a Unix time, or a slot that holds one, such as `{{starts_at}}`. A date that has passed lets the run go on at once. A date more than 365 days away, or one that cannot be read, fails the run.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].before",
        "depth": 1,
        "type": "boolean",
        "required": false,
        "description": "For `wait_until` with a `date` and an `amount`: `true` to go on that long before the date, such as a day before. Without it, that long after."
      },
      {
        "path": "steps[].days",
        "depth": 1,
        "type": "string[]",
        "required": false,
        "description": "For `wait_until`: the days of the week it may go on, such as `[\"mon\", \"tue\"]`. Without it, any day.",
        "values": [
          "sun",
          "mon",
          "tue",
          "wed",
          "thu",
          "fri",
          "sat"
        ],
        "note": "Up to 7 items."
      },
      {
        "path": "steps[].event",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `wait_for_event`: the name of the event to wait for. For `send_event`: the name of the event to send, one of your own."
      },
      {
        "path": "steps[].match",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "`all` when every condition has to hold, `any` when one is enough. Without it, all.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "steps[].conditions",
        "depth": 1,
        "type": "object[]",
        "required": false,
        "description": "For `condition`: the tests. For `wait_for_event`: tests the event has to pass, where `data` reads the event that arrives.",
        "note": "Up to 10 items."
      },
      {
        "path": "steps[].conditions[].kind",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "steps[].conditions[].field",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].conditions[].operator",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "steps[].conditions[].value",
        "depth": 2,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].conditions[].step",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "steps[].conditions[].status",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "steps[].conditions[].event",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "steps[].conditions[].withinDays",
        "depth": 2,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "steps[].conditions[].audienceId",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].conditions[].not",
        "depth": 2,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "steps[].conditions[].match",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `group`: `all` when every test inside has to hold, `any` when one is enough.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "steps[].conditions[].conditions",
        "depth": 2,
        "type": "object[]",
        "required": false,
        "description": "For `group`: the tests inside it.",
        "note": "Up to 10 items."
      },
      {
        "path": "steps[].conditions[].conditions[].kind",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "steps[].conditions[].conditions[].field",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].conditions[].conditions[].operator",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "steps[].conditions[].conditions[].value",
        "depth": 3,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].conditions[].conditions[].step",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "steps[].conditions[].conditions[].status",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "steps[].conditions[].conditions[].event",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "steps[].conditions[].conditions[].withinDays",
        "depth": 3,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "steps[].conditions[].conditions[].audienceId",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].conditions[].conditions[].not",
        "depth": 3,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "steps[].branches",
        "depth": 1,
        "type": "object[]",
        "required": false,
        "description": "For `branch`: two to eight paths, tested in order. A run takes the first one whose conditions hold, and the `no` path when none does.",
        "note": "Up to 8 items."
      },
      {
        "path": "steps[].branches[].name",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What the path is called. It shows on the canvas and in the run.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].branches[].match",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "`all` when every condition has to hold, `any` when one is enough. Without it, all.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "steps[].branches[].conditions",
        "depth": 2,
        "type": "object[]",
        "required": false,
        "description": "The tests a run has to pass to take this path, as on a `condition` step.",
        "note": "Up to 10 items."
      },
      {
        "path": "steps[].branches[].conditions[].kind",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].field",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].branches[].conditions[].operator",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].value",
        "depth": 3,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].branches[].conditions[].step",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "steps[].branches[].conditions[].status",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].event",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "steps[].branches[].conditions[].withinDays",
        "depth": 3,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "steps[].branches[].conditions[].audienceId",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].branches[].conditions[].not",
        "depth": 3,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "steps[].branches[].conditions[].match",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `group`: `all` when every test inside has to hold, `any` when one is enough.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].conditions",
        "depth": 3,
        "type": "object[]",
        "required": false,
        "description": "For `group`: the tests inside it.",
        "note": "Up to 10 items."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].kind",
        "depth": 4,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].field",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].operator",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].value",
        "depth": 4,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].step",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].status",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].event",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].withinDays",
        "depth": 4,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].audienceId",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].not",
        "depth": 4,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "steps[].branches[].to",
        "depth": 2,
        "type": "string | null",
        "required": false,
        "description": "The id of the step that follows when this path is taken. `null` ends the run."
      },
      {
        "path": "steps[].percent",
        "depth": 1,
        "type": "integer",
        "required": false,
        "description": "For `split` into two: the share of people, in percent, who take the `yes` path. The rest take `no`. Leave it out with `shares`.",
        "note": "From 1 to 99."
      },
      {
        "path": "steps[].shares",
        "depth": 1,
        "type": "object[]",
        "required": false,
        "description": "For `split` into more than two: two to eight shares, each with a name, a percent and the step it leads to, adding up to 100. A run that comes back to the split takes the same share, and a new run draws again. In place of `percent`, `yes` and `no`.",
        "note": "Up to 8 items."
      },
      {
        "path": "steps[].shares[].name",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What the share is called. It shows on the canvas and in the run.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].shares[].percent",
        "depth": 2,
        "type": "integer",
        "required": true,
        "description": "The part of the people who take this share, in percent. The shares add up to 100.",
        "note": "From 1 to 99."
      },
      {
        "path": "steps[].shares[].to",
        "depth": 2,
        "type": "string | null",
        "required": false,
        "description": "The id of the step that follows for this share. `null` ends the run."
      },
      {
        "path": "steps[].back",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `loop`: the id of an earlier step to go back to. Every way from it back to the loop has to pass a wait (`delay`, `wait_for_event`, or `wait_until` with a time of day)."
      },
      {
        "path": "steps[].times",
        "depth": 1,
        "type": "integer",
        "required": false,
        "description": "For `loop`: how many times a run goes back, from 1 to 100. After that it goes on to `next`, and the count starts again the next time the run reaches the loop."
      },
      {
        "path": "steps[].prompt",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `ask_ai`: what to ask the model. `{{name}}` slots are filled from the run, as in an email. The model sees this text and nothing else. A workspace asks the model at most 500 times a day, 20 on the free plan, tests included, and after that the step waits until midnight UTC, or fails in a test.",
        "note": "Up to 4,000 characters."
      },
      {
        "path": "steps[].save",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `ask_ai`: the name the answer is saved under in the data of the run, such as `opening_line`. Later steps use it as `{{opening_line}}`, and a condition reads it as data."
      },
      {
        "path": "steps[].choices",
        "depth": 1,
        "type": "string[]",
        "required": false,
        "description": "For `ask_ai`: two to eight answers the model has to choose from, such as `[\"billing\", \"support\", \"sales\"]`. The choice is saved as written here, or as an empty value when the model picks none of them, so a `branch` after it can follow it.",
        "note": "Up to 8 items."
      },
      {
        "path": "steps[].model",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `ask_ai`: which model answers. `standard` is the model of the assistant, `fast` a smaller one that answers sooner, for short answers and choices. Without it, `standard`.",
        "values": [
          "standard",
          "fast"
        ]
      },
      {
        "path": "steps[].firstName",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `update_contact`: a new first name.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].lastName",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `update_contact`: a new last name.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].properties",
        "depth": 1,
        "type": "Record<string, string | number | boolean | null>",
        "required": false,
        "description": "For `update_contact`: properties to set, by name. `null` removes one. Text can hold `{{name}}` slots."
      },
      {
        "path": "steps[].subscription",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `update_contact`: `subscribed` or `unsubscribed`.",
        "values": [
          "subscribed",
          "unsubscribed"
        ]
      },
      {
        "path": "steps[].audienceId",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `add_to_audience` and `remove_from_audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].webhookId",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `webhook`: the id of the webhook that gets an `automation.step` event.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].data",
        "depth": 1,
        "type": "Record<string, string | number | boolean>",
        "required": false,
        "description": "For `send_event`: values that go with the event, by name. Text can hold `{{name}}` slots."
      },
      {
        "path": "problems",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "What is missing or wrong in the copy you edit. Senders, templates, webhooks, audiences and the model of `ask_ai` steps are checked only when you publish or test, so a copy with no problems listed can still be refused."
      },
      {
        "path": "problems[].code",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What kind of problem it is: `missing`, `invalid`, `unknown_step`, `unreachable`, `loop` or `empty`.",
        "values": [
          "missing",
          "invalid",
          "unknown_step",
          "unreachable",
          "loop",
          "empty"
        ]
      },
      {
        "path": "problems[].step",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The id of the step it is about, or `null` for the trigger and the settings."
      },
      {
        "path": "problems[].field",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The field it is about, such as `subject` or `trigger.event`."
      },
      {
        "path": "problems[].message",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The problem in words."
      },
      {
        "path": "problems[].blocking",
        "depth": 1,
        "type": "boolean",
        "required": true,
        "description": "`true` when it has to be fixed before the automation can be published."
      },
      {
        "path": "stepStats",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "What happened at each step, by step id."
      },
      {
        "path": "stepStats[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the step."
      },
      {
        "path": "stepStats[].entered",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs got to this step."
      },
      {
        "path": "stepStats[].here",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs are waiting at this step now."
      },
      {
        "path": "stepStats[].done",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs went past it."
      },
      {
        "path": "stepStats[].failed",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs failed on it."
      },
      {
        "path": "stepStats[].skipped",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs skipped it."
      },
      {
        "path": "stepStats[].sent",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many emails it sent."
      },
      {
        "path": "stepStats[].delivered",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many of those were delivered."
      },
      {
        "path": "stepStats[].opened",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many were opened."
      },
      {
        "path": "stepStats[].clicked",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many had a link clicked."
      },
      {
        "path": "stepStats[].bounced",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many bounced."
      },
      {
        "path": "stepStats[].complained",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many were marked as spam."
      },
      {
        "path": "stepStats[].yes",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs took its `yes` path."
      },
      {
        "path": "stepStats[].no",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs took its `no` path."
      },
      {
        "path": "backfill",
        "depth": 0,
        "type": "object | null",
        "required": true,
        "description": "How far `automations.backfill` got the last time it entered the people who already qualified, or `null` when it never did."
      },
      {
        "path": "backfill.status",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "`running` while contacts are still being looked at, `done` once all of them were.",
        "values": [
          "running",
          "done"
        ]
      },
      {
        "path": "backfill.checked",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many contacts were looked at so far."
      },
      {
        "path": "backfill.entered",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many of them entered the automation."
      },
      {
        "path": "backfill.total",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many contacts there are to look at, as last counted."
      },
      {
        "path": "backfill.startedAt",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When it started."
      },
      {
        "path": "backfill.finishedAt",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "When it ended, or `null` while it runs."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_AUTOMATIONS_TEST,
    "call": "test",
    "scope": "automations:write",
    "alsoNeeds": null,
    "tool": "automations_test",
    "command": "opensend automations test",
    "sdk": true,
    "signedIn": false,
    "namespace": "automations",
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
        "path": "email",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The address the test runs for, as the person of the run. Its emails go there, except those of a step with `to`.",
        "note": "Up to 120 characters."
      },
      {
        "path": "data",
        "depth": 0,
        "type": "Record<string, unknown>",
        "required": false,
        "description": "Data to run it with, as an event would carry."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"automation_run\"",
        "required": true,
        "description": "Always `automation_run`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the run."
      },
      {
        "path": "automationId",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the automation."
      },
      {
        "path": "version",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "The version of the automation the run follows. A test run follows the copy you edit, and this is the version published when it ran, 0 when there was none."
      },
      {
        "path": "email",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The address of the person."
      },
      {
        "path": "contactId",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The id of their contact, or `null` for a bare address."
      },
      {
        "path": "status",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "Where the run stands: `running`, `waiting`, `completed`, `exited`, `failed` or `canceled`.",
        "values": [
          "running",
          "waiting",
          "completed",
          "exited",
          "failed",
          "canceled"
        ]
      },
      {
        "path": "stepId",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The id of the step it is at, or `null` once it has ended."
      },
      {
        "path": "source",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "What started it: the name of the event, or `schedule`, `date`, `manual`, `test`, or `backfill` for a person who already fit the trigger when `automations.backfill` took them in."
      },
      {
        "path": "test",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "`true` for a test run."
      },
      {
        "path": "reason",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "Why it ended before the end of its path, or `null`.",
        "values": [
          "exit_step",
          "goal",
          "unsubscribed",
          "contact_deleted",
          "automation_deleted",
          "automation_stopped",
          "missing_variable",
          "send_refused",
          "step_failed",
          "canceled"
        ]
      },
      {
        "path": "detail",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "More about how it ended. Empty while it is going on."
      },
      {
        "path": "wakeAt",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "When a waiting run goes on, or `null`."
      },
      {
        "path": "startedAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the run started."
      },
      {
        "path": "finishedAt",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "When it ended, or `null`."
      },
      {
        "path": "data",
        "depth": 0,
        "type": "Record<string, unknown>",
        "required": true,
        "description": "The data of what started it, with the answers its `ask_ai` steps saved."
      },
      {
        "path": "steps",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "What each step did, oldest first."
      },
      {
        "path": "steps[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the step."
      },
      {
        "path": "steps[].kind",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What the step does.",
        "values": [
          "send_email",
          "delay",
          "wait_until",
          "wait_for_event",
          "condition",
          "branch",
          "split",
          "update_contact",
          "delete_contact",
          "add_to_audience",
          "remove_from_audience",
          "webhook",
          "send_event",
          "ask_ai",
          "loop",
          "exit"
        ]
      },
      {
        "path": "steps[].name",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name of the step."
      },
      {
        "path": "steps[].outcome",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What happened: `sent`, `done`, `waiting`, `waited`, `yes`, `no`, `skipped` or `failed`.",
        "values": [
          "sent",
          "done",
          "waiting",
          "waited",
          "yes",
          "no",
          "skipped",
          "failed"
        ]
      },
      {
        "path": "steps[].detail",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "More about it, such as why it failed. Often empty."
      },
      {
        "path": "steps[].emailId",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The id of the email it sent, or `null`."
      },
      {
        "path": "steps[].at",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When it happened."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_AUTOMATIONS_ENROLL,
    "call": "enroll",
    "scope": "automations:write",
    "alsoNeeds": null,
    "tool": "automations_enroll",
    "command": "opensend automations enroll",
    "sdk": true,
    "signedIn": false,
    "namespace": "automations",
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
        "path": "email",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The address of the person. Give this or `contactId`.",
        "note": "Up to 120 characters."
      },
      {
        "path": "contactId",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The id of a contact. Give this or `email`.",
        "note": "Up to 64 characters."
      },
      {
        "path": "data",
        "depth": 0,
        "type": "Record<string, unknown>",
        "required": false,
        "description": "Data for the run, as an event would carry. Its values fill `{{name}}` slots."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"automation_run\"",
        "required": true,
        "description": "Always `automation_run`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the run."
      },
      {
        "path": "automationId",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the automation."
      },
      {
        "path": "version",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "The version of the automation the run follows. A test run follows the copy you edit, and this is the version published when it ran, 0 when there was none."
      },
      {
        "path": "email",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The address of the person."
      },
      {
        "path": "contactId",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The id of their contact, or `null` for a bare address."
      },
      {
        "path": "status",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "Where the run stands: `running`, `waiting`, `completed`, `exited`, `failed` or `canceled`.",
        "values": [
          "running",
          "waiting",
          "completed",
          "exited",
          "failed",
          "canceled"
        ]
      },
      {
        "path": "stepId",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The id of the step it is at, or `null` once it has ended."
      },
      {
        "path": "source",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "What started it: the name of the event, or `schedule`, `date`, `manual`, `test`, or `backfill` for a person who already fit the trigger when `automations.backfill` took them in."
      },
      {
        "path": "test",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "`true` for a test run."
      },
      {
        "path": "reason",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "Why it ended before the end of its path, or `null`.",
        "values": [
          "exit_step",
          "goal",
          "unsubscribed",
          "contact_deleted",
          "automation_deleted",
          "automation_stopped",
          "missing_variable",
          "send_refused",
          "step_failed",
          "canceled"
        ]
      },
      {
        "path": "detail",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "More about how it ended. Empty while it is going on."
      },
      {
        "path": "wakeAt",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "When a waiting run goes on, or `null`."
      },
      {
        "path": "startedAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the run started."
      },
      {
        "path": "finishedAt",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "When it ended, or `null`."
      },
      {
        "path": "data",
        "depth": 0,
        "type": "Record<string, unknown>",
        "required": true,
        "description": "The data of what started it, with the answers its `ask_ai` steps saved."
      },
      {
        "path": "steps",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "What each step did, oldest first."
      },
      {
        "path": "steps[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the step."
      },
      {
        "path": "steps[].kind",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What the step does.",
        "values": [
          "send_email",
          "delay",
          "wait_until",
          "wait_for_event",
          "condition",
          "branch",
          "split",
          "update_contact",
          "delete_contact",
          "add_to_audience",
          "remove_from_audience",
          "webhook",
          "send_event",
          "ask_ai",
          "loop",
          "exit"
        ]
      },
      {
        "path": "steps[].name",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name of the step."
      },
      {
        "path": "steps[].outcome",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What happened: `sent`, `done`, `waiting`, `waited`, `yes`, `no`, `skipped` or `failed`.",
        "values": [
          "sent",
          "done",
          "waiting",
          "waited",
          "yes",
          "no",
          "skipped",
          "failed"
        ]
      },
      {
        "path": "steps[].detail",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "More about it, such as why it failed. Often empty."
      },
      {
        "path": "steps[].emailId",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The id of the email it sent, or `null`."
      },
      {
        "path": "steps[].at",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When it happened."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_AUTOMATIONS_DUPLICATE,
    "call": "duplicate",
    "scope": "automations:write",
    "alsoNeeds": null,
    "tool": "automations_duplicate",
    "command": "opensend automations duplicate",
    "sdk": true,
    "signedIn": false,
    "namespace": "automations",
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
        "type": "\"automation\"",
        "required": true,
        "description": "Always `automation`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the automation."
      },
      {
        "path": "name",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The name of the automation."
      },
      {
        "path": "description",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "A sentence about what it is for. Empty when none was given."
      },
      {
        "path": "status",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "`draft` until it is published, `active` while people can enter, `paused` when it is held.",
        "values": [
          "draft",
          "active",
          "paused"
        ]
      },
      {
        "path": "pausedReason",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "Why it is paused: `manual` when a person paused it, what stopped working (`sender`, `template`, `audience`, `webhook`, or `model` when no model is connected for an AI step), or `limit` when the plan has no emails left this month, which ends by itself once the month has turned, the plan is larger or an open invoice for extra emails is paid. `null` while it is not paused.",
        "values": [
          "manual",
          "sender",
          "template",
          "audience",
          "webhook",
          "limit",
          "model"
        ]
      },
      {
        "path": "pausedDetail",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "More about why it is paused. Empty when a person paused it."
      },
      {
        "path": "trigger",
        "depth": 0,
        "type": "object",
        "required": true,
        "description": "What starts a run, in the copy you edit."
      },
      {
        "path": "trigger.kind",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What starts a run: `event` (an event you send, or a built-in one), `schedule` (a time that repeats, for everyone in an audience), `date` (a date on each contact) or `manual` (only when you enrol someone).",
        "values": [
          "event",
          "schedule",
          "date",
          "manual"
        ]
      },
      {
        "path": "trigger.event",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `event`: the name of the event, such as `order.paid`. The built-in names are `contact.created`, `contact.updated`, `contact.subscribed`, `contact.unsubscribed`, `contact.joined`, `contact.left`, `email.delivered`, `email.opened`, `email.clicked`, `email.bounced`, `email.complained` and `email.received`."
      },
      {
        "path": "trigger.audienceId",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "The audience the automation is for. Needed for `schedule` and `date`. For `event` it limits the automation to contacts of that audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "trigger.match",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "`all` when every condition has to hold, `any` when one is enough. Without it, all.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "trigger.conditions",
        "depth": 1,
        "type": "object[]",
        "required": false,
        "description": "For `event`: tests the event and the person have to pass to start a run. Only `data`, `contact`, `audience`, `subscribed` and `group` tests can be used here.",
        "note": "Up to 10 items."
      },
      {
        "path": "trigger.conditions[].kind",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "trigger.conditions[].field",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "trigger.conditions[].operator",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "trigger.conditions[].value",
        "depth": 2,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "trigger.conditions[].step",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "trigger.conditions[].status",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "trigger.conditions[].event",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "trigger.conditions[].withinDays",
        "depth": 2,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "trigger.conditions[].audienceId",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "trigger.conditions[].not",
        "depth": 2,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "trigger.conditions[].match",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `group`: `all` when every test inside has to hold, `any` when one is enough.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "trigger.conditions[].conditions",
        "depth": 2,
        "type": "object[]",
        "required": false,
        "description": "For `group`: the tests inside it.",
        "note": "Up to 10 items."
      },
      {
        "path": "trigger.conditions[].conditions[].kind",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "trigger.conditions[].conditions[].field",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "trigger.conditions[].conditions[].operator",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "trigger.conditions[].conditions[].value",
        "depth": 3,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "trigger.conditions[].conditions[].step",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "trigger.conditions[].conditions[].status",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "trigger.conditions[].conditions[].event",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "trigger.conditions[].conditions[].withinDays",
        "depth": 3,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "trigger.conditions[].conditions[].audienceId",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "trigger.conditions[].conditions[].not",
        "depth": 3,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "trigger.every",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `schedule`: how often it repeats: `day`, `week` or `month`.",
        "values": [
          "day",
          "week",
          "month"
        ]
      },
      {
        "path": "trigger.time",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `schedule` and `date`: the time of day it starts, as `HH:MM` in the time zone of the automation."
      },
      {
        "path": "trigger.days",
        "depth": 1,
        "type": "string[]",
        "required": false,
        "description": "For a weekly `schedule`: the days it runs on, such as `[\"mon\", \"thu\"]`.",
        "values": [
          "sun",
          "mon",
          "tue",
          "wed",
          "thu",
          "fri",
          "sat"
        ],
        "note": "Up to 7 items."
      },
      {
        "path": "trigger.dayOfMonth",
        "depth": 1,
        "type": "integer",
        "required": false,
        "description": "For a monthly `schedule`: the day of the month, from 1 to 28."
      },
      {
        "path": "trigger.property",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `date`: the contact property that holds the date, such as `trial_ends_at`."
      },
      {
        "path": "trigger.offsetDays",
        "depth": 1,
        "type": "integer",
        "required": false,
        "description": "For `date`: how many days after the date to start. A negative number starts before it.",
        "note": "From -365 to 365."
      },
      {
        "path": "trigger.yearly",
        "depth": 1,
        "type": "boolean",
        "required": false,
        "description": "For `date`: `true` to start every year on that day, as for a birthday."
      },
      {
        "path": "settings",
        "depth": 0,
        "type": "object",
        "required": true,
        "description": "The rules of the automation, in the copy you edit."
      },
      {
        "path": "settings.timezone",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The time zone its times are read in, such as `Europe/London`.",
        "note": "Up to 120 characters."
      },
      {
        "path": "settings.reentry",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "Whether a person can go through it again: `once` (never), `after_exit` (when they are not in it any more) or `always` (every time, even while they are in it).",
        "values": [
          "once",
          "after_exit",
          "always"
        ]
      },
      {
        "path": "settings.reentryAfterDays",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "With `after_exit`: how many days have to pass after a run ends. 0 for none.",
        "note": "From 0 to 365."
      },
      {
        "path": "settings.window",
        "depth": 1,
        "type": "object | null",
        "required": true,
        "description": "The sending hours. An email that is due outside them waits until they open. `null` sends at any time."
      },
      {
        "path": "settings.window.days",
        "depth": 2,
        "type": "string[]",
        "required": true,
        "description": "The days emails may go out on, such as `[\"mon\", \"fri\"]`.",
        "values": [
          "sun",
          "mon",
          "tue",
          "wed",
          "thu",
          "fri",
          "sat"
        ],
        "note": "Up to 7 items."
      },
      {
        "path": "settings.window.from",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "When the sending hours open, as `HH:MM`."
      },
      {
        "path": "settings.window.to",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "When they close, as `HH:MM`."
      },
      {
        "path": "settings.exitOn",
        "depth": 1,
        "type": "string[]",
        "required": true,
        "description": "Events that take a person out of the automation when they arrive.",
        "note": "Up to 10 items."
      },
      {
        "path": "settings.respectUnsubscribes",
        "depth": 1,
        "type": "boolean",
        "required": true,
        "description": "`true` for marketing: triggers do not enter an unsubscribed contact (`automations.enroll` does), a run ends at its next email to the contact once the contact has unsubscribed, and emails to contacts carry the unsubscribe link. `false` for mail that always has to arrive, such as receipts."
      },
      {
        "path": "settings.frequencyCap",
        "depth": 1,
        "type": "object | null",
        "required": true,
        "description": "How many emails one person may get in a stretch of time before an email step of this automation holds back. `null` for no cap."
      },
      {
        "path": "settings.frequencyCap.emails",
        "depth": 2,
        "type": "integer",
        "required": true,
        "description": "How many emails a person may get in the stretch of time, from 1 to 50."
      },
      {
        "path": "settings.frequencyCap.within",
        "depth": 2,
        "type": "integer",
        "required": true,
        "description": "How long the stretch of time is, in `unit`s, up to 365 days.",
        "note": "From 1 to 525,600."
      },
      {
        "path": "settings.frequencyCap.unit",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The unit of `within`: `minutes`, `hours`, `days` or `weeks`.",
        "values": [
          "minutes",
          "hours",
          "days",
          "weeks"
        ]
      },
      {
        "path": "settings.frequencyCap.scope",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "Which emails count: `automation` for the ones this automation sent the person, `workspace` for the ones every automation of the workspace sent them, `all` for every email the workspace sent them, broadcasts and single emails included.",
        "values": [
          "automation",
          "workspace",
          "all"
        ]
      },
      {
        "path": "settings.frequencyCap.action",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What an email over the cap does: `skip` leaves it out and the run goes on, `wait` holds the run until the person is under the cap again.",
        "values": [
          "skip",
          "wait"
        ]
      },
      {
        "path": "settings.timezoneProperty",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The contact property that holds each person's own time zone, such as `timezone` with `Europe/Paris` in it. When it is set, the sending hours, the times and dates of `wait_until` and the time of a schedule or date trigger are read in that zone, or in `timezone` for a person whose zone is missing or unknown. `null` reads every time in `timezone`."
      },
      {
        "path": "stepCount",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "How many steps the copy you edit has."
      },
      {
        "path": "version",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "The number of the published version. 0 when it was never published."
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
        "description": "`true` when the copy you edit differs from the published one."
      },
      {
        "path": "stats",
        "depth": 0,
        "type": "object",
        "required": true,
        "description": "What its runs have done so far."
      },
      {
        "path": "stats.entered",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs have started."
      },
      {
        "path": "stats.active",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs are going on now."
      },
      {
        "path": "stats.completed",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs reached the end of their path."
      },
      {
        "path": "stats.exited",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs left early."
      },
      {
        "path": "stats.failed",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs ended on a step that failed."
      },
      {
        "path": "stats.canceled",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs were cancelled."
      },
      {
        "path": "stats.sent",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many emails its runs sent."
      },
      {
        "path": "stats.lastRunAt",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "When a run last started, or `null`."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the automation was made."
      },
      {
        "path": "updatedAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When it was last changed."
      },
      {
        "path": "steps",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "The steps of the copy you edit. The first one is where a run starts."
      },
      {
        "path": "steps[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "An id for the step, unique in the flow: letters, digits and underscores, starting with a letter."
      },
      {
        "path": "steps[].kind",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What the step does: `send_email`, `delay`, `wait_until`, `wait_for_event`, `condition`, `branch`, `split`, `update_contact`, `delete_contact`, `add_to_audience`, `remove_from_audience`, `webhook`, `send_event`, `ask_ai`, `loop` or `exit`.",
        "values": [
          "send_email",
          "delay",
          "wait_until",
          "wait_for_event",
          "condition",
          "branch",
          "split",
          "update_contact",
          "delete_contact",
          "add_to_audience",
          "remove_from_audience",
          "webhook",
          "send_event",
          "ask_ai",
          "loop",
          "exit"
        ]
      },
      {
        "path": "steps[].name",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "A name of your own for the step.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].next",
        "depth": 1,
        "type": "string | null",
        "required": false,
        "description": "The id of the step that follows, or `null` to end the run here. Without it the step after this one in the list follows. For `loop`: the step that follows once the run has gone back `times` times. `exit` and `delete_contact` always end the run."
      },
      {
        "path": "steps[].yes",
        "depth": 1,
        "type": "string | null",
        "required": false,
        "description": "For `condition`, `split` with `percent` and `wait_for_event`: the step that follows when the condition holds, the person lands in the first share, or the event arrives. `null` ends the run."
      },
      {
        "path": "steps[].no",
        "depth": 1,
        "type": "string | null",
        "required": false,
        "description": "For `condition`, `split` with `percent` and `wait_for_event`: the step that follows otherwise. For `branch`: the step that follows when no path holds. `null` ends the run."
      },
      {
        "path": "steps[].from",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the sender, on a verified domain, such as `Acme <hello@mail.example.com>`. With a template that has a sender it can be left out.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].to",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: another recipient than the person of the run, such as a team address.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].replyTo",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the address replies go to. Without it, the one of the template when it has one, then the default of the workspace.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].subject",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the subject line. `{{name}}` slots are filled in.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].html",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the message as HTML. `{{name}}` slots are filled in.",
        "note": "Up to 200,000 characters."
      },
      {
        "path": "steps[].text",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the message as plain text. With a template it replaces the plain text of the template.",
        "note": "Up to 200,000 characters."
      },
      {
        "path": "steps[].template",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the id or the alias of a published template, in place of `html`. A `subject` or `text` on the step replaces the one of the template. Not with `design`.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].design",
        "depth": 1,
        "type": "object",
        "required": false,
        "description": "For `send_email`: the message built from blocks, when the step has one."
      },
      {
        "path": "steps[].design.preview",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The line a mail app shows beside the subject before the message is opened. `{{NAME}}` marks a variable."
      },
      {
        "path": "steps[].design.style",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS for the whole message, by property name. A background colour fills the page, a `maxWidth` centres the content, and `fontFamily`, `fontSize` and `lineHeight` are what text gets unless a block sets its own."
      },
      {
        "path": "steps[].design.dark",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "Colours for the whole message for a reader in dark mode, by property name: `backgroundColor` fills the page, and `color` and `borderColor` go to the content. It takes: color, backgroundColor, borderColor."
      },
      {
        "path": "steps[].design.fonts",
        "depth": 2,
        "type": "object[]",
        "required": false,
        "description": "Fonts the message loads from an address of your own, 4 at most. A block or the page uses one by naming its `family` in `fontFamily`, and gets its `fallback` added for the mail apps that load no web fonts."
      },
      {
        "path": "steps[].design.fonts[].family",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "The name of the font, such as `Inter`. A block or the page uses the font by naming it in `fontFamily`."
      },
      {
        "path": "steps[].design.fonts[].fallback",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "The fonts to use where this one does not load, the one you want most first, such as `Helvetica, Arial, sans-serif`. Pick fonts every device has."
      },
      {
        "path": "steps[].design.fonts[].url",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "The full `https` address of the font file: one this service serves, from an upload or one of the fonts it hosts, or one on your own domain or a CDN, which is copied here before mail links it. It cannot be a variable."
      },
      {
        "path": "steps[].design.fonts[].format",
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
        "path": "steps[].design.fonts[].weight",
        "depth": 3,
        "type": "number | string",
        "required": false,
        "description": "The weight this file holds: a number from 100 to 900 in hundreds, `normal` or `bold`, or for a variable font the lightest and the heaviest it draws, such as `100 900`. Without it, 400."
      },
      {
        "path": "steps[].design.fonts[].style",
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
        "path": "steps[].design.css",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "CSS of your own for the whole message, up to 20000 characters. It goes into the head after the rules the design makes, and reaches a block by its `className`. A rule that has to beat the style a block carries needs `!important`. `</style`, `@import`, `expression(`, `javascript:`, `behavior:`, `-moz-binding` are refused."
      },
      {
        "path": "steps[].design.body",
        "depth": 2,
        "type": "object[]",
        "required": true,
        "description": "The blocks of the message, from top to bottom. A design holds 500 blocks at most, counting the ones inside others, and they sit 8 deep at most."
      },
      {
        "path": "steps[].design.body[].kind",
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
        "path": "steps[].design.body[].id",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "The id of the block. No other block of the design has it."
      },
      {
        "path": "steps[].design.body[].style",
        "depth": 3,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS for the block, by property name, such as `{ \"fontSize\": \"16px\", \"color\": \"#111111\" }`. Only properties that work in mail are taken."
      },
      {
        "path": "steps[].design.body[].align",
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
        "path": "steps[].design.body[].className",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "Class names for the block, one or several with one space between them, such as `hero wide`, 200 characters at most. The `css` of the design reaches the block by them. A name cannot start with `r-`."
      },
      {
        "path": "steps[].design.body[].only",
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
        "path": "steps[].design.body[].phone",
        "depth": 3,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS that takes the place of the style of the block on a phone, a screen up to 600 pixels wide, by property name, such as `{ \"fontSize\": \"14px\", \"padding\": \"12px\" }`. It takes: fontSize, lineHeight, textAlign, padding, paddingTop, paddingRight, paddingBottom, paddingLeft, margin, marginTop, marginRight, marginBottom, marginLeft, width, maxWidth, height."
      },
      {
        "path": "steps[].design.body[].dark",
        "depth": 3,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "Colours that take the place of the ones of the block for a reader in dark mode, by property name, such as `{ \"color\": \"#f4f4f5\" }`. It takes: color, backgroundColor, borderColor."
      },
      {
        "path": "steps[].design.body[].text",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "The words of a block that holds text, up to 20000 characters. `{{NAME}}` marks a variable. A `Markdown` block takes Markdown here, a `CodeBlock` takes the code and an `Html` block takes its HTML, up to 60000 characters."
      },
      {
        "path": "steps[].design.body[].children",
        "depth": 3,
        "type": "unknown[]",
        "required": false,
        "description": "The blocks inside a `Section`, a `Row`, a `Column` or a `Container`, each shaped like a block of `body`. A `Row` takes `Column` blocks only, and a `Column` sits in a `Row` only."
      },
      {
        "path": "steps[].design.body[].href",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "Where a `Button` or a `Link` leads: a full address, or one variable as the whole value, such as `{{URL}}`."
      },
      {
        "path": "steps[].design.body[].target",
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
        "path": "steps[].design.body[].src",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "The address of the picture of an `Img`: a full address, or one variable as the whole value."
      },
      {
        "path": "steps[].design.body[].alt",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "What the picture of an `Img` shows, in words, for someone who cannot see it."
      },
      {
        "path": "steps[].design.body[].width",
        "depth": 3,
        "type": "string | number",
        "required": false,
        "description": "The width of an `Img` or a `Column`: a number of pixels, or a length such as `50%`."
      },
      {
        "path": "steps[].design.body[].height",
        "depth": 3,
        "type": "string | number",
        "required": false,
        "description": "The height of an `Img`: a number of pixels, or a length."
      },
      {
        "path": "steps[].design.body[].valign",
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
        "path": "steps[].design.body[].as",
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
        "path": "steps[].design.body[].language",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "The language of a `CodeBlock`, such as `typescript` or `bash`. One it does not know is shown as plain text."
      },
      {
        "path": "steps[].design.body[].theme",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "The colours of a `CodeBlock`: `oneDark`, `oneLight`, `dracula`, `nord`, `vscDarkPlus`, `vs`, `ghcolors` or `materialLight`. Without it, or with a name it does not know, `oneDark`."
      },
      {
        "path": "steps[].design.body[].lineNumbers",
        "depth": 3,
        "type": "boolean",
        "required": false,
        "description": "Whether a `CodeBlock` numbers its lines."
      },
      {
        "path": "steps[].design.body[].stack",
        "depth": 3,
        "type": "boolean",
        "required": false,
        "description": "`true` puts the columns of a `Row` under each other on a phone. Only a `Row` takes it."
      },
      {
        "path": "steps[].variables",
        "depth": 1,
        "type": "Record<string, string>",
        "required": false,
        "description": "For `send_email`: values for `{{name}}` slots, by name. A value can hold slots of its own. A slot that nothing fills takes the default of the template, then the fallback of the contact property of that name. A slot still empty after that fails the run with `missing_variable`."
      },
      {
        "path": "steps[].topicId",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the id of a topic to send the email on. A person who does not get the topic is skipped at this step and the run goes on, an address that is no contact follows the default of the topic, and the unsubscribe link takes the reader out of that topic only. It is not applied when the step has `to`, or in a test run.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].amount",
        "depth": 1,
        "type": "integer",
        "required": false,
        "description": "For `delay`: how long to wait. For `wait_for_event`: how long to wait for the event before the `no` path is taken, 365 days without it. For `wait_until` with a `date`: how long before or after the date to go on. It can be at most 365 days.",
        "note": "From 1 to 525,600."
      },
      {
        "path": "steps[].unit",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "The unit of `amount`: `minutes`, `hours`, `days` or `weeks`.",
        "values": [
          "minutes",
          "hours",
          "days",
          "weeks"
        ]
      },
      {
        "path": "steps[].time",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `wait_until`: the time of day to go on at, as `HH:MM` in the time zone of the automation. With a `date` that has no time, the time on that day."
      },
      {
        "path": "steps[].date",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `wait_until`: a date to wait for, in place of a time of day. An ISO 8601 date or time such as `2026-12-24` or `2026-12-24T18:00:00Z`, a Unix time, or a slot that holds one, such as `{{starts_at}}`. A date that has passed lets the run go on at once. A date more than 365 days away, or one that cannot be read, fails the run.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].before",
        "depth": 1,
        "type": "boolean",
        "required": false,
        "description": "For `wait_until` with a `date` and an `amount`: `true` to go on that long before the date, such as a day before. Without it, that long after."
      },
      {
        "path": "steps[].days",
        "depth": 1,
        "type": "string[]",
        "required": false,
        "description": "For `wait_until`: the days of the week it may go on, such as `[\"mon\", \"tue\"]`. Without it, any day.",
        "values": [
          "sun",
          "mon",
          "tue",
          "wed",
          "thu",
          "fri",
          "sat"
        ],
        "note": "Up to 7 items."
      },
      {
        "path": "steps[].event",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `wait_for_event`: the name of the event to wait for. For `send_event`: the name of the event to send, one of your own."
      },
      {
        "path": "steps[].match",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "`all` when every condition has to hold, `any` when one is enough. Without it, all.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "steps[].conditions",
        "depth": 1,
        "type": "object[]",
        "required": false,
        "description": "For `condition`: the tests. For `wait_for_event`: tests the event has to pass, where `data` reads the event that arrives.",
        "note": "Up to 10 items."
      },
      {
        "path": "steps[].conditions[].kind",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "steps[].conditions[].field",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].conditions[].operator",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "steps[].conditions[].value",
        "depth": 2,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].conditions[].step",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "steps[].conditions[].status",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "steps[].conditions[].event",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "steps[].conditions[].withinDays",
        "depth": 2,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "steps[].conditions[].audienceId",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].conditions[].not",
        "depth": 2,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "steps[].conditions[].match",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `group`: `all` when every test inside has to hold, `any` when one is enough.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "steps[].conditions[].conditions",
        "depth": 2,
        "type": "object[]",
        "required": false,
        "description": "For `group`: the tests inside it.",
        "note": "Up to 10 items."
      },
      {
        "path": "steps[].conditions[].conditions[].kind",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "steps[].conditions[].conditions[].field",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].conditions[].conditions[].operator",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "steps[].conditions[].conditions[].value",
        "depth": 3,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].conditions[].conditions[].step",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "steps[].conditions[].conditions[].status",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "steps[].conditions[].conditions[].event",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "steps[].conditions[].conditions[].withinDays",
        "depth": 3,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "steps[].conditions[].conditions[].audienceId",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].conditions[].conditions[].not",
        "depth": 3,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "steps[].branches",
        "depth": 1,
        "type": "object[]",
        "required": false,
        "description": "For `branch`: two to eight paths, tested in order. A run takes the first one whose conditions hold, and the `no` path when none does.",
        "note": "Up to 8 items."
      },
      {
        "path": "steps[].branches[].name",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What the path is called. It shows on the canvas and in the run.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].branches[].match",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "`all` when every condition has to hold, `any` when one is enough. Without it, all.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "steps[].branches[].conditions",
        "depth": 2,
        "type": "object[]",
        "required": false,
        "description": "The tests a run has to pass to take this path, as on a `condition` step.",
        "note": "Up to 10 items."
      },
      {
        "path": "steps[].branches[].conditions[].kind",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].field",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].branches[].conditions[].operator",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].value",
        "depth": 3,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].branches[].conditions[].step",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "steps[].branches[].conditions[].status",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].event",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "steps[].branches[].conditions[].withinDays",
        "depth": 3,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "steps[].branches[].conditions[].audienceId",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].branches[].conditions[].not",
        "depth": 3,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "steps[].branches[].conditions[].match",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `group`: `all` when every test inside has to hold, `any` when one is enough.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].conditions",
        "depth": 3,
        "type": "object[]",
        "required": false,
        "description": "For `group`: the tests inside it.",
        "note": "Up to 10 items."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].kind",
        "depth": 4,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].field",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].operator",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].value",
        "depth": 4,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].step",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].status",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].event",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].withinDays",
        "depth": 4,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].audienceId",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].not",
        "depth": 4,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "steps[].branches[].to",
        "depth": 2,
        "type": "string | null",
        "required": false,
        "description": "The id of the step that follows when this path is taken. `null` ends the run."
      },
      {
        "path": "steps[].percent",
        "depth": 1,
        "type": "integer",
        "required": false,
        "description": "For `split` into two: the share of people, in percent, who take the `yes` path. The rest take `no`. Leave it out with `shares`.",
        "note": "From 1 to 99."
      },
      {
        "path": "steps[].shares",
        "depth": 1,
        "type": "object[]",
        "required": false,
        "description": "For `split` into more than two: two to eight shares, each with a name, a percent and the step it leads to, adding up to 100. A run that comes back to the split takes the same share, and a new run draws again. In place of `percent`, `yes` and `no`.",
        "note": "Up to 8 items."
      },
      {
        "path": "steps[].shares[].name",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What the share is called. It shows on the canvas and in the run.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].shares[].percent",
        "depth": 2,
        "type": "integer",
        "required": true,
        "description": "The part of the people who take this share, in percent. The shares add up to 100.",
        "note": "From 1 to 99."
      },
      {
        "path": "steps[].shares[].to",
        "depth": 2,
        "type": "string | null",
        "required": false,
        "description": "The id of the step that follows for this share. `null` ends the run."
      },
      {
        "path": "steps[].back",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `loop`: the id of an earlier step to go back to. Every way from it back to the loop has to pass a wait (`delay`, `wait_for_event`, or `wait_until` with a time of day)."
      },
      {
        "path": "steps[].times",
        "depth": 1,
        "type": "integer",
        "required": false,
        "description": "For `loop`: how many times a run goes back, from 1 to 100. After that it goes on to `next`, and the count starts again the next time the run reaches the loop."
      },
      {
        "path": "steps[].prompt",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `ask_ai`: what to ask the model. `{{name}}` slots are filled from the run, as in an email. The model sees this text and nothing else. A workspace asks the model at most 500 times a day, 20 on the free plan, tests included, and after that the step waits until midnight UTC, or fails in a test.",
        "note": "Up to 4,000 characters."
      },
      {
        "path": "steps[].save",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `ask_ai`: the name the answer is saved under in the data of the run, such as `opening_line`. Later steps use it as `{{opening_line}}`, and a condition reads it as data."
      },
      {
        "path": "steps[].choices",
        "depth": 1,
        "type": "string[]",
        "required": false,
        "description": "For `ask_ai`: two to eight answers the model has to choose from, such as `[\"billing\", \"support\", \"sales\"]`. The choice is saved as written here, or as an empty value when the model picks none of them, so a `branch` after it can follow it.",
        "note": "Up to 8 items."
      },
      {
        "path": "steps[].model",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `ask_ai`: which model answers. `standard` is the model of the assistant, `fast` a smaller one that answers sooner, for short answers and choices. Without it, `standard`.",
        "values": [
          "standard",
          "fast"
        ]
      },
      {
        "path": "steps[].firstName",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `update_contact`: a new first name.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].lastName",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `update_contact`: a new last name.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].properties",
        "depth": 1,
        "type": "Record<string, string | number | boolean | null>",
        "required": false,
        "description": "For `update_contact`: properties to set, by name. `null` removes one. Text can hold `{{name}}` slots."
      },
      {
        "path": "steps[].subscription",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `update_contact`: `subscribed` or `unsubscribed`.",
        "values": [
          "subscribed",
          "unsubscribed"
        ]
      },
      {
        "path": "steps[].audienceId",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `add_to_audience` and `remove_from_audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].webhookId",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `webhook`: the id of the webhook that gets an `automation.step` event.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].data",
        "depth": 1,
        "type": "Record<string, string | number | boolean>",
        "required": false,
        "description": "For `send_event`: values that go with the event, by name. Text can hold `{{name}}` slots."
      },
      {
        "path": "problems",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "What is missing or wrong in the copy you edit. Senders, templates, webhooks, audiences and the model of `ask_ai` steps are checked only when you publish or test, so a copy with no problems listed can still be refused."
      },
      {
        "path": "problems[].code",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What kind of problem it is: `missing`, `invalid`, `unknown_step`, `unreachable`, `loop` or `empty`.",
        "values": [
          "missing",
          "invalid",
          "unknown_step",
          "unreachable",
          "loop",
          "empty"
        ]
      },
      {
        "path": "problems[].step",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The id of the step it is about, or `null` for the trigger and the settings."
      },
      {
        "path": "problems[].field",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The field it is about, such as `subject` or `trigger.event`."
      },
      {
        "path": "problems[].message",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The problem in words."
      },
      {
        "path": "problems[].blocking",
        "depth": 1,
        "type": "boolean",
        "required": true,
        "description": "`true` when it has to be fixed before the automation can be published."
      },
      {
        "path": "stepStats",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "What happened at each step, by step id."
      },
      {
        "path": "stepStats[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the step."
      },
      {
        "path": "stepStats[].entered",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs got to this step."
      },
      {
        "path": "stepStats[].here",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs are waiting at this step now."
      },
      {
        "path": "stepStats[].done",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs went past it."
      },
      {
        "path": "stepStats[].failed",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs failed on it."
      },
      {
        "path": "stepStats[].skipped",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs skipped it."
      },
      {
        "path": "stepStats[].sent",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many emails it sent."
      },
      {
        "path": "stepStats[].delivered",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many of those were delivered."
      },
      {
        "path": "stepStats[].opened",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many were opened."
      },
      {
        "path": "stepStats[].clicked",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many had a link clicked."
      },
      {
        "path": "stepStats[].bounced",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many bounced."
      },
      {
        "path": "stepStats[].complained",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many were marked as spam."
      },
      {
        "path": "stepStats[].yes",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs took its `yes` path."
      },
      {
        "path": "stepStats[].no",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs took its `no` path."
      },
      {
        "path": "backfill",
        "depth": 0,
        "type": "object | null",
        "required": true,
        "description": "How far `automations.backfill` got the last time it entered the people who already qualified, or `null` when it never did."
      },
      {
        "path": "backfill.status",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "`running` while contacts are still being looked at, `done` once all of them were.",
        "values": [
          "running",
          "done"
        ]
      },
      {
        "path": "backfill.checked",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many contacts were looked at so far."
      },
      {
        "path": "backfill.entered",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many of them entered the automation."
      },
      {
        "path": "backfill.total",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many contacts there are to look at, as last counted."
      },
      {
        "path": "backfill.startedAt",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When it started."
      },
      {
        "path": "backfill.finishedAt",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "When it ended, or `null` while it runs."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_AUTOMATIONS_GET,
    "call": "get",
    "scope": "automations:read",
    "alsoNeeds": null,
    "tool": "automations_get",
    "command": "opensend automations get",
    "sdk": true,
    "signedIn": false,
    "namespace": "automations",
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
        "type": "\"automation\"",
        "required": true,
        "description": "Always `automation`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the automation."
      },
      {
        "path": "name",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The name of the automation."
      },
      {
        "path": "description",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "A sentence about what it is for. Empty when none was given."
      },
      {
        "path": "status",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "`draft` until it is published, `active` while people can enter, `paused` when it is held.",
        "values": [
          "draft",
          "active",
          "paused"
        ]
      },
      {
        "path": "pausedReason",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "Why it is paused: `manual` when a person paused it, what stopped working (`sender`, `template`, `audience`, `webhook`, or `model` when no model is connected for an AI step), or `limit` when the plan has no emails left this month, which ends by itself once the month has turned, the plan is larger or an open invoice for extra emails is paid. `null` while it is not paused.",
        "values": [
          "manual",
          "sender",
          "template",
          "audience",
          "webhook",
          "limit",
          "model"
        ]
      },
      {
        "path": "pausedDetail",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "More about why it is paused. Empty when a person paused it."
      },
      {
        "path": "trigger",
        "depth": 0,
        "type": "object",
        "required": true,
        "description": "What starts a run, in the copy you edit."
      },
      {
        "path": "trigger.kind",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What starts a run: `event` (an event you send, or a built-in one), `schedule` (a time that repeats, for everyone in an audience), `date` (a date on each contact) or `manual` (only when you enrol someone).",
        "values": [
          "event",
          "schedule",
          "date",
          "manual"
        ]
      },
      {
        "path": "trigger.event",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `event`: the name of the event, such as `order.paid`. The built-in names are `contact.created`, `contact.updated`, `contact.subscribed`, `contact.unsubscribed`, `contact.joined`, `contact.left`, `email.delivered`, `email.opened`, `email.clicked`, `email.bounced`, `email.complained` and `email.received`."
      },
      {
        "path": "trigger.audienceId",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "The audience the automation is for. Needed for `schedule` and `date`. For `event` it limits the automation to contacts of that audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "trigger.match",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "`all` when every condition has to hold, `any` when one is enough. Without it, all.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "trigger.conditions",
        "depth": 1,
        "type": "object[]",
        "required": false,
        "description": "For `event`: tests the event and the person have to pass to start a run. Only `data`, `contact`, `audience`, `subscribed` and `group` tests can be used here.",
        "note": "Up to 10 items."
      },
      {
        "path": "trigger.conditions[].kind",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "trigger.conditions[].field",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "trigger.conditions[].operator",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "trigger.conditions[].value",
        "depth": 2,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "trigger.conditions[].step",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "trigger.conditions[].status",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "trigger.conditions[].event",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "trigger.conditions[].withinDays",
        "depth": 2,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "trigger.conditions[].audienceId",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "trigger.conditions[].not",
        "depth": 2,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "trigger.conditions[].match",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `group`: `all` when every test inside has to hold, `any` when one is enough.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "trigger.conditions[].conditions",
        "depth": 2,
        "type": "object[]",
        "required": false,
        "description": "For `group`: the tests inside it.",
        "note": "Up to 10 items."
      },
      {
        "path": "trigger.conditions[].conditions[].kind",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "trigger.conditions[].conditions[].field",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "trigger.conditions[].conditions[].operator",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "trigger.conditions[].conditions[].value",
        "depth": 3,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "trigger.conditions[].conditions[].step",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "trigger.conditions[].conditions[].status",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "trigger.conditions[].conditions[].event",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "trigger.conditions[].conditions[].withinDays",
        "depth": 3,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "trigger.conditions[].conditions[].audienceId",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "trigger.conditions[].conditions[].not",
        "depth": 3,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "trigger.every",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `schedule`: how often it repeats: `day`, `week` or `month`.",
        "values": [
          "day",
          "week",
          "month"
        ]
      },
      {
        "path": "trigger.time",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `schedule` and `date`: the time of day it starts, as `HH:MM` in the time zone of the automation."
      },
      {
        "path": "trigger.days",
        "depth": 1,
        "type": "string[]",
        "required": false,
        "description": "For a weekly `schedule`: the days it runs on, such as `[\"mon\", \"thu\"]`.",
        "values": [
          "sun",
          "mon",
          "tue",
          "wed",
          "thu",
          "fri",
          "sat"
        ],
        "note": "Up to 7 items."
      },
      {
        "path": "trigger.dayOfMonth",
        "depth": 1,
        "type": "integer",
        "required": false,
        "description": "For a monthly `schedule`: the day of the month, from 1 to 28."
      },
      {
        "path": "trigger.property",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `date`: the contact property that holds the date, such as `trial_ends_at`."
      },
      {
        "path": "trigger.offsetDays",
        "depth": 1,
        "type": "integer",
        "required": false,
        "description": "For `date`: how many days after the date to start. A negative number starts before it.",
        "note": "From -365 to 365."
      },
      {
        "path": "trigger.yearly",
        "depth": 1,
        "type": "boolean",
        "required": false,
        "description": "For `date`: `true` to start every year on that day, as for a birthday."
      },
      {
        "path": "settings",
        "depth": 0,
        "type": "object",
        "required": true,
        "description": "The rules of the automation, in the copy you edit."
      },
      {
        "path": "settings.timezone",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The time zone its times are read in, such as `Europe/London`.",
        "note": "Up to 120 characters."
      },
      {
        "path": "settings.reentry",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "Whether a person can go through it again: `once` (never), `after_exit` (when they are not in it any more) or `always` (every time, even while they are in it).",
        "values": [
          "once",
          "after_exit",
          "always"
        ]
      },
      {
        "path": "settings.reentryAfterDays",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "With `after_exit`: how many days have to pass after a run ends. 0 for none.",
        "note": "From 0 to 365."
      },
      {
        "path": "settings.window",
        "depth": 1,
        "type": "object | null",
        "required": true,
        "description": "The sending hours. An email that is due outside them waits until they open. `null` sends at any time."
      },
      {
        "path": "settings.window.days",
        "depth": 2,
        "type": "string[]",
        "required": true,
        "description": "The days emails may go out on, such as `[\"mon\", \"fri\"]`.",
        "values": [
          "sun",
          "mon",
          "tue",
          "wed",
          "thu",
          "fri",
          "sat"
        ],
        "note": "Up to 7 items."
      },
      {
        "path": "settings.window.from",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "When the sending hours open, as `HH:MM`."
      },
      {
        "path": "settings.window.to",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "When they close, as `HH:MM`."
      },
      {
        "path": "settings.exitOn",
        "depth": 1,
        "type": "string[]",
        "required": true,
        "description": "Events that take a person out of the automation when they arrive.",
        "note": "Up to 10 items."
      },
      {
        "path": "settings.respectUnsubscribes",
        "depth": 1,
        "type": "boolean",
        "required": true,
        "description": "`true` for marketing: triggers do not enter an unsubscribed contact (`automations.enroll` does), a run ends at its next email to the contact once the contact has unsubscribed, and emails to contacts carry the unsubscribe link. `false` for mail that always has to arrive, such as receipts."
      },
      {
        "path": "settings.frequencyCap",
        "depth": 1,
        "type": "object | null",
        "required": true,
        "description": "How many emails one person may get in a stretch of time before an email step of this automation holds back. `null` for no cap."
      },
      {
        "path": "settings.frequencyCap.emails",
        "depth": 2,
        "type": "integer",
        "required": true,
        "description": "How many emails a person may get in the stretch of time, from 1 to 50."
      },
      {
        "path": "settings.frequencyCap.within",
        "depth": 2,
        "type": "integer",
        "required": true,
        "description": "How long the stretch of time is, in `unit`s, up to 365 days.",
        "note": "From 1 to 525,600."
      },
      {
        "path": "settings.frequencyCap.unit",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The unit of `within`: `minutes`, `hours`, `days` or `weeks`.",
        "values": [
          "minutes",
          "hours",
          "days",
          "weeks"
        ]
      },
      {
        "path": "settings.frequencyCap.scope",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "Which emails count: `automation` for the ones this automation sent the person, `workspace` for the ones every automation of the workspace sent them, `all` for every email the workspace sent them, broadcasts and single emails included.",
        "values": [
          "automation",
          "workspace",
          "all"
        ]
      },
      {
        "path": "settings.frequencyCap.action",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What an email over the cap does: `skip` leaves it out and the run goes on, `wait` holds the run until the person is under the cap again.",
        "values": [
          "skip",
          "wait"
        ]
      },
      {
        "path": "settings.timezoneProperty",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The contact property that holds each person's own time zone, such as `timezone` with `Europe/Paris` in it. When it is set, the sending hours, the times and dates of `wait_until` and the time of a schedule or date trigger are read in that zone, or in `timezone` for a person whose zone is missing or unknown. `null` reads every time in `timezone`."
      },
      {
        "path": "stepCount",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "How many steps the copy you edit has."
      },
      {
        "path": "version",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "The number of the published version. 0 when it was never published."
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
        "description": "`true` when the copy you edit differs from the published one."
      },
      {
        "path": "stats",
        "depth": 0,
        "type": "object",
        "required": true,
        "description": "What its runs have done so far."
      },
      {
        "path": "stats.entered",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs have started."
      },
      {
        "path": "stats.active",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs are going on now."
      },
      {
        "path": "stats.completed",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs reached the end of their path."
      },
      {
        "path": "stats.exited",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs left early."
      },
      {
        "path": "stats.failed",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs ended on a step that failed."
      },
      {
        "path": "stats.canceled",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs were cancelled."
      },
      {
        "path": "stats.sent",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many emails its runs sent."
      },
      {
        "path": "stats.lastRunAt",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "When a run last started, or `null`."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the automation was made."
      },
      {
        "path": "updatedAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When it was last changed."
      },
      {
        "path": "steps",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "The steps of the copy you edit. The first one is where a run starts."
      },
      {
        "path": "steps[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "An id for the step, unique in the flow: letters, digits and underscores, starting with a letter."
      },
      {
        "path": "steps[].kind",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What the step does: `send_email`, `delay`, `wait_until`, `wait_for_event`, `condition`, `branch`, `split`, `update_contact`, `delete_contact`, `add_to_audience`, `remove_from_audience`, `webhook`, `send_event`, `ask_ai`, `loop` or `exit`.",
        "values": [
          "send_email",
          "delay",
          "wait_until",
          "wait_for_event",
          "condition",
          "branch",
          "split",
          "update_contact",
          "delete_contact",
          "add_to_audience",
          "remove_from_audience",
          "webhook",
          "send_event",
          "ask_ai",
          "loop",
          "exit"
        ]
      },
      {
        "path": "steps[].name",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "A name of your own for the step.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].next",
        "depth": 1,
        "type": "string | null",
        "required": false,
        "description": "The id of the step that follows, or `null` to end the run here. Without it the step after this one in the list follows. For `loop`: the step that follows once the run has gone back `times` times. `exit` and `delete_contact` always end the run."
      },
      {
        "path": "steps[].yes",
        "depth": 1,
        "type": "string | null",
        "required": false,
        "description": "For `condition`, `split` with `percent` and `wait_for_event`: the step that follows when the condition holds, the person lands in the first share, or the event arrives. `null` ends the run."
      },
      {
        "path": "steps[].no",
        "depth": 1,
        "type": "string | null",
        "required": false,
        "description": "For `condition`, `split` with `percent` and `wait_for_event`: the step that follows otherwise. For `branch`: the step that follows when no path holds. `null` ends the run."
      },
      {
        "path": "steps[].from",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the sender, on a verified domain, such as `Acme <hello@mail.example.com>`. With a template that has a sender it can be left out.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].to",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: another recipient than the person of the run, such as a team address.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].replyTo",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the address replies go to. Without it, the one of the template when it has one, then the default of the workspace.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].subject",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the subject line. `{{name}}` slots are filled in.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].html",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the message as HTML. `{{name}}` slots are filled in.",
        "note": "Up to 200,000 characters."
      },
      {
        "path": "steps[].text",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the message as plain text. With a template it replaces the plain text of the template.",
        "note": "Up to 200,000 characters."
      },
      {
        "path": "steps[].template",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the id or the alias of a published template, in place of `html`. A `subject` or `text` on the step replaces the one of the template. Not with `design`.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].design",
        "depth": 1,
        "type": "object",
        "required": false,
        "description": "For `send_email`: the message built from blocks, when the step has one."
      },
      {
        "path": "steps[].design.preview",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The line a mail app shows beside the subject before the message is opened. `{{NAME}}` marks a variable."
      },
      {
        "path": "steps[].design.style",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS for the whole message, by property name. A background colour fills the page, a `maxWidth` centres the content, and `fontFamily`, `fontSize` and `lineHeight` are what text gets unless a block sets its own."
      },
      {
        "path": "steps[].design.dark",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "Colours for the whole message for a reader in dark mode, by property name: `backgroundColor` fills the page, and `color` and `borderColor` go to the content. It takes: color, backgroundColor, borderColor."
      },
      {
        "path": "steps[].design.fonts",
        "depth": 2,
        "type": "object[]",
        "required": false,
        "description": "Fonts the message loads from an address of your own, 4 at most. A block or the page uses one by naming its `family` in `fontFamily`, and gets its `fallback` added for the mail apps that load no web fonts."
      },
      {
        "path": "steps[].design.fonts[].family",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "The name of the font, such as `Inter`. A block or the page uses the font by naming it in `fontFamily`."
      },
      {
        "path": "steps[].design.fonts[].fallback",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "The fonts to use where this one does not load, the one you want most first, such as `Helvetica, Arial, sans-serif`. Pick fonts every device has."
      },
      {
        "path": "steps[].design.fonts[].url",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "The full `https` address of the font file: one this service serves, from an upload or one of the fonts it hosts, or one on your own domain or a CDN, which is copied here before mail links it. It cannot be a variable."
      },
      {
        "path": "steps[].design.fonts[].format",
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
        "path": "steps[].design.fonts[].weight",
        "depth": 3,
        "type": "number | string",
        "required": false,
        "description": "The weight this file holds: a number from 100 to 900 in hundreds, `normal` or `bold`, or for a variable font the lightest and the heaviest it draws, such as `100 900`. Without it, 400."
      },
      {
        "path": "steps[].design.fonts[].style",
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
        "path": "steps[].design.css",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "CSS of your own for the whole message, up to 20000 characters. It goes into the head after the rules the design makes, and reaches a block by its `className`. A rule that has to beat the style a block carries needs `!important`. `</style`, `@import`, `expression(`, `javascript:`, `behavior:`, `-moz-binding` are refused."
      },
      {
        "path": "steps[].design.body",
        "depth": 2,
        "type": "object[]",
        "required": true,
        "description": "The blocks of the message, from top to bottom. A design holds 500 blocks at most, counting the ones inside others, and they sit 8 deep at most."
      },
      {
        "path": "steps[].design.body[].kind",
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
        "path": "steps[].design.body[].id",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "The id of the block. No other block of the design has it."
      },
      {
        "path": "steps[].design.body[].style",
        "depth": 3,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS for the block, by property name, such as `{ \"fontSize\": \"16px\", \"color\": \"#111111\" }`. Only properties that work in mail are taken."
      },
      {
        "path": "steps[].design.body[].align",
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
        "path": "steps[].design.body[].className",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "Class names for the block, one or several with one space between them, such as `hero wide`, 200 characters at most. The `css` of the design reaches the block by them. A name cannot start with `r-`."
      },
      {
        "path": "steps[].design.body[].only",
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
        "path": "steps[].design.body[].phone",
        "depth": 3,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS that takes the place of the style of the block on a phone, a screen up to 600 pixels wide, by property name, such as `{ \"fontSize\": \"14px\", \"padding\": \"12px\" }`. It takes: fontSize, lineHeight, textAlign, padding, paddingTop, paddingRight, paddingBottom, paddingLeft, margin, marginTop, marginRight, marginBottom, marginLeft, width, maxWidth, height."
      },
      {
        "path": "steps[].design.body[].dark",
        "depth": 3,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "Colours that take the place of the ones of the block for a reader in dark mode, by property name, such as `{ \"color\": \"#f4f4f5\" }`. It takes: color, backgroundColor, borderColor."
      },
      {
        "path": "steps[].design.body[].text",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "The words of a block that holds text, up to 20000 characters. `{{NAME}}` marks a variable. A `Markdown` block takes Markdown here, a `CodeBlock` takes the code and an `Html` block takes its HTML, up to 60000 characters."
      },
      {
        "path": "steps[].design.body[].children",
        "depth": 3,
        "type": "unknown[]",
        "required": false,
        "description": "The blocks inside a `Section`, a `Row`, a `Column` or a `Container`, each shaped like a block of `body`. A `Row` takes `Column` blocks only, and a `Column` sits in a `Row` only."
      },
      {
        "path": "steps[].design.body[].href",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "Where a `Button` or a `Link` leads: a full address, or one variable as the whole value, such as `{{URL}}`."
      },
      {
        "path": "steps[].design.body[].target",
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
        "path": "steps[].design.body[].src",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "The address of the picture of an `Img`: a full address, or one variable as the whole value."
      },
      {
        "path": "steps[].design.body[].alt",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "What the picture of an `Img` shows, in words, for someone who cannot see it."
      },
      {
        "path": "steps[].design.body[].width",
        "depth": 3,
        "type": "string | number",
        "required": false,
        "description": "The width of an `Img` or a `Column`: a number of pixels, or a length such as `50%`."
      },
      {
        "path": "steps[].design.body[].height",
        "depth": 3,
        "type": "string | number",
        "required": false,
        "description": "The height of an `Img`: a number of pixels, or a length."
      },
      {
        "path": "steps[].design.body[].valign",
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
        "path": "steps[].design.body[].as",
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
        "path": "steps[].design.body[].language",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "The language of a `CodeBlock`, such as `typescript` or `bash`. One it does not know is shown as plain text."
      },
      {
        "path": "steps[].design.body[].theme",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "The colours of a `CodeBlock`: `oneDark`, `oneLight`, `dracula`, `nord`, `vscDarkPlus`, `vs`, `ghcolors` or `materialLight`. Without it, or with a name it does not know, `oneDark`."
      },
      {
        "path": "steps[].design.body[].lineNumbers",
        "depth": 3,
        "type": "boolean",
        "required": false,
        "description": "Whether a `CodeBlock` numbers its lines."
      },
      {
        "path": "steps[].design.body[].stack",
        "depth": 3,
        "type": "boolean",
        "required": false,
        "description": "`true` puts the columns of a `Row` under each other on a phone. Only a `Row` takes it."
      },
      {
        "path": "steps[].variables",
        "depth": 1,
        "type": "Record<string, string>",
        "required": false,
        "description": "For `send_email`: values for `{{name}}` slots, by name. A value can hold slots of its own. A slot that nothing fills takes the default of the template, then the fallback of the contact property of that name. A slot still empty after that fails the run with `missing_variable`."
      },
      {
        "path": "steps[].topicId",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the id of a topic to send the email on. A person who does not get the topic is skipped at this step and the run goes on, an address that is no contact follows the default of the topic, and the unsubscribe link takes the reader out of that topic only. It is not applied when the step has `to`, or in a test run.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].amount",
        "depth": 1,
        "type": "integer",
        "required": false,
        "description": "For `delay`: how long to wait. For `wait_for_event`: how long to wait for the event before the `no` path is taken, 365 days without it. For `wait_until` with a `date`: how long before or after the date to go on. It can be at most 365 days.",
        "note": "From 1 to 525,600."
      },
      {
        "path": "steps[].unit",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "The unit of `amount`: `minutes`, `hours`, `days` or `weeks`.",
        "values": [
          "minutes",
          "hours",
          "days",
          "weeks"
        ]
      },
      {
        "path": "steps[].time",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `wait_until`: the time of day to go on at, as `HH:MM` in the time zone of the automation. With a `date` that has no time, the time on that day."
      },
      {
        "path": "steps[].date",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `wait_until`: a date to wait for, in place of a time of day. An ISO 8601 date or time such as `2026-12-24` or `2026-12-24T18:00:00Z`, a Unix time, or a slot that holds one, such as `{{starts_at}}`. A date that has passed lets the run go on at once. A date more than 365 days away, or one that cannot be read, fails the run.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].before",
        "depth": 1,
        "type": "boolean",
        "required": false,
        "description": "For `wait_until` with a `date` and an `amount`: `true` to go on that long before the date, such as a day before. Without it, that long after."
      },
      {
        "path": "steps[].days",
        "depth": 1,
        "type": "string[]",
        "required": false,
        "description": "For `wait_until`: the days of the week it may go on, such as `[\"mon\", \"tue\"]`. Without it, any day.",
        "values": [
          "sun",
          "mon",
          "tue",
          "wed",
          "thu",
          "fri",
          "sat"
        ],
        "note": "Up to 7 items."
      },
      {
        "path": "steps[].event",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `wait_for_event`: the name of the event to wait for. For `send_event`: the name of the event to send, one of your own."
      },
      {
        "path": "steps[].match",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "`all` when every condition has to hold, `any` when one is enough. Without it, all.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "steps[].conditions",
        "depth": 1,
        "type": "object[]",
        "required": false,
        "description": "For `condition`: the tests. For `wait_for_event`: tests the event has to pass, where `data` reads the event that arrives.",
        "note": "Up to 10 items."
      },
      {
        "path": "steps[].conditions[].kind",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "steps[].conditions[].field",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].conditions[].operator",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "steps[].conditions[].value",
        "depth": 2,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].conditions[].step",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "steps[].conditions[].status",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "steps[].conditions[].event",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "steps[].conditions[].withinDays",
        "depth": 2,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "steps[].conditions[].audienceId",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].conditions[].not",
        "depth": 2,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "steps[].conditions[].match",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `group`: `all` when every test inside has to hold, `any` when one is enough.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "steps[].conditions[].conditions",
        "depth": 2,
        "type": "object[]",
        "required": false,
        "description": "For `group`: the tests inside it.",
        "note": "Up to 10 items."
      },
      {
        "path": "steps[].conditions[].conditions[].kind",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "steps[].conditions[].conditions[].field",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].conditions[].conditions[].operator",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "steps[].conditions[].conditions[].value",
        "depth": 3,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].conditions[].conditions[].step",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "steps[].conditions[].conditions[].status",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "steps[].conditions[].conditions[].event",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "steps[].conditions[].conditions[].withinDays",
        "depth": 3,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "steps[].conditions[].conditions[].audienceId",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].conditions[].conditions[].not",
        "depth": 3,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "steps[].branches",
        "depth": 1,
        "type": "object[]",
        "required": false,
        "description": "For `branch`: two to eight paths, tested in order. A run takes the first one whose conditions hold, and the `no` path when none does.",
        "note": "Up to 8 items."
      },
      {
        "path": "steps[].branches[].name",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What the path is called. It shows on the canvas and in the run.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].branches[].match",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "`all` when every condition has to hold, `any` when one is enough. Without it, all.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "steps[].branches[].conditions",
        "depth": 2,
        "type": "object[]",
        "required": false,
        "description": "The tests a run has to pass to take this path, as on a `condition` step.",
        "note": "Up to 10 items."
      },
      {
        "path": "steps[].branches[].conditions[].kind",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].field",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].branches[].conditions[].operator",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].value",
        "depth": 3,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].branches[].conditions[].step",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "steps[].branches[].conditions[].status",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].event",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "steps[].branches[].conditions[].withinDays",
        "depth": 3,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "steps[].branches[].conditions[].audienceId",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].branches[].conditions[].not",
        "depth": 3,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "steps[].branches[].conditions[].match",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `group`: `all` when every test inside has to hold, `any` when one is enough.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].conditions",
        "depth": 3,
        "type": "object[]",
        "required": false,
        "description": "For `group`: the tests inside it.",
        "note": "Up to 10 items."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].kind",
        "depth": 4,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].field",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].operator",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].value",
        "depth": 4,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].step",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].status",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].event",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].withinDays",
        "depth": 4,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].audienceId",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].not",
        "depth": 4,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "steps[].branches[].to",
        "depth": 2,
        "type": "string | null",
        "required": false,
        "description": "The id of the step that follows when this path is taken. `null` ends the run."
      },
      {
        "path": "steps[].percent",
        "depth": 1,
        "type": "integer",
        "required": false,
        "description": "For `split` into two: the share of people, in percent, who take the `yes` path. The rest take `no`. Leave it out with `shares`.",
        "note": "From 1 to 99."
      },
      {
        "path": "steps[].shares",
        "depth": 1,
        "type": "object[]",
        "required": false,
        "description": "For `split` into more than two: two to eight shares, each with a name, a percent and the step it leads to, adding up to 100. A run that comes back to the split takes the same share, and a new run draws again. In place of `percent`, `yes` and `no`.",
        "note": "Up to 8 items."
      },
      {
        "path": "steps[].shares[].name",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What the share is called. It shows on the canvas and in the run.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].shares[].percent",
        "depth": 2,
        "type": "integer",
        "required": true,
        "description": "The part of the people who take this share, in percent. The shares add up to 100.",
        "note": "From 1 to 99."
      },
      {
        "path": "steps[].shares[].to",
        "depth": 2,
        "type": "string | null",
        "required": false,
        "description": "The id of the step that follows for this share. `null` ends the run."
      },
      {
        "path": "steps[].back",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `loop`: the id of an earlier step to go back to. Every way from it back to the loop has to pass a wait (`delay`, `wait_for_event`, or `wait_until` with a time of day)."
      },
      {
        "path": "steps[].times",
        "depth": 1,
        "type": "integer",
        "required": false,
        "description": "For `loop`: how many times a run goes back, from 1 to 100. After that it goes on to `next`, and the count starts again the next time the run reaches the loop."
      },
      {
        "path": "steps[].prompt",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `ask_ai`: what to ask the model. `{{name}}` slots are filled from the run, as in an email. The model sees this text and nothing else. A workspace asks the model at most 500 times a day, 20 on the free plan, tests included, and after that the step waits until midnight UTC, or fails in a test.",
        "note": "Up to 4,000 characters."
      },
      {
        "path": "steps[].save",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `ask_ai`: the name the answer is saved under in the data of the run, such as `opening_line`. Later steps use it as `{{opening_line}}`, and a condition reads it as data."
      },
      {
        "path": "steps[].choices",
        "depth": 1,
        "type": "string[]",
        "required": false,
        "description": "For `ask_ai`: two to eight answers the model has to choose from, such as `[\"billing\", \"support\", \"sales\"]`. The choice is saved as written here, or as an empty value when the model picks none of them, so a `branch` after it can follow it.",
        "note": "Up to 8 items."
      },
      {
        "path": "steps[].model",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `ask_ai`: which model answers. `standard` is the model of the assistant, `fast` a smaller one that answers sooner, for short answers and choices. Without it, `standard`.",
        "values": [
          "standard",
          "fast"
        ]
      },
      {
        "path": "steps[].firstName",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `update_contact`: a new first name.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].lastName",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `update_contact`: a new last name.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].properties",
        "depth": 1,
        "type": "Record<string, string | number | boolean | null>",
        "required": false,
        "description": "For `update_contact`: properties to set, by name. `null` removes one. Text can hold `{{name}}` slots."
      },
      {
        "path": "steps[].subscription",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `update_contact`: `subscribed` or `unsubscribed`.",
        "values": [
          "subscribed",
          "unsubscribed"
        ]
      },
      {
        "path": "steps[].audienceId",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `add_to_audience` and `remove_from_audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].webhookId",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `webhook`: the id of the webhook that gets an `automation.step` event.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].data",
        "depth": 1,
        "type": "Record<string, string | number | boolean>",
        "required": false,
        "description": "For `send_event`: values that go with the event, by name. Text can hold `{{name}}` slots."
      },
      {
        "path": "problems",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "What is missing or wrong in the copy you edit. Senders, templates, webhooks, audiences and the model of `ask_ai` steps are checked only when you publish or test, so a copy with no problems listed can still be refused."
      },
      {
        "path": "problems[].code",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What kind of problem it is: `missing`, `invalid`, `unknown_step`, `unreachable`, `loop` or `empty`.",
        "values": [
          "missing",
          "invalid",
          "unknown_step",
          "unreachable",
          "loop",
          "empty"
        ]
      },
      {
        "path": "problems[].step",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The id of the step it is about, or `null` for the trigger and the settings."
      },
      {
        "path": "problems[].field",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The field it is about, such as `subject` or `trigger.event`."
      },
      {
        "path": "problems[].message",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The problem in words."
      },
      {
        "path": "problems[].blocking",
        "depth": 1,
        "type": "boolean",
        "required": true,
        "description": "`true` when it has to be fixed before the automation can be published."
      },
      {
        "path": "stepStats",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "What happened at each step, by step id."
      },
      {
        "path": "stepStats[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the step."
      },
      {
        "path": "stepStats[].entered",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs got to this step."
      },
      {
        "path": "stepStats[].here",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs are waiting at this step now."
      },
      {
        "path": "stepStats[].done",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs went past it."
      },
      {
        "path": "stepStats[].failed",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs failed on it."
      },
      {
        "path": "stepStats[].skipped",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs skipped it."
      },
      {
        "path": "stepStats[].sent",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many emails it sent."
      },
      {
        "path": "stepStats[].delivered",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many of those were delivered."
      },
      {
        "path": "stepStats[].opened",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many were opened."
      },
      {
        "path": "stepStats[].clicked",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many had a link clicked."
      },
      {
        "path": "stepStats[].bounced",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many bounced."
      },
      {
        "path": "stepStats[].complained",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many were marked as spam."
      },
      {
        "path": "stepStats[].yes",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs took its `yes` path."
      },
      {
        "path": "stepStats[].no",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs took its `no` path."
      },
      {
        "path": "backfill",
        "depth": 0,
        "type": "object | null",
        "required": true,
        "description": "How far `automations.backfill` got the last time it entered the people who already qualified, or `null` when it never did."
      },
      {
        "path": "backfill.status",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "`running` while contacts are still being looked at, `done` once all of them were.",
        "values": [
          "running",
          "done"
        ]
      },
      {
        "path": "backfill.checked",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many contacts were looked at so far."
      },
      {
        "path": "backfill.entered",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many of them entered the automation."
      },
      {
        "path": "backfill.total",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many contacts there are to look at, as last counted."
      },
      {
        "path": "backfill.startedAt",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When it started."
      },
      {
        "path": "backfill.finishedAt",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "When it ended, or `null` while it runs."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_AUTOMATIONS_LIST,
    "call": "list",
    "scope": "automations:read",
    "alsoNeeds": null,
    "tool": "automations_list",
    "command": "opensend automations list",
    "sdk": true,
    "signedIn": false,
    "namespace": "automations",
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
        "description": "Only automations in this state: `draft`, `active` or `paused`.",
        "values": [
          "draft",
          "active",
          "paused"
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
        "type": "\"automation\"",
        "required": true,
        "description": "Always `automation`."
      },
      {
        "path": "data[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the automation."
      },
      {
        "path": "data[].name",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name of the automation."
      },
      {
        "path": "data[].description",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "A sentence about what it is for. Empty when none was given."
      },
      {
        "path": "data[].status",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "`draft` until it is published, `active` while people can enter, `paused` when it is held.",
        "values": [
          "draft",
          "active",
          "paused"
        ]
      },
      {
        "path": "data[].pausedReason",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "Why it is paused: `manual` when a person paused it, what stopped working (`sender`, `template`, `audience`, `webhook`, or `model` when no model is connected for an AI step), or `limit` when the plan has no emails left this month, which ends by itself once the month has turned, the plan is larger or an open invoice for extra emails is paid. `null` while it is not paused.",
        "values": [
          "manual",
          "sender",
          "template",
          "audience",
          "webhook",
          "limit",
          "model"
        ]
      },
      {
        "path": "data[].pausedDetail",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "More about why it is paused. Empty when a person paused it."
      },
      {
        "path": "data[].trigger",
        "depth": 1,
        "type": "object",
        "required": true,
        "description": "What starts a run, in the copy you edit."
      },
      {
        "path": "data[].trigger.kind",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What starts a run: `event` (an event you send, or a built-in one), `schedule` (a time that repeats, for everyone in an audience), `date` (a date on each contact) or `manual` (only when you enrol someone).",
        "values": [
          "event",
          "schedule",
          "date",
          "manual"
        ]
      },
      {
        "path": "data[].trigger.event",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `event`: the name of the event, such as `order.paid`. The built-in names are `contact.created`, `contact.updated`, `contact.subscribed`, `contact.unsubscribed`, `contact.joined`, `contact.left`, `email.delivered`, `email.opened`, `email.clicked`, `email.bounced`, `email.complained` and `email.received`."
      },
      {
        "path": "data[].trigger.audienceId",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The audience the automation is for. Needed for `schedule` and `date`. For `event` it limits the automation to contacts of that audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "data[].trigger.match",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "`all` when every condition has to hold, `any` when one is enough. Without it, all.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "data[].trigger.conditions",
        "depth": 2,
        "type": "object[]",
        "required": false,
        "description": "For `event`: tests the event and the person have to pass to start a run. Only `data`, `contact`, `audience`, `subscribed` and `group` tests can be used here.",
        "note": "Up to 10 items."
      },
      {
        "path": "data[].trigger.conditions[].kind",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "data[].trigger.conditions[].field",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "data[].trigger.conditions[].operator",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "data[].trigger.conditions[].value",
        "depth": 3,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "data[].trigger.conditions[].step",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "data[].trigger.conditions[].status",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "data[].trigger.conditions[].event",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "data[].trigger.conditions[].withinDays",
        "depth": 3,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "data[].trigger.conditions[].audienceId",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "data[].trigger.conditions[].not",
        "depth": 3,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "data[].trigger.conditions[].match",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `group`: `all` when every test inside has to hold, `any` when one is enough.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "data[].trigger.conditions[].conditions",
        "depth": 3,
        "type": "object[]",
        "required": false,
        "description": "For `group`: the tests inside it.",
        "note": "Up to 10 items."
      },
      {
        "path": "data[].trigger.conditions[].conditions[].kind",
        "depth": 4,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "data[].trigger.conditions[].conditions[].field",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "data[].trigger.conditions[].conditions[].operator",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "data[].trigger.conditions[].conditions[].value",
        "depth": 4,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "data[].trigger.conditions[].conditions[].step",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "data[].trigger.conditions[].conditions[].status",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "data[].trigger.conditions[].conditions[].event",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "data[].trigger.conditions[].conditions[].withinDays",
        "depth": 4,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "data[].trigger.conditions[].conditions[].audienceId",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "data[].trigger.conditions[].conditions[].not",
        "depth": 4,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "data[].trigger.every",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `schedule`: how often it repeats: `day`, `week` or `month`.",
        "values": [
          "day",
          "week",
          "month"
        ]
      },
      {
        "path": "data[].trigger.time",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `schedule` and `date`: the time of day it starts, as `HH:MM` in the time zone of the automation."
      },
      {
        "path": "data[].trigger.days",
        "depth": 2,
        "type": "string[]",
        "required": false,
        "description": "For a weekly `schedule`: the days it runs on, such as `[\"mon\", \"thu\"]`.",
        "values": [
          "sun",
          "mon",
          "tue",
          "wed",
          "thu",
          "fri",
          "sat"
        ],
        "note": "Up to 7 items."
      },
      {
        "path": "data[].trigger.dayOfMonth",
        "depth": 2,
        "type": "integer",
        "required": false,
        "description": "For a monthly `schedule`: the day of the month, from 1 to 28."
      },
      {
        "path": "data[].trigger.property",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `date`: the contact property that holds the date, such as `trial_ends_at`."
      },
      {
        "path": "data[].trigger.offsetDays",
        "depth": 2,
        "type": "integer",
        "required": false,
        "description": "For `date`: how many days after the date to start. A negative number starts before it.",
        "note": "From -365 to 365."
      },
      {
        "path": "data[].trigger.yearly",
        "depth": 2,
        "type": "boolean",
        "required": false,
        "description": "For `date`: `true` to start every year on that day, as for a birthday."
      },
      {
        "path": "data[].settings",
        "depth": 1,
        "type": "object",
        "required": true,
        "description": "The rules of the automation, in the copy you edit."
      },
      {
        "path": "data[].settings.timezone",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The time zone its times are read in, such as `Europe/London`.",
        "note": "Up to 120 characters."
      },
      {
        "path": "data[].settings.reentry",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "Whether a person can go through it again: `once` (never), `after_exit` (when they are not in it any more) or `always` (every time, even while they are in it).",
        "values": [
          "once",
          "after_exit",
          "always"
        ]
      },
      {
        "path": "data[].settings.reentryAfterDays",
        "depth": 2,
        "type": "integer",
        "required": true,
        "description": "With `after_exit`: how many days have to pass after a run ends. 0 for none.",
        "note": "From 0 to 365."
      },
      {
        "path": "data[].settings.window",
        "depth": 2,
        "type": "object | null",
        "required": true,
        "description": "The sending hours. An email that is due outside them waits until they open. `null` sends at any time."
      },
      {
        "path": "data[].settings.window.days",
        "depth": 3,
        "type": "string[]",
        "required": true,
        "description": "The days emails may go out on, such as `[\"mon\", \"fri\"]`.",
        "values": [
          "sun",
          "mon",
          "tue",
          "wed",
          "thu",
          "fri",
          "sat"
        ],
        "note": "Up to 7 items."
      },
      {
        "path": "data[].settings.window.from",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "When the sending hours open, as `HH:MM`."
      },
      {
        "path": "data[].settings.window.to",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "When they close, as `HH:MM`."
      },
      {
        "path": "data[].settings.exitOn",
        "depth": 2,
        "type": "string[]",
        "required": true,
        "description": "Events that take a person out of the automation when they arrive.",
        "note": "Up to 10 items."
      },
      {
        "path": "data[].settings.respectUnsubscribes",
        "depth": 2,
        "type": "boolean",
        "required": true,
        "description": "`true` for marketing: triggers do not enter an unsubscribed contact (`automations.enroll` does), a run ends at its next email to the contact once the contact has unsubscribed, and emails to contacts carry the unsubscribe link. `false` for mail that always has to arrive, such as receipts."
      },
      {
        "path": "data[].settings.frequencyCap",
        "depth": 2,
        "type": "object | null",
        "required": true,
        "description": "How many emails one person may get in a stretch of time before an email step of this automation holds back. `null` for no cap."
      },
      {
        "path": "data[].settings.frequencyCap.emails",
        "depth": 3,
        "type": "integer",
        "required": true,
        "description": "How many emails a person may get in the stretch of time, from 1 to 50."
      },
      {
        "path": "data[].settings.frequencyCap.within",
        "depth": 3,
        "type": "integer",
        "required": true,
        "description": "How long the stretch of time is, in `unit`s, up to 365 days.",
        "note": "From 1 to 525,600."
      },
      {
        "path": "data[].settings.frequencyCap.unit",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "The unit of `within`: `minutes`, `hours`, `days` or `weeks`.",
        "values": [
          "minutes",
          "hours",
          "days",
          "weeks"
        ]
      },
      {
        "path": "data[].settings.frequencyCap.scope",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "Which emails count: `automation` for the ones this automation sent the person, `workspace` for the ones every automation of the workspace sent them, `all` for every email the workspace sent them, broadcasts and single emails included.",
        "values": [
          "automation",
          "workspace",
          "all"
        ]
      },
      {
        "path": "data[].settings.frequencyCap.action",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "What an email over the cap does: `skip` leaves it out and the run goes on, `wait` holds the run until the person is under the cap again.",
        "values": [
          "skip",
          "wait"
        ]
      },
      {
        "path": "data[].settings.timezoneProperty",
        "depth": 2,
        "type": "string | null",
        "required": true,
        "description": "The contact property that holds each person's own time zone, such as `timezone` with `Europe/Paris` in it. When it is set, the sending hours, the times and dates of `wait_until` and the time of a schedule or date trigger are read in that zone, or in `timezone` for a person whose zone is missing or unknown. `null` reads every time in `timezone`."
      },
      {
        "path": "data[].stepCount",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many steps the copy you edit has."
      },
      {
        "path": "data[].version",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "The number of the published version. 0 when it was never published."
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
        "description": "`true` when the copy you edit differs from the published one."
      },
      {
        "path": "data[].stats",
        "depth": 1,
        "type": "object",
        "required": true,
        "description": "What its runs have done so far."
      },
      {
        "path": "data[].stats.entered",
        "depth": 2,
        "type": "integer",
        "required": true,
        "description": "How many runs have started."
      },
      {
        "path": "data[].stats.active",
        "depth": 2,
        "type": "integer",
        "required": true,
        "description": "How many runs are going on now."
      },
      {
        "path": "data[].stats.completed",
        "depth": 2,
        "type": "integer",
        "required": true,
        "description": "How many runs reached the end of their path."
      },
      {
        "path": "data[].stats.exited",
        "depth": 2,
        "type": "integer",
        "required": true,
        "description": "How many runs left early."
      },
      {
        "path": "data[].stats.failed",
        "depth": 2,
        "type": "integer",
        "required": true,
        "description": "How many runs ended on a step that failed."
      },
      {
        "path": "data[].stats.canceled",
        "depth": 2,
        "type": "integer",
        "required": true,
        "description": "How many runs were cancelled."
      },
      {
        "path": "data[].stats.sent",
        "depth": 2,
        "type": "integer",
        "required": true,
        "description": "How many emails its runs sent."
      },
      {
        "path": "data[].stats.lastRunAt",
        "depth": 2,
        "type": "string | null",
        "required": true,
        "description": "When a run last started, or `null`."
      },
      {
        "path": "data[].createdAt",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When the automation was made."
      },
      {
        "path": "data[].updatedAt",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When it was last changed."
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
    ...DOCS_SAMPLE_AUTOMATIONS_REMOVE,
    "call": "remove",
    "scope": "automations:write",
    "alsoNeeds": null,
    "tool": "automations_remove",
    "command": "opensend automations remove",
    "sdk": true,
    "signedIn": false,
    "namespace": "automations",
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
    ...DOCS_SAMPLE_AUTOMATIONS_VERSIONS,
    "call": "versions",
    "scope": "automations:read",
    "alsoNeeds": null,
    "tool": "automations_versions",
    "command": "opensend automations versions",
    "sdk": true,
    "signedIn": false,
    "namespace": "automations",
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
        "description": "How many versions to return, from 1 to 100, as every list takes. A page holds 20 at most, since a flow can be a megabyte, and `hasMore` says when there are more. Without it you get 10."
      },
      {
        "path": "offset",
        "depth": 0,
        "type": "integer",
        "required": false,
        "description": "How many versions to skip. Use it with `limit` to read the next page.",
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
        "type": "\"automation_version\"",
        "required": true,
        "description": "Always `automation_version`."
      },
      {
        "path": "data[].automationId",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the automation it is a version of."
      },
      {
        "path": "data[].version",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "The number of the version. The first publish is 1."
      },
      {
        "path": "data[].stepCount",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many steps it has."
      },
      {
        "path": "data[].trigger",
        "depth": 1,
        "type": "object | null",
        "required": true,
        "description": "What starts a run in this version. `null` for a version published before versions kept their trigger and rules."
      },
      {
        "path": "data[].trigger.kind",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What starts a run: `event` (an event you send, or a built-in one), `schedule` (a time that repeats, for everyone in an audience), `date` (a date on each contact) or `manual` (only when you enrol someone).",
        "values": [
          "event",
          "schedule",
          "date",
          "manual"
        ]
      },
      {
        "path": "data[].trigger.event",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `event`: the name of the event, such as `order.paid`. The built-in names are `contact.created`, `contact.updated`, `contact.subscribed`, `contact.unsubscribed`, `contact.joined`, `contact.left`, `email.delivered`, `email.opened`, `email.clicked`, `email.bounced`, `email.complained` and `email.received`."
      },
      {
        "path": "data[].trigger.audienceId",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The audience the automation is for. Needed for `schedule` and `date`. For `event` it limits the automation to contacts of that audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "data[].trigger.match",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "`all` when every condition has to hold, `any` when one is enough. Without it, all.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "data[].trigger.conditions",
        "depth": 2,
        "type": "object[]",
        "required": false,
        "description": "For `event`: tests the event and the person have to pass to start a run. Only `data`, `contact`, `audience`, `subscribed` and `group` tests can be used here.",
        "note": "Up to 10 items."
      },
      {
        "path": "data[].trigger.conditions[].kind",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "data[].trigger.conditions[].field",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "data[].trigger.conditions[].operator",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "data[].trigger.conditions[].value",
        "depth": 3,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "data[].trigger.conditions[].step",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "data[].trigger.conditions[].status",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "data[].trigger.conditions[].event",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "data[].trigger.conditions[].withinDays",
        "depth": 3,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "data[].trigger.conditions[].audienceId",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "data[].trigger.conditions[].not",
        "depth": 3,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "data[].trigger.conditions[].match",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `group`: `all` when every test inside has to hold, `any` when one is enough.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "data[].trigger.conditions[].conditions",
        "depth": 3,
        "type": "object[]",
        "required": false,
        "description": "For `group`: the tests inside it.",
        "note": "Up to 10 items."
      },
      {
        "path": "data[].trigger.conditions[].conditions[].kind",
        "depth": 4,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "data[].trigger.conditions[].conditions[].field",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "data[].trigger.conditions[].conditions[].operator",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "data[].trigger.conditions[].conditions[].value",
        "depth": 4,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "data[].trigger.conditions[].conditions[].step",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "data[].trigger.conditions[].conditions[].status",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "data[].trigger.conditions[].conditions[].event",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "data[].trigger.conditions[].conditions[].withinDays",
        "depth": 4,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "data[].trigger.conditions[].conditions[].audienceId",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "data[].trigger.conditions[].conditions[].not",
        "depth": 4,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "data[].trigger.every",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `schedule`: how often it repeats: `day`, `week` or `month`.",
        "values": [
          "day",
          "week",
          "month"
        ]
      },
      {
        "path": "data[].trigger.time",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `schedule` and `date`: the time of day it starts, as `HH:MM` in the time zone of the automation."
      },
      {
        "path": "data[].trigger.days",
        "depth": 2,
        "type": "string[]",
        "required": false,
        "description": "For a weekly `schedule`: the days it runs on, such as `[\"mon\", \"thu\"]`.",
        "values": [
          "sun",
          "mon",
          "tue",
          "wed",
          "thu",
          "fri",
          "sat"
        ],
        "note": "Up to 7 items."
      },
      {
        "path": "data[].trigger.dayOfMonth",
        "depth": 2,
        "type": "integer",
        "required": false,
        "description": "For a monthly `schedule`: the day of the month, from 1 to 28."
      },
      {
        "path": "data[].trigger.property",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `date`: the contact property that holds the date, such as `trial_ends_at`."
      },
      {
        "path": "data[].trigger.offsetDays",
        "depth": 2,
        "type": "integer",
        "required": false,
        "description": "For `date`: how many days after the date to start. A negative number starts before it.",
        "note": "From -365 to 365."
      },
      {
        "path": "data[].trigger.yearly",
        "depth": 2,
        "type": "boolean",
        "required": false,
        "description": "For `date`: `true` to start every year on that day, as for a birthday."
      },
      {
        "path": "data[].settings",
        "depth": 1,
        "type": "object | null",
        "required": true,
        "description": "The rules of this version. `null` for a version published before versions kept their trigger and rules."
      },
      {
        "path": "data[].settings.timezone",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The time zone its times are read in, such as `Europe/London`.",
        "note": "Up to 120 characters."
      },
      {
        "path": "data[].settings.reentry",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "Whether a person can go through it again: `once` (never), `after_exit` (when they are not in it any more) or `always` (every time, even while they are in it).",
        "values": [
          "once",
          "after_exit",
          "always"
        ]
      },
      {
        "path": "data[].settings.reentryAfterDays",
        "depth": 2,
        "type": "integer",
        "required": true,
        "description": "With `after_exit`: how many days have to pass after a run ends. 0 for none.",
        "note": "From 0 to 365."
      },
      {
        "path": "data[].settings.window",
        "depth": 2,
        "type": "object | null",
        "required": true,
        "description": "The sending hours. An email that is due outside them waits until they open. `null` sends at any time."
      },
      {
        "path": "data[].settings.window.days",
        "depth": 3,
        "type": "string[]",
        "required": true,
        "description": "The days emails may go out on, such as `[\"mon\", \"fri\"]`.",
        "values": [
          "sun",
          "mon",
          "tue",
          "wed",
          "thu",
          "fri",
          "sat"
        ],
        "note": "Up to 7 items."
      },
      {
        "path": "data[].settings.window.from",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "When the sending hours open, as `HH:MM`."
      },
      {
        "path": "data[].settings.window.to",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "When they close, as `HH:MM`."
      },
      {
        "path": "data[].settings.exitOn",
        "depth": 2,
        "type": "string[]",
        "required": true,
        "description": "Events that take a person out of the automation when they arrive.",
        "note": "Up to 10 items."
      },
      {
        "path": "data[].settings.respectUnsubscribes",
        "depth": 2,
        "type": "boolean",
        "required": true,
        "description": "`true` for marketing: triggers do not enter an unsubscribed contact (`automations.enroll` does), a run ends at its next email to the contact once the contact has unsubscribed, and emails to contacts carry the unsubscribe link. `false` for mail that always has to arrive, such as receipts."
      },
      {
        "path": "data[].settings.frequencyCap",
        "depth": 2,
        "type": "object | null",
        "required": true,
        "description": "How many emails one person may get in a stretch of time before an email step of this automation holds back. `null` for no cap."
      },
      {
        "path": "data[].settings.frequencyCap.emails",
        "depth": 3,
        "type": "integer",
        "required": true,
        "description": "How many emails a person may get in the stretch of time, from 1 to 50."
      },
      {
        "path": "data[].settings.frequencyCap.within",
        "depth": 3,
        "type": "integer",
        "required": true,
        "description": "How long the stretch of time is, in `unit`s, up to 365 days.",
        "note": "From 1 to 525,600."
      },
      {
        "path": "data[].settings.frequencyCap.unit",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "The unit of `within`: `minutes`, `hours`, `days` or `weeks`.",
        "values": [
          "minutes",
          "hours",
          "days",
          "weeks"
        ]
      },
      {
        "path": "data[].settings.frequencyCap.scope",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "Which emails count: `automation` for the ones this automation sent the person, `workspace` for the ones every automation of the workspace sent them, `all` for every email the workspace sent them, broadcasts and single emails included.",
        "values": [
          "automation",
          "workspace",
          "all"
        ]
      },
      {
        "path": "data[].settings.frequencyCap.action",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "What an email over the cap does: `skip` leaves it out and the run goes on, `wait` holds the run until the person is under the cap again.",
        "values": [
          "skip",
          "wait"
        ]
      },
      {
        "path": "data[].settings.timezoneProperty",
        "depth": 2,
        "type": "string | null",
        "required": true,
        "description": "The contact property that holds each person's own time zone, such as `timezone` with `Europe/Paris` in it. When it is set, the sending hours, the times and dates of `wait_until` and the time of a schedule or date trigger are read in that zone, or in `timezone` for a person whose zone is missing or unknown. `null` reads every time in `timezone`."
      },
      {
        "path": "data[].live",
        "depth": 1,
        "type": "boolean",
        "required": true,
        "description": "`true` for the version that runs now."
      },
      {
        "path": "data[].publishedAt",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "When it was published, or `null` when that was not kept."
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
    ...DOCS_SAMPLE_AUTOMATIONS_VERSION,
    "call": "version",
    "scope": "automations:read",
    "alsoNeeds": null,
    "tool": "automations_version",
    "command": "opensend automations version",
    "sdk": true,
    "signedIn": false,
    "namespace": "automations",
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
        "type": "\"automation_version\"",
        "required": true,
        "description": "Always `automation_version`."
      },
      {
        "path": "automationId",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the automation it is a version of."
      },
      {
        "path": "version",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "The number of the version. The first publish is 1."
      },
      {
        "path": "stepCount",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "How many steps it has."
      },
      {
        "path": "trigger",
        "depth": 0,
        "type": "object | null",
        "required": true,
        "description": "What starts a run in this version. `null` for a version published before versions kept their trigger and rules."
      },
      {
        "path": "trigger.kind",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What starts a run: `event` (an event you send, or a built-in one), `schedule` (a time that repeats, for everyone in an audience), `date` (a date on each contact) or `manual` (only when you enrol someone).",
        "values": [
          "event",
          "schedule",
          "date",
          "manual"
        ]
      },
      {
        "path": "trigger.event",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `event`: the name of the event, such as `order.paid`. The built-in names are `contact.created`, `contact.updated`, `contact.subscribed`, `contact.unsubscribed`, `contact.joined`, `contact.left`, `email.delivered`, `email.opened`, `email.clicked`, `email.bounced`, `email.complained` and `email.received`."
      },
      {
        "path": "trigger.audienceId",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "The audience the automation is for. Needed for `schedule` and `date`. For `event` it limits the automation to contacts of that audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "trigger.match",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "`all` when every condition has to hold, `any` when one is enough. Without it, all.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "trigger.conditions",
        "depth": 1,
        "type": "object[]",
        "required": false,
        "description": "For `event`: tests the event and the person have to pass to start a run. Only `data`, `contact`, `audience`, `subscribed` and `group` tests can be used here.",
        "note": "Up to 10 items."
      },
      {
        "path": "trigger.conditions[].kind",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "trigger.conditions[].field",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "trigger.conditions[].operator",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "trigger.conditions[].value",
        "depth": 2,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "trigger.conditions[].step",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "trigger.conditions[].status",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "trigger.conditions[].event",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "trigger.conditions[].withinDays",
        "depth": 2,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "trigger.conditions[].audienceId",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "trigger.conditions[].not",
        "depth": 2,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "trigger.conditions[].match",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `group`: `all` when every test inside has to hold, `any` when one is enough.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "trigger.conditions[].conditions",
        "depth": 2,
        "type": "object[]",
        "required": false,
        "description": "For `group`: the tests inside it.",
        "note": "Up to 10 items."
      },
      {
        "path": "trigger.conditions[].conditions[].kind",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "trigger.conditions[].conditions[].field",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "trigger.conditions[].conditions[].operator",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "trigger.conditions[].conditions[].value",
        "depth": 3,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "trigger.conditions[].conditions[].step",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "trigger.conditions[].conditions[].status",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "trigger.conditions[].conditions[].event",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "trigger.conditions[].conditions[].withinDays",
        "depth": 3,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "trigger.conditions[].conditions[].audienceId",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "trigger.conditions[].conditions[].not",
        "depth": 3,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "trigger.every",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `schedule`: how often it repeats: `day`, `week` or `month`.",
        "values": [
          "day",
          "week",
          "month"
        ]
      },
      {
        "path": "trigger.time",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `schedule` and `date`: the time of day it starts, as `HH:MM` in the time zone of the automation."
      },
      {
        "path": "trigger.days",
        "depth": 1,
        "type": "string[]",
        "required": false,
        "description": "For a weekly `schedule`: the days it runs on, such as `[\"mon\", \"thu\"]`.",
        "values": [
          "sun",
          "mon",
          "tue",
          "wed",
          "thu",
          "fri",
          "sat"
        ],
        "note": "Up to 7 items."
      },
      {
        "path": "trigger.dayOfMonth",
        "depth": 1,
        "type": "integer",
        "required": false,
        "description": "For a monthly `schedule`: the day of the month, from 1 to 28."
      },
      {
        "path": "trigger.property",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `date`: the contact property that holds the date, such as `trial_ends_at`."
      },
      {
        "path": "trigger.offsetDays",
        "depth": 1,
        "type": "integer",
        "required": false,
        "description": "For `date`: how many days after the date to start. A negative number starts before it.",
        "note": "From -365 to 365."
      },
      {
        "path": "trigger.yearly",
        "depth": 1,
        "type": "boolean",
        "required": false,
        "description": "For `date`: `true` to start every year on that day, as for a birthday."
      },
      {
        "path": "settings",
        "depth": 0,
        "type": "object | null",
        "required": true,
        "description": "The rules of this version. `null` for a version published before versions kept their trigger and rules."
      },
      {
        "path": "settings.timezone",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The time zone its times are read in, such as `Europe/London`.",
        "note": "Up to 120 characters."
      },
      {
        "path": "settings.reentry",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "Whether a person can go through it again: `once` (never), `after_exit` (when they are not in it any more) or `always` (every time, even while they are in it).",
        "values": [
          "once",
          "after_exit",
          "always"
        ]
      },
      {
        "path": "settings.reentryAfterDays",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "With `after_exit`: how many days have to pass after a run ends. 0 for none.",
        "note": "From 0 to 365."
      },
      {
        "path": "settings.window",
        "depth": 1,
        "type": "object | null",
        "required": true,
        "description": "The sending hours. An email that is due outside them waits until they open. `null` sends at any time."
      },
      {
        "path": "settings.window.days",
        "depth": 2,
        "type": "string[]",
        "required": true,
        "description": "The days emails may go out on, such as `[\"mon\", \"fri\"]`.",
        "values": [
          "sun",
          "mon",
          "tue",
          "wed",
          "thu",
          "fri",
          "sat"
        ],
        "note": "Up to 7 items."
      },
      {
        "path": "settings.window.from",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "When the sending hours open, as `HH:MM`."
      },
      {
        "path": "settings.window.to",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "When they close, as `HH:MM`."
      },
      {
        "path": "settings.exitOn",
        "depth": 1,
        "type": "string[]",
        "required": true,
        "description": "Events that take a person out of the automation when they arrive.",
        "note": "Up to 10 items."
      },
      {
        "path": "settings.respectUnsubscribes",
        "depth": 1,
        "type": "boolean",
        "required": true,
        "description": "`true` for marketing: triggers do not enter an unsubscribed contact (`automations.enroll` does), a run ends at its next email to the contact once the contact has unsubscribed, and emails to contacts carry the unsubscribe link. `false` for mail that always has to arrive, such as receipts."
      },
      {
        "path": "settings.frequencyCap",
        "depth": 1,
        "type": "object | null",
        "required": true,
        "description": "How many emails one person may get in a stretch of time before an email step of this automation holds back. `null` for no cap."
      },
      {
        "path": "settings.frequencyCap.emails",
        "depth": 2,
        "type": "integer",
        "required": true,
        "description": "How many emails a person may get in the stretch of time, from 1 to 50."
      },
      {
        "path": "settings.frequencyCap.within",
        "depth": 2,
        "type": "integer",
        "required": true,
        "description": "How long the stretch of time is, in `unit`s, up to 365 days.",
        "note": "From 1 to 525,600."
      },
      {
        "path": "settings.frequencyCap.unit",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The unit of `within`: `minutes`, `hours`, `days` or `weeks`.",
        "values": [
          "minutes",
          "hours",
          "days",
          "weeks"
        ]
      },
      {
        "path": "settings.frequencyCap.scope",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "Which emails count: `automation` for the ones this automation sent the person, `workspace` for the ones every automation of the workspace sent them, `all` for every email the workspace sent them, broadcasts and single emails included.",
        "values": [
          "automation",
          "workspace",
          "all"
        ]
      },
      {
        "path": "settings.frequencyCap.action",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What an email over the cap does: `skip` leaves it out and the run goes on, `wait` holds the run until the person is under the cap again.",
        "values": [
          "skip",
          "wait"
        ]
      },
      {
        "path": "settings.timezoneProperty",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The contact property that holds each person's own time zone, such as `timezone` with `Europe/Paris` in it. When it is set, the sending hours, the times and dates of `wait_until` and the time of a schedule or date trigger are read in that zone, or in `timezone` for a person whose zone is missing or unknown. `null` reads every time in `timezone`."
      },
      {
        "path": "live",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "`true` for the version that runs now."
      },
      {
        "path": "publishedAt",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "When it was published, or `null` when that was not kept."
      },
      {
        "path": "steps",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "The steps of this version. The first one is where a run starts."
      },
      {
        "path": "steps[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "An id for the step, unique in the flow: letters, digits and underscores, starting with a letter."
      },
      {
        "path": "steps[].kind",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What the step does: `send_email`, `delay`, `wait_until`, `wait_for_event`, `condition`, `branch`, `split`, `update_contact`, `delete_contact`, `add_to_audience`, `remove_from_audience`, `webhook`, `send_event`, `ask_ai`, `loop` or `exit`.",
        "values": [
          "send_email",
          "delay",
          "wait_until",
          "wait_for_event",
          "condition",
          "branch",
          "split",
          "update_contact",
          "delete_contact",
          "add_to_audience",
          "remove_from_audience",
          "webhook",
          "send_event",
          "ask_ai",
          "loop",
          "exit"
        ]
      },
      {
        "path": "steps[].name",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "A name of your own for the step.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].next",
        "depth": 1,
        "type": "string | null",
        "required": false,
        "description": "The id of the step that follows, or `null` to end the run here. Without it the step after this one in the list follows. For `loop`: the step that follows once the run has gone back `times` times. `exit` and `delete_contact` always end the run."
      },
      {
        "path": "steps[].yes",
        "depth": 1,
        "type": "string | null",
        "required": false,
        "description": "For `condition`, `split` with `percent` and `wait_for_event`: the step that follows when the condition holds, the person lands in the first share, or the event arrives. `null` ends the run."
      },
      {
        "path": "steps[].no",
        "depth": 1,
        "type": "string | null",
        "required": false,
        "description": "For `condition`, `split` with `percent` and `wait_for_event`: the step that follows otherwise. For `branch`: the step that follows when no path holds. `null` ends the run."
      },
      {
        "path": "steps[].from",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the sender, on a verified domain, such as `Acme <hello@mail.example.com>`. With a template that has a sender it can be left out.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].to",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: another recipient than the person of the run, such as a team address.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].replyTo",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the address replies go to. Without it, the one of the template when it has one, then the default of the workspace.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].subject",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the subject line. `{{name}}` slots are filled in.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].html",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the message as HTML. `{{name}}` slots are filled in.",
        "note": "Up to 200,000 characters."
      },
      {
        "path": "steps[].text",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the message as plain text. With a template it replaces the plain text of the template.",
        "note": "Up to 200,000 characters."
      },
      {
        "path": "steps[].template",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the id or the alias of a published template, in place of `html`. A `subject` or `text` on the step replaces the one of the template. Not with `design`.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].design",
        "depth": 1,
        "type": "object",
        "required": false,
        "description": "For `send_email`: the message built from blocks, when the step has one."
      },
      {
        "path": "steps[].design.preview",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The line a mail app shows beside the subject before the message is opened. `{{NAME}}` marks a variable."
      },
      {
        "path": "steps[].design.style",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS for the whole message, by property name. A background colour fills the page, a `maxWidth` centres the content, and `fontFamily`, `fontSize` and `lineHeight` are what text gets unless a block sets its own."
      },
      {
        "path": "steps[].design.dark",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "Colours for the whole message for a reader in dark mode, by property name: `backgroundColor` fills the page, and `color` and `borderColor` go to the content. It takes: color, backgroundColor, borderColor."
      },
      {
        "path": "steps[].design.fonts",
        "depth": 2,
        "type": "object[]",
        "required": false,
        "description": "Fonts the message loads from an address of your own, 4 at most. A block or the page uses one by naming its `family` in `fontFamily`, and gets its `fallback` added for the mail apps that load no web fonts."
      },
      {
        "path": "steps[].design.fonts[].family",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "The name of the font, such as `Inter`. A block or the page uses the font by naming it in `fontFamily`."
      },
      {
        "path": "steps[].design.fonts[].fallback",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "The fonts to use where this one does not load, the one you want most first, such as `Helvetica, Arial, sans-serif`. Pick fonts every device has."
      },
      {
        "path": "steps[].design.fonts[].url",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "The full `https` address of the font file: one this service serves, from an upload or one of the fonts it hosts, or one on your own domain or a CDN, which is copied here before mail links it. It cannot be a variable."
      },
      {
        "path": "steps[].design.fonts[].format",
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
        "path": "steps[].design.fonts[].weight",
        "depth": 3,
        "type": "number | string",
        "required": false,
        "description": "The weight this file holds: a number from 100 to 900 in hundreds, `normal` or `bold`, or for a variable font the lightest and the heaviest it draws, such as `100 900`. Without it, 400."
      },
      {
        "path": "steps[].design.fonts[].style",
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
        "path": "steps[].design.css",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "CSS of your own for the whole message, up to 20000 characters. It goes into the head after the rules the design makes, and reaches a block by its `className`. A rule that has to beat the style a block carries needs `!important`. `</style`, `@import`, `expression(`, `javascript:`, `behavior:`, `-moz-binding` are refused."
      },
      {
        "path": "steps[].design.body",
        "depth": 2,
        "type": "object[]",
        "required": true,
        "description": "The blocks of the message, from top to bottom. A design holds 500 blocks at most, counting the ones inside others, and they sit 8 deep at most."
      },
      {
        "path": "steps[].design.body[].kind",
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
        "path": "steps[].design.body[].id",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "The id of the block. No other block of the design has it."
      },
      {
        "path": "steps[].design.body[].style",
        "depth": 3,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS for the block, by property name, such as `{ \"fontSize\": \"16px\", \"color\": \"#111111\" }`. Only properties that work in mail are taken."
      },
      {
        "path": "steps[].design.body[].align",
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
        "path": "steps[].design.body[].className",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "Class names for the block, one or several with one space between them, such as `hero wide`, 200 characters at most. The `css` of the design reaches the block by them. A name cannot start with `r-`."
      },
      {
        "path": "steps[].design.body[].only",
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
        "path": "steps[].design.body[].phone",
        "depth": 3,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS that takes the place of the style of the block on a phone, a screen up to 600 pixels wide, by property name, such as `{ \"fontSize\": \"14px\", \"padding\": \"12px\" }`. It takes: fontSize, lineHeight, textAlign, padding, paddingTop, paddingRight, paddingBottom, paddingLeft, margin, marginTop, marginRight, marginBottom, marginLeft, width, maxWidth, height."
      },
      {
        "path": "steps[].design.body[].dark",
        "depth": 3,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "Colours that take the place of the ones of the block for a reader in dark mode, by property name, such as `{ \"color\": \"#f4f4f5\" }`. It takes: color, backgroundColor, borderColor."
      },
      {
        "path": "steps[].design.body[].text",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "The words of a block that holds text, up to 20000 characters. `{{NAME}}` marks a variable. A `Markdown` block takes Markdown here, a `CodeBlock` takes the code and an `Html` block takes its HTML, up to 60000 characters."
      },
      {
        "path": "steps[].design.body[].children",
        "depth": 3,
        "type": "unknown[]",
        "required": false,
        "description": "The blocks inside a `Section`, a `Row`, a `Column` or a `Container`, each shaped like a block of `body`. A `Row` takes `Column` blocks only, and a `Column` sits in a `Row` only."
      },
      {
        "path": "steps[].design.body[].href",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "Where a `Button` or a `Link` leads: a full address, or one variable as the whole value, such as `{{URL}}`."
      },
      {
        "path": "steps[].design.body[].target",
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
        "path": "steps[].design.body[].src",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "The address of the picture of an `Img`: a full address, or one variable as the whole value."
      },
      {
        "path": "steps[].design.body[].alt",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "What the picture of an `Img` shows, in words, for someone who cannot see it."
      },
      {
        "path": "steps[].design.body[].width",
        "depth": 3,
        "type": "string | number",
        "required": false,
        "description": "The width of an `Img` or a `Column`: a number of pixels, or a length such as `50%`."
      },
      {
        "path": "steps[].design.body[].height",
        "depth": 3,
        "type": "string | number",
        "required": false,
        "description": "The height of an `Img`: a number of pixels, or a length."
      },
      {
        "path": "steps[].design.body[].valign",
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
        "path": "steps[].design.body[].as",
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
        "path": "steps[].design.body[].language",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "The language of a `CodeBlock`, such as `typescript` or `bash`. One it does not know is shown as plain text."
      },
      {
        "path": "steps[].design.body[].theme",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "The colours of a `CodeBlock`: `oneDark`, `oneLight`, `dracula`, `nord`, `vscDarkPlus`, `vs`, `ghcolors` or `materialLight`. Without it, or with a name it does not know, `oneDark`."
      },
      {
        "path": "steps[].design.body[].lineNumbers",
        "depth": 3,
        "type": "boolean",
        "required": false,
        "description": "Whether a `CodeBlock` numbers its lines."
      },
      {
        "path": "steps[].design.body[].stack",
        "depth": 3,
        "type": "boolean",
        "required": false,
        "description": "`true` puts the columns of a `Row` under each other on a phone. Only a `Row` takes it."
      },
      {
        "path": "steps[].variables",
        "depth": 1,
        "type": "Record<string, string>",
        "required": false,
        "description": "For `send_email`: values for `{{name}}` slots, by name. A value can hold slots of its own. A slot that nothing fills takes the default of the template, then the fallback of the contact property of that name. A slot still empty after that fails the run with `missing_variable`."
      },
      {
        "path": "steps[].topicId",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the id of a topic to send the email on. A person who does not get the topic is skipped at this step and the run goes on, an address that is no contact follows the default of the topic, and the unsubscribe link takes the reader out of that topic only. It is not applied when the step has `to`, or in a test run.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].amount",
        "depth": 1,
        "type": "integer",
        "required": false,
        "description": "For `delay`: how long to wait. For `wait_for_event`: how long to wait for the event before the `no` path is taken, 365 days without it. For `wait_until` with a `date`: how long before or after the date to go on. It can be at most 365 days.",
        "note": "From 1 to 525,600."
      },
      {
        "path": "steps[].unit",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "The unit of `amount`: `minutes`, `hours`, `days` or `weeks`.",
        "values": [
          "minutes",
          "hours",
          "days",
          "weeks"
        ]
      },
      {
        "path": "steps[].time",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `wait_until`: the time of day to go on at, as `HH:MM` in the time zone of the automation. With a `date` that has no time, the time on that day."
      },
      {
        "path": "steps[].date",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `wait_until`: a date to wait for, in place of a time of day. An ISO 8601 date or time such as `2026-12-24` or `2026-12-24T18:00:00Z`, a Unix time, or a slot that holds one, such as `{{starts_at}}`. A date that has passed lets the run go on at once. A date more than 365 days away, or one that cannot be read, fails the run.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].before",
        "depth": 1,
        "type": "boolean",
        "required": false,
        "description": "For `wait_until` with a `date` and an `amount`: `true` to go on that long before the date, such as a day before. Without it, that long after."
      },
      {
        "path": "steps[].days",
        "depth": 1,
        "type": "string[]",
        "required": false,
        "description": "For `wait_until`: the days of the week it may go on, such as `[\"mon\", \"tue\"]`. Without it, any day.",
        "values": [
          "sun",
          "mon",
          "tue",
          "wed",
          "thu",
          "fri",
          "sat"
        ],
        "note": "Up to 7 items."
      },
      {
        "path": "steps[].event",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `wait_for_event`: the name of the event to wait for. For `send_event`: the name of the event to send, one of your own."
      },
      {
        "path": "steps[].match",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "`all` when every condition has to hold, `any` when one is enough. Without it, all.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "steps[].conditions",
        "depth": 1,
        "type": "object[]",
        "required": false,
        "description": "For `condition`: the tests. For `wait_for_event`: tests the event has to pass, where `data` reads the event that arrives.",
        "note": "Up to 10 items."
      },
      {
        "path": "steps[].conditions[].kind",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "steps[].conditions[].field",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].conditions[].operator",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "steps[].conditions[].value",
        "depth": 2,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].conditions[].step",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "steps[].conditions[].status",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "steps[].conditions[].event",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "steps[].conditions[].withinDays",
        "depth": 2,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "steps[].conditions[].audienceId",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].conditions[].not",
        "depth": 2,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "steps[].conditions[].match",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `group`: `all` when every test inside has to hold, `any` when one is enough.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "steps[].conditions[].conditions",
        "depth": 2,
        "type": "object[]",
        "required": false,
        "description": "For `group`: the tests inside it.",
        "note": "Up to 10 items."
      },
      {
        "path": "steps[].conditions[].conditions[].kind",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "steps[].conditions[].conditions[].field",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].conditions[].conditions[].operator",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "steps[].conditions[].conditions[].value",
        "depth": 3,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].conditions[].conditions[].step",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "steps[].conditions[].conditions[].status",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "steps[].conditions[].conditions[].event",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "steps[].conditions[].conditions[].withinDays",
        "depth": 3,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "steps[].conditions[].conditions[].audienceId",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].conditions[].conditions[].not",
        "depth": 3,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "steps[].branches",
        "depth": 1,
        "type": "object[]",
        "required": false,
        "description": "For `branch`: two to eight paths, tested in order. A run takes the first one whose conditions hold, and the `no` path when none does.",
        "note": "Up to 8 items."
      },
      {
        "path": "steps[].branches[].name",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What the path is called. It shows on the canvas and in the run.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].branches[].match",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "`all` when every condition has to hold, `any` when one is enough. Without it, all.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "steps[].branches[].conditions",
        "depth": 2,
        "type": "object[]",
        "required": false,
        "description": "The tests a run has to pass to take this path, as on a `condition` step.",
        "note": "Up to 10 items."
      },
      {
        "path": "steps[].branches[].conditions[].kind",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].field",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].branches[].conditions[].operator",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].value",
        "depth": 3,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].branches[].conditions[].step",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "steps[].branches[].conditions[].status",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].event",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "steps[].branches[].conditions[].withinDays",
        "depth": 3,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "steps[].branches[].conditions[].audienceId",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].branches[].conditions[].not",
        "depth": 3,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "steps[].branches[].conditions[].match",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `group`: `all` when every test inside has to hold, `any` when one is enough.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].conditions",
        "depth": 3,
        "type": "object[]",
        "required": false,
        "description": "For `group`: the tests inside it.",
        "note": "Up to 10 items."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].kind",
        "depth": 4,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].field",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].operator",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].value",
        "depth": 4,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].step",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].status",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].event",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].withinDays",
        "depth": 4,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].audienceId",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].not",
        "depth": 4,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "steps[].branches[].to",
        "depth": 2,
        "type": "string | null",
        "required": false,
        "description": "The id of the step that follows when this path is taken. `null` ends the run."
      },
      {
        "path": "steps[].percent",
        "depth": 1,
        "type": "integer",
        "required": false,
        "description": "For `split` into two: the share of people, in percent, who take the `yes` path. The rest take `no`. Leave it out with `shares`.",
        "note": "From 1 to 99."
      },
      {
        "path": "steps[].shares",
        "depth": 1,
        "type": "object[]",
        "required": false,
        "description": "For `split` into more than two: two to eight shares, each with a name, a percent and the step it leads to, adding up to 100. A run that comes back to the split takes the same share, and a new run draws again. In place of `percent`, `yes` and `no`.",
        "note": "Up to 8 items."
      },
      {
        "path": "steps[].shares[].name",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What the share is called. It shows on the canvas and in the run.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].shares[].percent",
        "depth": 2,
        "type": "integer",
        "required": true,
        "description": "The part of the people who take this share, in percent. The shares add up to 100.",
        "note": "From 1 to 99."
      },
      {
        "path": "steps[].shares[].to",
        "depth": 2,
        "type": "string | null",
        "required": false,
        "description": "The id of the step that follows for this share. `null` ends the run."
      },
      {
        "path": "steps[].back",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `loop`: the id of an earlier step to go back to. Every way from it back to the loop has to pass a wait (`delay`, `wait_for_event`, or `wait_until` with a time of day)."
      },
      {
        "path": "steps[].times",
        "depth": 1,
        "type": "integer",
        "required": false,
        "description": "For `loop`: how many times a run goes back, from 1 to 100. After that it goes on to `next`, and the count starts again the next time the run reaches the loop."
      },
      {
        "path": "steps[].prompt",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `ask_ai`: what to ask the model. `{{name}}` slots are filled from the run, as in an email. The model sees this text and nothing else. A workspace asks the model at most 500 times a day, 20 on the free plan, tests included, and after that the step waits until midnight UTC, or fails in a test.",
        "note": "Up to 4,000 characters."
      },
      {
        "path": "steps[].save",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `ask_ai`: the name the answer is saved under in the data of the run, such as `opening_line`. Later steps use it as `{{opening_line}}`, and a condition reads it as data."
      },
      {
        "path": "steps[].choices",
        "depth": 1,
        "type": "string[]",
        "required": false,
        "description": "For `ask_ai`: two to eight answers the model has to choose from, such as `[\"billing\", \"support\", \"sales\"]`. The choice is saved as written here, or as an empty value when the model picks none of them, so a `branch` after it can follow it.",
        "note": "Up to 8 items."
      },
      {
        "path": "steps[].model",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `ask_ai`: which model answers. `standard` is the model of the assistant, `fast` a smaller one that answers sooner, for short answers and choices. Without it, `standard`.",
        "values": [
          "standard",
          "fast"
        ]
      },
      {
        "path": "steps[].firstName",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `update_contact`: a new first name.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].lastName",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `update_contact`: a new last name.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].properties",
        "depth": 1,
        "type": "Record<string, string | number | boolean | null>",
        "required": false,
        "description": "For `update_contact`: properties to set, by name. `null` removes one. Text can hold `{{name}}` slots."
      },
      {
        "path": "steps[].subscription",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `update_contact`: `subscribed` or `unsubscribed`.",
        "values": [
          "subscribed",
          "unsubscribed"
        ]
      },
      {
        "path": "steps[].audienceId",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `add_to_audience` and `remove_from_audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].webhookId",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `webhook`: the id of the webhook that gets an `automation.step` event.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].data",
        "depth": 1,
        "type": "Record<string, string | number | boolean>",
        "required": false,
        "description": "For `send_event`: values that go with the event, by name. Text can hold `{{name}}` slots."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_AUTOMATIONS_RESTORE,
    "call": "restore",
    "scope": "automations:write",
    "alsoNeeds": null,
    "tool": "automations_restore",
    "command": "opensend automations restore",
    "sdk": true,
    "signedIn": false,
    "namespace": "automations",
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
        "type": "\"automation\"",
        "required": true,
        "description": "Always `automation`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the automation."
      },
      {
        "path": "name",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The name of the automation."
      },
      {
        "path": "description",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "A sentence about what it is for. Empty when none was given."
      },
      {
        "path": "status",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "`draft` until it is published, `active` while people can enter, `paused` when it is held.",
        "values": [
          "draft",
          "active",
          "paused"
        ]
      },
      {
        "path": "pausedReason",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "Why it is paused: `manual` when a person paused it, what stopped working (`sender`, `template`, `audience`, `webhook`, or `model` when no model is connected for an AI step), or `limit` when the plan has no emails left this month, which ends by itself once the month has turned, the plan is larger or an open invoice for extra emails is paid. `null` while it is not paused.",
        "values": [
          "manual",
          "sender",
          "template",
          "audience",
          "webhook",
          "limit",
          "model"
        ]
      },
      {
        "path": "pausedDetail",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "More about why it is paused. Empty when a person paused it."
      },
      {
        "path": "trigger",
        "depth": 0,
        "type": "object",
        "required": true,
        "description": "What starts a run, in the copy you edit."
      },
      {
        "path": "trigger.kind",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What starts a run: `event` (an event you send, or a built-in one), `schedule` (a time that repeats, for everyone in an audience), `date` (a date on each contact) or `manual` (only when you enrol someone).",
        "values": [
          "event",
          "schedule",
          "date",
          "manual"
        ]
      },
      {
        "path": "trigger.event",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `event`: the name of the event, such as `order.paid`. The built-in names are `contact.created`, `contact.updated`, `contact.subscribed`, `contact.unsubscribed`, `contact.joined`, `contact.left`, `email.delivered`, `email.opened`, `email.clicked`, `email.bounced`, `email.complained` and `email.received`."
      },
      {
        "path": "trigger.audienceId",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "The audience the automation is for. Needed for `schedule` and `date`. For `event` it limits the automation to contacts of that audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "trigger.match",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "`all` when every condition has to hold, `any` when one is enough. Without it, all.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "trigger.conditions",
        "depth": 1,
        "type": "object[]",
        "required": false,
        "description": "For `event`: tests the event and the person have to pass to start a run. Only `data`, `contact`, `audience`, `subscribed` and `group` tests can be used here.",
        "note": "Up to 10 items."
      },
      {
        "path": "trigger.conditions[].kind",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "trigger.conditions[].field",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "trigger.conditions[].operator",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "trigger.conditions[].value",
        "depth": 2,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "trigger.conditions[].step",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "trigger.conditions[].status",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "trigger.conditions[].event",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "trigger.conditions[].withinDays",
        "depth": 2,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "trigger.conditions[].audienceId",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "trigger.conditions[].not",
        "depth": 2,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "trigger.conditions[].match",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `group`: `all` when every test inside has to hold, `any` when one is enough.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "trigger.conditions[].conditions",
        "depth": 2,
        "type": "object[]",
        "required": false,
        "description": "For `group`: the tests inside it.",
        "note": "Up to 10 items."
      },
      {
        "path": "trigger.conditions[].conditions[].kind",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "trigger.conditions[].conditions[].field",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "trigger.conditions[].conditions[].operator",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "trigger.conditions[].conditions[].value",
        "depth": 3,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "trigger.conditions[].conditions[].step",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "trigger.conditions[].conditions[].status",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "trigger.conditions[].conditions[].event",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "trigger.conditions[].conditions[].withinDays",
        "depth": 3,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "trigger.conditions[].conditions[].audienceId",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "trigger.conditions[].conditions[].not",
        "depth": 3,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "trigger.every",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `schedule`: how often it repeats: `day`, `week` or `month`.",
        "values": [
          "day",
          "week",
          "month"
        ]
      },
      {
        "path": "trigger.time",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `schedule` and `date`: the time of day it starts, as `HH:MM` in the time zone of the automation."
      },
      {
        "path": "trigger.days",
        "depth": 1,
        "type": "string[]",
        "required": false,
        "description": "For a weekly `schedule`: the days it runs on, such as `[\"mon\", \"thu\"]`.",
        "values": [
          "sun",
          "mon",
          "tue",
          "wed",
          "thu",
          "fri",
          "sat"
        ],
        "note": "Up to 7 items."
      },
      {
        "path": "trigger.dayOfMonth",
        "depth": 1,
        "type": "integer",
        "required": false,
        "description": "For a monthly `schedule`: the day of the month, from 1 to 28."
      },
      {
        "path": "trigger.property",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `date`: the contact property that holds the date, such as `trial_ends_at`."
      },
      {
        "path": "trigger.offsetDays",
        "depth": 1,
        "type": "integer",
        "required": false,
        "description": "For `date`: how many days after the date to start. A negative number starts before it.",
        "note": "From -365 to 365."
      },
      {
        "path": "trigger.yearly",
        "depth": 1,
        "type": "boolean",
        "required": false,
        "description": "For `date`: `true` to start every year on that day, as for a birthday."
      },
      {
        "path": "settings",
        "depth": 0,
        "type": "object",
        "required": true,
        "description": "The rules of the automation, in the copy you edit."
      },
      {
        "path": "settings.timezone",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The time zone its times are read in, such as `Europe/London`.",
        "note": "Up to 120 characters."
      },
      {
        "path": "settings.reentry",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "Whether a person can go through it again: `once` (never), `after_exit` (when they are not in it any more) or `always` (every time, even while they are in it).",
        "values": [
          "once",
          "after_exit",
          "always"
        ]
      },
      {
        "path": "settings.reentryAfterDays",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "With `after_exit`: how many days have to pass after a run ends. 0 for none.",
        "note": "From 0 to 365."
      },
      {
        "path": "settings.window",
        "depth": 1,
        "type": "object | null",
        "required": true,
        "description": "The sending hours. An email that is due outside them waits until they open. `null` sends at any time."
      },
      {
        "path": "settings.window.days",
        "depth": 2,
        "type": "string[]",
        "required": true,
        "description": "The days emails may go out on, such as `[\"mon\", \"fri\"]`.",
        "values": [
          "sun",
          "mon",
          "tue",
          "wed",
          "thu",
          "fri",
          "sat"
        ],
        "note": "Up to 7 items."
      },
      {
        "path": "settings.window.from",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "When the sending hours open, as `HH:MM`."
      },
      {
        "path": "settings.window.to",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "When they close, as `HH:MM`."
      },
      {
        "path": "settings.exitOn",
        "depth": 1,
        "type": "string[]",
        "required": true,
        "description": "Events that take a person out of the automation when they arrive.",
        "note": "Up to 10 items."
      },
      {
        "path": "settings.respectUnsubscribes",
        "depth": 1,
        "type": "boolean",
        "required": true,
        "description": "`true` for marketing: triggers do not enter an unsubscribed contact (`automations.enroll` does), a run ends at its next email to the contact once the contact has unsubscribed, and emails to contacts carry the unsubscribe link. `false` for mail that always has to arrive, such as receipts."
      },
      {
        "path": "settings.frequencyCap",
        "depth": 1,
        "type": "object | null",
        "required": true,
        "description": "How many emails one person may get in a stretch of time before an email step of this automation holds back. `null` for no cap."
      },
      {
        "path": "settings.frequencyCap.emails",
        "depth": 2,
        "type": "integer",
        "required": true,
        "description": "How many emails a person may get in the stretch of time, from 1 to 50."
      },
      {
        "path": "settings.frequencyCap.within",
        "depth": 2,
        "type": "integer",
        "required": true,
        "description": "How long the stretch of time is, in `unit`s, up to 365 days.",
        "note": "From 1 to 525,600."
      },
      {
        "path": "settings.frequencyCap.unit",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The unit of `within`: `minutes`, `hours`, `days` or `weeks`.",
        "values": [
          "minutes",
          "hours",
          "days",
          "weeks"
        ]
      },
      {
        "path": "settings.frequencyCap.scope",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "Which emails count: `automation` for the ones this automation sent the person, `workspace` for the ones every automation of the workspace sent them, `all` for every email the workspace sent them, broadcasts and single emails included.",
        "values": [
          "automation",
          "workspace",
          "all"
        ]
      },
      {
        "path": "settings.frequencyCap.action",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What an email over the cap does: `skip` leaves it out and the run goes on, `wait` holds the run until the person is under the cap again.",
        "values": [
          "skip",
          "wait"
        ]
      },
      {
        "path": "settings.timezoneProperty",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The contact property that holds each person's own time zone, such as `timezone` with `Europe/Paris` in it. When it is set, the sending hours, the times and dates of `wait_until` and the time of a schedule or date trigger are read in that zone, or in `timezone` for a person whose zone is missing or unknown. `null` reads every time in `timezone`."
      },
      {
        "path": "stepCount",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "How many steps the copy you edit has."
      },
      {
        "path": "version",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "The number of the published version. 0 when it was never published."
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
        "description": "`true` when the copy you edit differs from the published one."
      },
      {
        "path": "stats",
        "depth": 0,
        "type": "object",
        "required": true,
        "description": "What its runs have done so far."
      },
      {
        "path": "stats.entered",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs have started."
      },
      {
        "path": "stats.active",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs are going on now."
      },
      {
        "path": "stats.completed",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs reached the end of their path."
      },
      {
        "path": "stats.exited",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs left early."
      },
      {
        "path": "stats.failed",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs ended on a step that failed."
      },
      {
        "path": "stats.canceled",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs were cancelled."
      },
      {
        "path": "stats.sent",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many emails its runs sent."
      },
      {
        "path": "stats.lastRunAt",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "When a run last started, or `null`."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the automation was made."
      },
      {
        "path": "updatedAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When it was last changed."
      },
      {
        "path": "steps",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "The steps of the copy you edit. The first one is where a run starts."
      },
      {
        "path": "steps[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "An id for the step, unique in the flow: letters, digits and underscores, starting with a letter."
      },
      {
        "path": "steps[].kind",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What the step does: `send_email`, `delay`, `wait_until`, `wait_for_event`, `condition`, `branch`, `split`, `update_contact`, `delete_contact`, `add_to_audience`, `remove_from_audience`, `webhook`, `send_event`, `ask_ai`, `loop` or `exit`.",
        "values": [
          "send_email",
          "delay",
          "wait_until",
          "wait_for_event",
          "condition",
          "branch",
          "split",
          "update_contact",
          "delete_contact",
          "add_to_audience",
          "remove_from_audience",
          "webhook",
          "send_event",
          "ask_ai",
          "loop",
          "exit"
        ]
      },
      {
        "path": "steps[].name",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "A name of your own for the step.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].next",
        "depth": 1,
        "type": "string | null",
        "required": false,
        "description": "The id of the step that follows, or `null` to end the run here. Without it the step after this one in the list follows. For `loop`: the step that follows once the run has gone back `times` times. `exit` and `delete_contact` always end the run."
      },
      {
        "path": "steps[].yes",
        "depth": 1,
        "type": "string | null",
        "required": false,
        "description": "For `condition`, `split` with `percent` and `wait_for_event`: the step that follows when the condition holds, the person lands in the first share, or the event arrives. `null` ends the run."
      },
      {
        "path": "steps[].no",
        "depth": 1,
        "type": "string | null",
        "required": false,
        "description": "For `condition`, `split` with `percent` and `wait_for_event`: the step that follows otherwise. For `branch`: the step that follows when no path holds. `null` ends the run."
      },
      {
        "path": "steps[].from",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the sender, on a verified domain, such as `Acme <hello@mail.example.com>`. With a template that has a sender it can be left out.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].to",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: another recipient than the person of the run, such as a team address.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].replyTo",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the address replies go to. Without it, the one of the template when it has one, then the default of the workspace.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].subject",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the subject line. `{{name}}` slots are filled in.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].html",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the message as HTML. `{{name}}` slots are filled in.",
        "note": "Up to 200,000 characters."
      },
      {
        "path": "steps[].text",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the message as plain text. With a template it replaces the plain text of the template.",
        "note": "Up to 200,000 characters."
      },
      {
        "path": "steps[].template",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the id or the alias of a published template, in place of `html`. A `subject` or `text` on the step replaces the one of the template. Not with `design`.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].design",
        "depth": 1,
        "type": "object",
        "required": false,
        "description": "For `send_email`: the message built from blocks, when the step has one."
      },
      {
        "path": "steps[].design.preview",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The line a mail app shows beside the subject before the message is opened. `{{NAME}}` marks a variable."
      },
      {
        "path": "steps[].design.style",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS for the whole message, by property name. A background colour fills the page, a `maxWidth` centres the content, and `fontFamily`, `fontSize` and `lineHeight` are what text gets unless a block sets its own."
      },
      {
        "path": "steps[].design.dark",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "Colours for the whole message for a reader in dark mode, by property name: `backgroundColor` fills the page, and `color` and `borderColor` go to the content. It takes: color, backgroundColor, borderColor."
      },
      {
        "path": "steps[].design.fonts",
        "depth": 2,
        "type": "object[]",
        "required": false,
        "description": "Fonts the message loads from an address of your own, 4 at most. A block or the page uses one by naming its `family` in `fontFamily`, and gets its `fallback` added for the mail apps that load no web fonts."
      },
      {
        "path": "steps[].design.fonts[].family",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "The name of the font, such as `Inter`. A block or the page uses the font by naming it in `fontFamily`."
      },
      {
        "path": "steps[].design.fonts[].fallback",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "The fonts to use where this one does not load, the one you want most first, such as `Helvetica, Arial, sans-serif`. Pick fonts every device has."
      },
      {
        "path": "steps[].design.fonts[].url",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "The full `https` address of the font file: one this service serves, from an upload or one of the fonts it hosts, or one on your own domain or a CDN, which is copied here before mail links it. It cannot be a variable."
      },
      {
        "path": "steps[].design.fonts[].format",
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
        "path": "steps[].design.fonts[].weight",
        "depth": 3,
        "type": "number | string",
        "required": false,
        "description": "The weight this file holds: a number from 100 to 900 in hundreds, `normal` or `bold`, or for a variable font the lightest and the heaviest it draws, such as `100 900`. Without it, 400."
      },
      {
        "path": "steps[].design.fonts[].style",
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
        "path": "steps[].design.css",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "CSS of your own for the whole message, up to 20000 characters. It goes into the head after the rules the design makes, and reaches a block by its `className`. A rule that has to beat the style a block carries needs `!important`. `</style`, `@import`, `expression(`, `javascript:`, `behavior:`, `-moz-binding` are refused."
      },
      {
        "path": "steps[].design.body",
        "depth": 2,
        "type": "object[]",
        "required": true,
        "description": "The blocks of the message, from top to bottom. A design holds 500 blocks at most, counting the ones inside others, and they sit 8 deep at most."
      },
      {
        "path": "steps[].design.body[].kind",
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
        "path": "steps[].design.body[].id",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "The id of the block. No other block of the design has it."
      },
      {
        "path": "steps[].design.body[].style",
        "depth": 3,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS for the block, by property name, such as `{ \"fontSize\": \"16px\", \"color\": \"#111111\" }`. Only properties that work in mail are taken."
      },
      {
        "path": "steps[].design.body[].align",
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
        "path": "steps[].design.body[].className",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "Class names for the block, one or several with one space between them, such as `hero wide`, 200 characters at most. The `css` of the design reaches the block by them. A name cannot start with `r-`."
      },
      {
        "path": "steps[].design.body[].only",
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
        "path": "steps[].design.body[].phone",
        "depth": 3,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS that takes the place of the style of the block on a phone, a screen up to 600 pixels wide, by property name, such as `{ \"fontSize\": \"14px\", \"padding\": \"12px\" }`. It takes: fontSize, lineHeight, textAlign, padding, paddingTop, paddingRight, paddingBottom, paddingLeft, margin, marginTop, marginRight, marginBottom, marginLeft, width, maxWidth, height."
      },
      {
        "path": "steps[].design.body[].dark",
        "depth": 3,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "Colours that take the place of the ones of the block for a reader in dark mode, by property name, such as `{ \"color\": \"#f4f4f5\" }`. It takes: color, backgroundColor, borderColor."
      },
      {
        "path": "steps[].design.body[].text",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "The words of a block that holds text, up to 20000 characters. `{{NAME}}` marks a variable. A `Markdown` block takes Markdown here, a `CodeBlock` takes the code and an `Html` block takes its HTML, up to 60000 characters."
      },
      {
        "path": "steps[].design.body[].children",
        "depth": 3,
        "type": "unknown[]",
        "required": false,
        "description": "The blocks inside a `Section`, a `Row`, a `Column` or a `Container`, each shaped like a block of `body`. A `Row` takes `Column` blocks only, and a `Column` sits in a `Row` only."
      },
      {
        "path": "steps[].design.body[].href",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "Where a `Button` or a `Link` leads: a full address, or one variable as the whole value, such as `{{URL}}`."
      },
      {
        "path": "steps[].design.body[].target",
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
        "path": "steps[].design.body[].src",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "The address of the picture of an `Img`: a full address, or one variable as the whole value."
      },
      {
        "path": "steps[].design.body[].alt",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "What the picture of an `Img` shows, in words, for someone who cannot see it."
      },
      {
        "path": "steps[].design.body[].width",
        "depth": 3,
        "type": "string | number",
        "required": false,
        "description": "The width of an `Img` or a `Column`: a number of pixels, or a length such as `50%`."
      },
      {
        "path": "steps[].design.body[].height",
        "depth": 3,
        "type": "string | number",
        "required": false,
        "description": "The height of an `Img`: a number of pixels, or a length."
      },
      {
        "path": "steps[].design.body[].valign",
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
        "path": "steps[].design.body[].as",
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
        "path": "steps[].design.body[].language",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "The language of a `CodeBlock`, such as `typescript` or `bash`. One it does not know is shown as plain text."
      },
      {
        "path": "steps[].design.body[].theme",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "The colours of a `CodeBlock`: `oneDark`, `oneLight`, `dracula`, `nord`, `vscDarkPlus`, `vs`, `ghcolors` or `materialLight`. Without it, or with a name it does not know, `oneDark`."
      },
      {
        "path": "steps[].design.body[].lineNumbers",
        "depth": 3,
        "type": "boolean",
        "required": false,
        "description": "Whether a `CodeBlock` numbers its lines."
      },
      {
        "path": "steps[].design.body[].stack",
        "depth": 3,
        "type": "boolean",
        "required": false,
        "description": "`true` puts the columns of a `Row` under each other on a phone. Only a `Row` takes it."
      },
      {
        "path": "steps[].variables",
        "depth": 1,
        "type": "Record<string, string>",
        "required": false,
        "description": "For `send_email`: values for `{{name}}` slots, by name. A value can hold slots of its own. A slot that nothing fills takes the default of the template, then the fallback of the contact property of that name. A slot still empty after that fails the run with `missing_variable`."
      },
      {
        "path": "steps[].topicId",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the id of a topic to send the email on. A person who does not get the topic is skipped at this step and the run goes on, an address that is no contact follows the default of the topic, and the unsubscribe link takes the reader out of that topic only. It is not applied when the step has `to`, or in a test run.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].amount",
        "depth": 1,
        "type": "integer",
        "required": false,
        "description": "For `delay`: how long to wait. For `wait_for_event`: how long to wait for the event before the `no` path is taken, 365 days without it. For `wait_until` with a `date`: how long before or after the date to go on. It can be at most 365 days.",
        "note": "From 1 to 525,600."
      },
      {
        "path": "steps[].unit",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "The unit of `amount`: `minutes`, `hours`, `days` or `weeks`.",
        "values": [
          "minutes",
          "hours",
          "days",
          "weeks"
        ]
      },
      {
        "path": "steps[].time",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `wait_until`: the time of day to go on at, as `HH:MM` in the time zone of the automation. With a `date` that has no time, the time on that day."
      },
      {
        "path": "steps[].date",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `wait_until`: a date to wait for, in place of a time of day. An ISO 8601 date or time such as `2026-12-24` or `2026-12-24T18:00:00Z`, a Unix time, or a slot that holds one, such as `{{starts_at}}`. A date that has passed lets the run go on at once. A date more than 365 days away, or one that cannot be read, fails the run.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].before",
        "depth": 1,
        "type": "boolean",
        "required": false,
        "description": "For `wait_until` with a `date` and an `amount`: `true` to go on that long before the date, such as a day before. Without it, that long after."
      },
      {
        "path": "steps[].days",
        "depth": 1,
        "type": "string[]",
        "required": false,
        "description": "For `wait_until`: the days of the week it may go on, such as `[\"mon\", \"tue\"]`. Without it, any day.",
        "values": [
          "sun",
          "mon",
          "tue",
          "wed",
          "thu",
          "fri",
          "sat"
        ],
        "note": "Up to 7 items."
      },
      {
        "path": "steps[].event",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `wait_for_event`: the name of the event to wait for. For `send_event`: the name of the event to send, one of your own."
      },
      {
        "path": "steps[].match",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "`all` when every condition has to hold, `any` when one is enough. Without it, all.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "steps[].conditions",
        "depth": 1,
        "type": "object[]",
        "required": false,
        "description": "For `condition`: the tests. For `wait_for_event`: tests the event has to pass, where `data` reads the event that arrives.",
        "note": "Up to 10 items."
      },
      {
        "path": "steps[].conditions[].kind",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "steps[].conditions[].field",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].conditions[].operator",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "steps[].conditions[].value",
        "depth": 2,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].conditions[].step",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "steps[].conditions[].status",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "steps[].conditions[].event",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "steps[].conditions[].withinDays",
        "depth": 2,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "steps[].conditions[].audienceId",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].conditions[].not",
        "depth": 2,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "steps[].conditions[].match",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `group`: `all` when every test inside has to hold, `any` when one is enough.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "steps[].conditions[].conditions",
        "depth": 2,
        "type": "object[]",
        "required": false,
        "description": "For `group`: the tests inside it.",
        "note": "Up to 10 items."
      },
      {
        "path": "steps[].conditions[].conditions[].kind",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "steps[].conditions[].conditions[].field",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].conditions[].conditions[].operator",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "steps[].conditions[].conditions[].value",
        "depth": 3,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].conditions[].conditions[].step",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "steps[].conditions[].conditions[].status",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "steps[].conditions[].conditions[].event",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "steps[].conditions[].conditions[].withinDays",
        "depth": 3,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "steps[].conditions[].conditions[].audienceId",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].conditions[].conditions[].not",
        "depth": 3,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "steps[].branches",
        "depth": 1,
        "type": "object[]",
        "required": false,
        "description": "For `branch`: two to eight paths, tested in order. A run takes the first one whose conditions hold, and the `no` path when none does.",
        "note": "Up to 8 items."
      },
      {
        "path": "steps[].branches[].name",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What the path is called. It shows on the canvas and in the run.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].branches[].match",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "`all` when every condition has to hold, `any` when one is enough. Without it, all.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "steps[].branches[].conditions",
        "depth": 2,
        "type": "object[]",
        "required": false,
        "description": "The tests a run has to pass to take this path, as on a `condition` step.",
        "note": "Up to 10 items."
      },
      {
        "path": "steps[].branches[].conditions[].kind",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].field",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].branches[].conditions[].operator",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].value",
        "depth": 3,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].branches[].conditions[].step",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "steps[].branches[].conditions[].status",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].event",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "steps[].branches[].conditions[].withinDays",
        "depth": 3,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "steps[].branches[].conditions[].audienceId",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].branches[].conditions[].not",
        "depth": 3,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "steps[].branches[].conditions[].match",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `group`: `all` when every test inside has to hold, `any` when one is enough.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].conditions",
        "depth": 3,
        "type": "object[]",
        "required": false,
        "description": "For `group`: the tests inside it.",
        "note": "Up to 10 items."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].kind",
        "depth": 4,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].field",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].operator",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].value",
        "depth": 4,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].step",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].status",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].event",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].withinDays",
        "depth": 4,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].audienceId",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].not",
        "depth": 4,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "steps[].branches[].to",
        "depth": 2,
        "type": "string | null",
        "required": false,
        "description": "The id of the step that follows when this path is taken. `null` ends the run."
      },
      {
        "path": "steps[].percent",
        "depth": 1,
        "type": "integer",
        "required": false,
        "description": "For `split` into two: the share of people, in percent, who take the `yes` path. The rest take `no`. Leave it out with `shares`.",
        "note": "From 1 to 99."
      },
      {
        "path": "steps[].shares",
        "depth": 1,
        "type": "object[]",
        "required": false,
        "description": "For `split` into more than two: two to eight shares, each with a name, a percent and the step it leads to, adding up to 100. A run that comes back to the split takes the same share, and a new run draws again. In place of `percent`, `yes` and `no`.",
        "note": "Up to 8 items."
      },
      {
        "path": "steps[].shares[].name",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What the share is called. It shows on the canvas and in the run.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].shares[].percent",
        "depth": 2,
        "type": "integer",
        "required": true,
        "description": "The part of the people who take this share, in percent. The shares add up to 100.",
        "note": "From 1 to 99."
      },
      {
        "path": "steps[].shares[].to",
        "depth": 2,
        "type": "string | null",
        "required": false,
        "description": "The id of the step that follows for this share. `null` ends the run."
      },
      {
        "path": "steps[].back",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `loop`: the id of an earlier step to go back to. Every way from it back to the loop has to pass a wait (`delay`, `wait_for_event`, or `wait_until` with a time of day)."
      },
      {
        "path": "steps[].times",
        "depth": 1,
        "type": "integer",
        "required": false,
        "description": "For `loop`: how many times a run goes back, from 1 to 100. After that it goes on to `next`, and the count starts again the next time the run reaches the loop."
      },
      {
        "path": "steps[].prompt",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `ask_ai`: what to ask the model. `{{name}}` slots are filled from the run, as in an email. The model sees this text and nothing else. A workspace asks the model at most 500 times a day, 20 on the free plan, tests included, and after that the step waits until midnight UTC, or fails in a test.",
        "note": "Up to 4,000 characters."
      },
      {
        "path": "steps[].save",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `ask_ai`: the name the answer is saved under in the data of the run, such as `opening_line`. Later steps use it as `{{opening_line}}`, and a condition reads it as data."
      },
      {
        "path": "steps[].choices",
        "depth": 1,
        "type": "string[]",
        "required": false,
        "description": "For `ask_ai`: two to eight answers the model has to choose from, such as `[\"billing\", \"support\", \"sales\"]`. The choice is saved as written here, or as an empty value when the model picks none of them, so a `branch` after it can follow it.",
        "note": "Up to 8 items."
      },
      {
        "path": "steps[].model",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `ask_ai`: which model answers. `standard` is the model of the assistant, `fast` a smaller one that answers sooner, for short answers and choices. Without it, `standard`.",
        "values": [
          "standard",
          "fast"
        ]
      },
      {
        "path": "steps[].firstName",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `update_contact`: a new first name.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].lastName",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `update_contact`: a new last name.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].properties",
        "depth": 1,
        "type": "Record<string, string | number | boolean | null>",
        "required": false,
        "description": "For `update_contact`: properties to set, by name. `null` removes one. Text can hold `{{name}}` slots."
      },
      {
        "path": "steps[].subscription",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `update_contact`: `subscribed` or `unsubscribed`.",
        "values": [
          "subscribed",
          "unsubscribed"
        ]
      },
      {
        "path": "steps[].audienceId",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `add_to_audience` and `remove_from_audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].webhookId",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `webhook`: the id of the webhook that gets an `automation.step` event.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].data",
        "depth": 1,
        "type": "Record<string, string | number | boolean>",
        "required": false,
        "description": "For `send_event`: values that go with the event, by name. Text can hold `{{name}}` slots."
      },
      {
        "path": "problems",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "What is missing or wrong in the copy you edit. Senders, templates, webhooks, audiences and the model of `ask_ai` steps are checked only when you publish or test, so a copy with no problems listed can still be refused."
      },
      {
        "path": "problems[].code",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What kind of problem it is: `missing`, `invalid`, `unknown_step`, `unreachable`, `loop` or `empty`.",
        "values": [
          "missing",
          "invalid",
          "unknown_step",
          "unreachable",
          "loop",
          "empty"
        ]
      },
      {
        "path": "problems[].step",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The id of the step it is about, or `null` for the trigger and the settings."
      },
      {
        "path": "problems[].field",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The field it is about, such as `subject` or `trigger.event`."
      },
      {
        "path": "problems[].message",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The problem in words."
      },
      {
        "path": "problems[].blocking",
        "depth": 1,
        "type": "boolean",
        "required": true,
        "description": "`true` when it has to be fixed before the automation can be published."
      },
      {
        "path": "stepStats",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "What happened at each step, by step id."
      },
      {
        "path": "stepStats[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the step."
      },
      {
        "path": "stepStats[].entered",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs got to this step."
      },
      {
        "path": "stepStats[].here",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs are waiting at this step now."
      },
      {
        "path": "stepStats[].done",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs went past it."
      },
      {
        "path": "stepStats[].failed",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs failed on it."
      },
      {
        "path": "stepStats[].skipped",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs skipped it."
      },
      {
        "path": "stepStats[].sent",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many emails it sent."
      },
      {
        "path": "stepStats[].delivered",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many of those were delivered."
      },
      {
        "path": "stepStats[].opened",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many were opened."
      },
      {
        "path": "stepStats[].clicked",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many had a link clicked."
      },
      {
        "path": "stepStats[].bounced",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many bounced."
      },
      {
        "path": "stepStats[].complained",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many were marked as spam."
      },
      {
        "path": "stepStats[].yes",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs took its `yes` path."
      },
      {
        "path": "stepStats[].no",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs took its `no` path."
      },
      {
        "path": "backfill",
        "depth": 0,
        "type": "object | null",
        "required": true,
        "description": "How far `automations.backfill` got the last time it entered the people who already qualified, or `null` when it never did."
      },
      {
        "path": "backfill.status",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "`running` while contacts are still being looked at, `done` once all of them were.",
        "values": [
          "running",
          "done"
        ]
      },
      {
        "path": "backfill.checked",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many contacts were looked at so far."
      },
      {
        "path": "backfill.entered",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many of them entered the automation."
      },
      {
        "path": "backfill.total",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many contacts there are to look at, as last counted."
      },
      {
        "path": "backfill.startedAt",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When it started."
      },
      {
        "path": "backfill.finishedAt",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "When it ended, or `null` while it runs."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_AUTOMATIONS_BACKFILL,
    "call": "backfill",
    "scope": "automations:write",
    "alsoNeeds": null,
    "tool": "automations_backfill",
    "command": "opensend automations backfill",
    "sdk": true,
    "signedIn": false,
    "namespace": "automations",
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
        "type": "\"automation\"",
        "required": true,
        "description": "Always `automation`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the automation."
      },
      {
        "path": "name",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The name of the automation."
      },
      {
        "path": "description",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "A sentence about what it is for. Empty when none was given."
      },
      {
        "path": "status",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "`draft` until it is published, `active` while people can enter, `paused` when it is held.",
        "values": [
          "draft",
          "active",
          "paused"
        ]
      },
      {
        "path": "pausedReason",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "Why it is paused: `manual` when a person paused it, what stopped working (`sender`, `template`, `audience`, `webhook`, or `model` when no model is connected for an AI step), or `limit` when the plan has no emails left this month, which ends by itself once the month has turned, the plan is larger or an open invoice for extra emails is paid. `null` while it is not paused.",
        "values": [
          "manual",
          "sender",
          "template",
          "audience",
          "webhook",
          "limit",
          "model"
        ]
      },
      {
        "path": "pausedDetail",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "More about why it is paused. Empty when a person paused it."
      },
      {
        "path": "trigger",
        "depth": 0,
        "type": "object",
        "required": true,
        "description": "What starts a run, in the copy you edit."
      },
      {
        "path": "trigger.kind",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What starts a run: `event` (an event you send, or a built-in one), `schedule` (a time that repeats, for everyone in an audience), `date` (a date on each contact) or `manual` (only when you enrol someone).",
        "values": [
          "event",
          "schedule",
          "date",
          "manual"
        ]
      },
      {
        "path": "trigger.event",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `event`: the name of the event, such as `order.paid`. The built-in names are `contact.created`, `contact.updated`, `contact.subscribed`, `contact.unsubscribed`, `contact.joined`, `contact.left`, `email.delivered`, `email.opened`, `email.clicked`, `email.bounced`, `email.complained` and `email.received`."
      },
      {
        "path": "trigger.audienceId",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "The audience the automation is for. Needed for `schedule` and `date`. For `event` it limits the automation to contacts of that audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "trigger.match",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "`all` when every condition has to hold, `any` when one is enough. Without it, all.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "trigger.conditions",
        "depth": 1,
        "type": "object[]",
        "required": false,
        "description": "For `event`: tests the event and the person have to pass to start a run. Only `data`, `contact`, `audience`, `subscribed` and `group` tests can be used here.",
        "note": "Up to 10 items."
      },
      {
        "path": "trigger.conditions[].kind",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "trigger.conditions[].field",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "trigger.conditions[].operator",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "trigger.conditions[].value",
        "depth": 2,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "trigger.conditions[].step",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "trigger.conditions[].status",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "trigger.conditions[].event",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "trigger.conditions[].withinDays",
        "depth": 2,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "trigger.conditions[].audienceId",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "trigger.conditions[].not",
        "depth": 2,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "trigger.conditions[].match",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `group`: `all` when every test inside has to hold, `any` when one is enough.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "trigger.conditions[].conditions",
        "depth": 2,
        "type": "object[]",
        "required": false,
        "description": "For `group`: the tests inside it.",
        "note": "Up to 10 items."
      },
      {
        "path": "trigger.conditions[].conditions[].kind",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "trigger.conditions[].conditions[].field",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "trigger.conditions[].conditions[].operator",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "trigger.conditions[].conditions[].value",
        "depth": 3,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "trigger.conditions[].conditions[].step",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "trigger.conditions[].conditions[].status",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "trigger.conditions[].conditions[].event",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "trigger.conditions[].conditions[].withinDays",
        "depth": 3,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "trigger.conditions[].conditions[].audienceId",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "trigger.conditions[].conditions[].not",
        "depth": 3,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "trigger.every",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `schedule`: how often it repeats: `day`, `week` or `month`.",
        "values": [
          "day",
          "week",
          "month"
        ]
      },
      {
        "path": "trigger.time",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `schedule` and `date`: the time of day it starts, as `HH:MM` in the time zone of the automation."
      },
      {
        "path": "trigger.days",
        "depth": 1,
        "type": "string[]",
        "required": false,
        "description": "For a weekly `schedule`: the days it runs on, such as `[\"mon\", \"thu\"]`.",
        "values": [
          "sun",
          "mon",
          "tue",
          "wed",
          "thu",
          "fri",
          "sat"
        ],
        "note": "Up to 7 items."
      },
      {
        "path": "trigger.dayOfMonth",
        "depth": 1,
        "type": "integer",
        "required": false,
        "description": "For a monthly `schedule`: the day of the month, from 1 to 28."
      },
      {
        "path": "trigger.property",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `date`: the contact property that holds the date, such as `trial_ends_at`."
      },
      {
        "path": "trigger.offsetDays",
        "depth": 1,
        "type": "integer",
        "required": false,
        "description": "For `date`: how many days after the date to start. A negative number starts before it.",
        "note": "From -365 to 365."
      },
      {
        "path": "trigger.yearly",
        "depth": 1,
        "type": "boolean",
        "required": false,
        "description": "For `date`: `true` to start every year on that day, as for a birthday."
      },
      {
        "path": "settings",
        "depth": 0,
        "type": "object",
        "required": true,
        "description": "The rules of the automation, in the copy you edit."
      },
      {
        "path": "settings.timezone",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The time zone its times are read in, such as `Europe/London`.",
        "note": "Up to 120 characters."
      },
      {
        "path": "settings.reentry",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "Whether a person can go through it again: `once` (never), `after_exit` (when they are not in it any more) or `always` (every time, even while they are in it).",
        "values": [
          "once",
          "after_exit",
          "always"
        ]
      },
      {
        "path": "settings.reentryAfterDays",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "With `after_exit`: how many days have to pass after a run ends. 0 for none.",
        "note": "From 0 to 365."
      },
      {
        "path": "settings.window",
        "depth": 1,
        "type": "object | null",
        "required": true,
        "description": "The sending hours. An email that is due outside them waits until they open. `null` sends at any time."
      },
      {
        "path": "settings.window.days",
        "depth": 2,
        "type": "string[]",
        "required": true,
        "description": "The days emails may go out on, such as `[\"mon\", \"fri\"]`.",
        "values": [
          "sun",
          "mon",
          "tue",
          "wed",
          "thu",
          "fri",
          "sat"
        ],
        "note": "Up to 7 items."
      },
      {
        "path": "settings.window.from",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "When the sending hours open, as `HH:MM`."
      },
      {
        "path": "settings.window.to",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "When they close, as `HH:MM`."
      },
      {
        "path": "settings.exitOn",
        "depth": 1,
        "type": "string[]",
        "required": true,
        "description": "Events that take a person out of the automation when they arrive.",
        "note": "Up to 10 items."
      },
      {
        "path": "settings.respectUnsubscribes",
        "depth": 1,
        "type": "boolean",
        "required": true,
        "description": "`true` for marketing: triggers do not enter an unsubscribed contact (`automations.enroll` does), a run ends at its next email to the contact once the contact has unsubscribed, and emails to contacts carry the unsubscribe link. `false` for mail that always has to arrive, such as receipts."
      },
      {
        "path": "settings.frequencyCap",
        "depth": 1,
        "type": "object | null",
        "required": true,
        "description": "How many emails one person may get in a stretch of time before an email step of this automation holds back. `null` for no cap."
      },
      {
        "path": "settings.frequencyCap.emails",
        "depth": 2,
        "type": "integer",
        "required": true,
        "description": "How many emails a person may get in the stretch of time, from 1 to 50."
      },
      {
        "path": "settings.frequencyCap.within",
        "depth": 2,
        "type": "integer",
        "required": true,
        "description": "How long the stretch of time is, in `unit`s, up to 365 days.",
        "note": "From 1 to 525,600."
      },
      {
        "path": "settings.frequencyCap.unit",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The unit of `within`: `minutes`, `hours`, `days` or `weeks`.",
        "values": [
          "minutes",
          "hours",
          "days",
          "weeks"
        ]
      },
      {
        "path": "settings.frequencyCap.scope",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "Which emails count: `automation` for the ones this automation sent the person, `workspace` for the ones every automation of the workspace sent them, `all` for every email the workspace sent them, broadcasts and single emails included.",
        "values": [
          "automation",
          "workspace",
          "all"
        ]
      },
      {
        "path": "settings.frequencyCap.action",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What an email over the cap does: `skip` leaves it out and the run goes on, `wait` holds the run until the person is under the cap again.",
        "values": [
          "skip",
          "wait"
        ]
      },
      {
        "path": "settings.timezoneProperty",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The contact property that holds each person's own time zone, such as `timezone` with `Europe/Paris` in it. When it is set, the sending hours, the times and dates of `wait_until` and the time of a schedule or date trigger are read in that zone, or in `timezone` for a person whose zone is missing or unknown. `null` reads every time in `timezone`."
      },
      {
        "path": "stepCount",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "How many steps the copy you edit has."
      },
      {
        "path": "version",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "The number of the published version. 0 when it was never published."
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
        "description": "`true` when the copy you edit differs from the published one."
      },
      {
        "path": "stats",
        "depth": 0,
        "type": "object",
        "required": true,
        "description": "What its runs have done so far."
      },
      {
        "path": "stats.entered",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs have started."
      },
      {
        "path": "stats.active",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs are going on now."
      },
      {
        "path": "stats.completed",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs reached the end of their path."
      },
      {
        "path": "stats.exited",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs left early."
      },
      {
        "path": "stats.failed",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs ended on a step that failed."
      },
      {
        "path": "stats.canceled",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs were cancelled."
      },
      {
        "path": "stats.sent",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many emails its runs sent."
      },
      {
        "path": "stats.lastRunAt",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "When a run last started, or `null`."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the automation was made."
      },
      {
        "path": "updatedAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When it was last changed."
      },
      {
        "path": "steps",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "The steps of the copy you edit. The first one is where a run starts."
      },
      {
        "path": "steps[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "An id for the step, unique in the flow: letters, digits and underscores, starting with a letter."
      },
      {
        "path": "steps[].kind",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What the step does: `send_email`, `delay`, `wait_until`, `wait_for_event`, `condition`, `branch`, `split`, `update_contact`, `delete_contact`, `add_to_audience`, `remove_from_audience`, `webhook`, `send_event`, `ask_ai`, `loop` or `exit`.",
        "values": [
          "send_email",
          "delay",
          "wait_until",
          "wait_for_event",
          "condition",
          "branch",
          "split",
          "update_contact",
          "delete_contact",
          "add_to_audience",
          "remove_from_audience",
          "webhook",
          "send_event",
          "ask_ai",
          "loop",
          "exit"
        ]
      },
      {
        "path": "steps[].name",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "A name of your own for the step.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].next",
        "depth": 1,
        "type": "string | null",
        "required": false,
        "description": "The id of the step that follows, or `null` to end the run here. Without it the step after this one in the list follows. For `loop`: the step that follows once the run has gone back `times` times. `exit` and `delete_contact` always end the run."
      },
      {
        "path": "steps[].yes",
        "depth": 1,
        "type": "string | null",
        "required": false,
        "description": "For `condition`, `split` with `percent` and `wait_for_event`: the step that follows when the condition holds, the person lands in the first share, or the event arrives. `null` ends the run."
      },
      {
        "path": "steps[].no",
        "depth": 1,
        "type": "string | null",
        "required": false,
        "description": "For `condition`, `split` with `percent` and `wait_for_event`: the step that follows otherwise. For `branch`: the step that follows when no path holds. `null` ends the run."
      },
      {
        "path": "steps[].from",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the sender, on a verified domain, such as `Acme <hello@mail.example.com>`. With a template that has a sender it can be left out.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].to",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: another recipient than the person of the run, such as a team address.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].replyTo",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the address replies go to. Without it, the one of the template when it has one, then the default of the workspace.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].subject",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the subject line. `{{name}}` slots are filled in.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].html",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the message as HTML. `{{name}}` slots are filled in.",
        "note": "Up to 200,000 characters."
      },
      {
        "path": "steps[].text",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the message as plain text. With a template it replaces the plain text of the template.",
        "note": "Up to 200,000 characters."
      },
      {
        "path": "steps[].template",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the id or the alias of a published template, in place of `html`. A `subject` or `text` on the step replaces the one of the template. Not with `design`.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].design",
        "depth": 1,
        "type": "object",
        "required": false,
        "description": "For `send_email`: the message built from blocks, when the step has one."
      },
      {
        "path": "steps[].design.preview",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The line a mail app shows beside the subject before the message is opened. `{{NAME}}` marks a variable."
      },
      {
        "path": "steps[].design.style",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS for the whole message, by property name. A background colour fills the page, a `maxWidth` centres the content, and `fontFamily`, `fontSize` and `lineHeight` are what text gets unless a block sets its own."
      },
      {
        "path": "steps[].design.dark",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "Colours for the whole message for a reader in dark mode, by property name: `backgroundColor` fills the page, and `color` and `borderColor` go to the content. It takes: color, backgroundColor, borderColor."
      },
      {
        "path": "steps[].design.fonts",
        "depth": 2,
        "type": "object[]",
        "required": false,
        "description": "Fonts the message loads from an address of your own, 4 at most. A block or the page uses one by naming its `family` in `fontFamily`, and gets its `fallback` added for the mail apps that load no web fonts."
      },
      {
        "path": "steps[].design.fonts[].family",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "The name of the font, such as `Inter`. A block or the page uses the font by naming it in `fontFamily`."
      },
      {
        "path": "steps[].design.fonts[].fallback",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "The fonts to use where this one does not load, the one you want most first, such as `Helvetica, Arial, sans-serif`. Pick fonts every device has."
      },
      {
        "path": "steps[].design.fonts[].url",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "The full `https` address of the font file: one this service serves, from an upload or one of the fonts it hosts, or one on your own domain or a CDN, which is copied here before mail links it. It cannot be a variable."
      },
      {
        "path": "steps[].design.fonts[].format",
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
        "path": "steps[].design.fonts[].weight",
        "depth": 3,
        "type": "number | string",
        "required": false,
        "description": "The weight this file holds: a number from 100 to 900 in hundreds, `normal` or `bold`, or for a variable font the lightest and the heaviest it draws, such as `100 900`. Without it, 400."
      },
      {
        "path": "steps[].design.fonts[].style",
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
        "path": "steps[].design.css",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "CSS of your own for the whole message, up to 20000 characters. It goes into the head after the rules the design makes, and reaches a block by its `className`. A rule that has to beat the style a block carries needs `!important`. `</style`, `@import`, `expression(`, `javascript:`, `behavior:`, `-moz-binding` are refused."
      },
      {
        "path": "steps[].design.body",
        "depth": 2,
        "type": "object[]",
        "required": true,
        "description": "The blocks of the message, from top to bottom. A design holds 500 blocks at most, counting the ones inside others, and they sit 8 deep at most."
      },
      {
        "path": "steps[].design.body[].kind",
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
        "path": "steps[].design.body[].id",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "The id of the block. No other block of the design has it."
      },
      {
        "path": "steps[].design.body[].style",
        "depth": 3,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS for the block, by property name, such as `{ \"fontSize\": \"16px\", \"color\": \"#111111\" }`. Only properties that work in mail are taken."
      },
      {
        "path": "steps[].design.body[].align",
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
        "path": "steps[].design.body[].className",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "Class names for the block, one or several with one space between them, such as `hero wide`, 200 characters at most. The `css` of the design reaches the block by them. A name cannot start with `r-`."
      },
      {
        "path": "steps[].design.body[].only",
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
        "path": "steps[].design.body[].phone",
        "depth": 3,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "CSS that takes the place of the style of the block on a phone, a screen up to 600 pixels wide, by property name, such as `{ \"fontSize\": \"14px\", \"padding\": \"12px\" }`. It takes: fontSize, lineHeight, textAlign, padding, paddingTop, paddingRight, paddingBottom, paddingLeft, margin, marginTop, marginRight, marginBottom, marginLeft, width, maxWidth, height."
      },
      {
        "path": "steps[].design.body[].dark",
        "depth": 3,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "Colours that take the place of the ones of the block for a reader in dark mode, by property name, such as `{ \"color\": \"#f4f4f5\" }`. It takes: color, backgroundColor, borderColor."
      },
      {
        "path": "steps[].design.body[].text",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "The words of a block that holds text, up to 20000 characters. `{{NAME}}` marks a variable. A `Markdown` block takes Markdown here, a `CodeBlock` takes the code and an `Html` block takes its HTML, up to 60000 characters."
      },
      {
        "path": "steps[].design.body[].children",
        "depth": 3,
        "type": "unknown[]",
        "required": false,
        "description": "The blocks inside a `Section`, a `Row`, a `Column` or a `Container`, each shaped like a block of `body`. A `Row` takes `Column` blocks only, and a `Column` sits in a `Row` only."
      },
      {
        "path": "steps[].design.body[].href",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "Where a `Button` or a `Link` leads: a full address, or one variable as the whole value, such as `{{URL}}`."
      },
      {
        "path": "steps[].design.body[].target",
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
        "path": "steps[].design.body[].src",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "The address of the picture of an `Img`: a full address, or one variable as the whole value."
      },
      {
        "path": "steps[].design.body[].alt",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "What the picture of an `Img` shows, in words, for someone who cannot see it."
      },
      {
        "path": "steps[].design.body[].width",
        "depth": 3,
        "type": "string | number",
        "required": false,
        "description": "The width of an `Img` or a `Column`: a number of pixels, or a length such as `50%`."
      },
      {
        "path": "steps[].design.body[].height",
        "depth": 3,
        "type": "string | number",
        "required": false,
        "description": "The height of an `Img`: a number of pixels, or a length."
      },
      {
        "path": "steps[].design.body[].valign",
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
        "path": "steps[].design.body[].as",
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
        "path": "steps[].design.body[].language",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "The language of a `CodeBlock`, such as `typescript` or `bash`. One it does not know is shown as plain text."
      },
      {
        "path": "steps[].design.body[].theme",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "The colours of a `CodeBlock`: `oneDark`, `oneLight`, `dracula`, `nord`, `vscDarkPlus`, `vs`, `ghcolors` or `materialLight`. Without it, or with a name it does not know, `oneDark`."
      },
      {
        "path": "steps[].design.body[].lineNumbers",
        "depth": 3,
        "type": "boolean",
        "required": false,
        "description": "Whether a `CodeBlock` numbers its lines."
      },
      {
        "path": "steps[].design.body[].stack",
        "depth": 3,
        "type": "boolean",
        "required": false,
        "description": "`true` puts the columns of a `Row` under each other on a phone. Only a `Row` takes it."
      },
      {
        "path": "steps[].variables",
        "depth": 1,
        "type": "Record<string, string>",
        "required": false,
        "description": "For `send_email`: values for `{{name}}` slots, by name. A value can hold slots of its own. A slot that nothing fills takes the default of the template, then the fallback of the contact property of that name. A slot still empty after that fails the run with `missing_variable`."
      },
      {
        "path": "steps[].topicId",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `send_email`: the id of a topic to send the email on. A person who does not get the topic is skipped at this step and the run goes on, an address that is no contact follows the default of the topic, and the unsubscribe link takes the reader out of that topic only. It is not applied when the step has `to`, or in a test run.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].amount",
        "depth": 1,
        "type": "integer",
        "required": false,
        "description": "For `delay`: how long to wait. For `wait_for_event`: how long to wait for the event before the `no` path is taken, 365 days without it. For `wait_until` with a `date`: how long before or after the date to go on. It can be at most 365 days.",
        "note": "From 1 to 525,600."
      },
      {
        "path": "steps[].unit",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "The unit of `amount`: `minutes`, `hours`, `days` or `weeks`.",
        "values": [
          "minutes",
          "hours",
          "days",
          "weeks"
        ]
      },
      {
        "path": "steps[].time",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `wait_until`: the time of day to go on at, as `HH:MM` in the time zone of the automation. With a `date` that has no time, the time on that day."
      },
      {
        "path": "steps[].date",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `wait_until`: a date to wait for, in place of a time of day. An ISO 8601 date or time such as `2026-12-24` or `2026-12-24T18:00:00Z`, a Unix time, or a slot that holds one, such as `{{starts_at}}`. A date that has passed lets the run go on at once. A date more than 365 days away, or one that cannot be read, fails the run.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].before",
        "depth": 1,
        "type": "boolean",
        "required": false,
        "description": "For `wait_until` with a `date` and an `amount`: `true` to go on that long before the date, such as a day before. Without it, that long after."
      },
      {
        "path": "steps[].days",
        "depth": 1,
        "type": "string[]",
        "required": false,
        "description": "For `wait_until`: the days of the week it may go on, such as `[\"mon\", \"tue\"]`. Without it, any day.",
        "values": [
          "sun",
          "mon",
          "tue",
          "wed",
          "thu",
          "fri",
          "sat"
        ],
        "note": "Up to 7 items."
      },
      {
        "path": "steps[].event",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `wait_for_event`: the name of the event to wait for. For `send_event`: the name of the event to send, one of your own."
      },
      {
        "path": "steps[].match",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "`all` when every condition has to hold, `any` when one is enough. Without it, all.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "steps[].conditions",
        "depth": 1,
        "type": "object[]",
        "required": false,
        "description": "For `condition`: the tests. For `wait_for_event`: tests the event has to pass, where `data` reads the event that arrives.",
        "note": "Up to 10 items."
      },
      {
        "path": "steps[].conditions[].kind",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "steps[].conditions[].field",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].conditions[].operator",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "steps[].conditions[].value",
        "depth": 2,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].conditions[].step",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "steps[].conditions[].status",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "steps[].conditions[].event",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "steps[].conditions[].withinDays",
        "depth": 2,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "steps[].conditions[].audienceId",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].conditions[].not",
        "depth": 2,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "steps[].conditions[].match",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "For `group`: `all` when every test inside has to hold, `any` when one is enough.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "steps[].conditions[].conditions",
        "depth": 2,
        "type": "object[]",
        "required": false,
        "description": "For `group`: the tests inside it.",
        "note": "Up to 10 items."
      },
      {
        "path": "steps[].conditions[].conditions[].kind",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "steps[].conditions[].conditions[].field",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].conditions[].conditions[].operator",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "steps[].conditions[].conditions[].value",
        "depth": 3,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].conditions[].conditions[].step",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "steps[].conditions[].conditions[].status",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "steps[].conditions[].conditions[].event",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "steps[].conditions[].conditions[].withinDays",
        "depth": 3,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "steps[].conditions[].conditions[].audienceId",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].conditions[].conditions[].not",
        "depth": 3,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "steps[].branches",
        "depth": 1,
        "type": "object[]",
        "required": false,
        "description": "For `branch`: two to eight paths, tested in order. A run takes the first one whose conditions hold, and the `no` path when none does.",
        "note": "Up to 8 items."
      },
      {
        "path": "steps[].branches[].name",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What the path is called. It shows on the canvas and in the run.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].branches[].match",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "`all` when every condition has to hold, `any` when one is enough. Without it, all.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "steps[].branches[].conditions",
        "depth": 2,
        "type": "object[]",
        "required": false,
        "description": "The tests a run has to pass to take this path, as on a `condition` step.",
        "note": "Up to 10 items."
      },
      {
        "path": "steps[].branches[].conditions[].kind",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].field",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].branches[].conditions[].operator",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].value",
        "depth": 3,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].branches[].conditions[].step",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "steps[].branches[].conditions[].status",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].event",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "steps[].branches[].conditions[].withinDays",
        "depth": 3,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "steps[].branches[].conditions[].audienceId",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].branches[].conditions[].not",
        "depth": 3,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "steps[].branches[].conditions[].match",
        "depth": 3,
        "type": "string",
        "required": false,
        "description": "For `group`: `all` when every test inside has to hold, `any` when one is enough.",
        "values": [
          "all",
          "any"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].conditions",
        "depth": 3,
        "type": "object[]",
        "required": false,
        "description": "For `group`: the tests inside it.",
        "note": "Up to 10 items."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].kind",
        "depth": 4,
        "type": "string",
        "required": true,
        "description": "What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).",
        "values": [
          "data",
          "waited",
          "contact",
          "email",
          "event",
          "audience",
          "subscribed",
          "group"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].field",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].operator",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.",
        "values": [
          "equals",
          "not_equals",
          "greater_than",
          "greater_or_equal",
          "less_than",
          "less_or_equal",
          "contains",
          "not_contains",
          "starts_with",
          "ends_with",
          "exists",
          "is_empty"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].value",
        "depth": 4,
        "type": "string | number | boolean",
        "required": false,
        "description": "What the value is compared with. Text can hold `{{name}}` slots, filled from the data of the run, what its waits received and the contact.",
        "note": "Up to 500 characters."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].step",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `email`: the id of the step that sent it."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].status",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.",
        "values": [
          "delivered",
          "opened",
          "clicked",
          "bounced",
          "complained"
        ]
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].event",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `event` and `waited`: the name of the event. `event` sees only events sent with `events.send` or a `send_event` step, not the built-in ones."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].withinDays",
        "depth": 4,
        "type": "integer",
        "required": false,
        "description": "For `event`: how many days back to look. Without it, since the run started.",
        "note": "From 1 to 365."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].audienceId",
        "depth": 4,
        "type": "string",
        "required": false,
        "description": "For `audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].branches[].conditions[].conditions[].not",
        "depth": 4,
        "type": "boolean",
        "required": false,
        "description": "`true` turns the test around."
      },
      {
        "path": "steps[].branches[].to",
        "depth": 2,
        "type": "string | null",
        "required": false,
        "description": "The id of the step that follows when this path is taken. `null` ends the run."
      },
      {
        "path": "steps[].percent",
        "depth": 1,
        "type": "integer",
        "required": false,
        "description": "For `split` into two: the share of people, in percent, who take the `yes` path. The rest take `no`. Leave it out with `shares`.",
        "note": "From 1 to 99."
      },
      {
        "path": "steps[].shares",
        "depth": 1,
        "type": "object[]",
        "required": false,
        "description": "For `split` into more than two: two to eight shares, each with a name, a percent and the step it leads to, adding up to 100. A run that comes back to the split takes the same share, and a new run draws again. In place of `percent`, `yes` and `no`.",
        "note": "Up to 8 items."
      },
      {
        "path": "steps[].shares[].name",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What the share is called. It shows on the canvas and in the run.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].shares[].percent",
        "depth": 2,
        "type": "integer",
        "required": true,
        "description": "The part of the people who take this share, in percent. The shares add up to 100.",
        "note": "From 1 to 99."
      },
      {
        "path": "steps[].shares[].to",
        "depth": 2,
        "type": "string | null",
        "required": false,
        "description": "The id of the step that follows for this share. `null` ends the run."
      },
      {
        "path": "steps[].back",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `loop`: the id of an earlier step to go back to. Every way from it back to the loop has to pass a wait (`delay`, `wait_for_event`, or `wait_until` with a time of day)."
      },
      {
        "path": "steps[].times",
        "depth": 1,
        "type": "integer",
        "required": false,
        "description": "For `loop`: how many times a run goes back, from 1 to 100. After that it goes on to `next`, and the count starts again the next time the run reaches the loop."
      },
      {
        "path": "steps[].prompt",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `ask_ai`: what to ask the model. `{{name}}` slots are filled from the run, as in an email. The model sees this text and nothing else. A workspace asks the model at most 500 times a day, 20 on the free plan, tests included, and after that the step waits until midnight UTC, or fails in a test.",
        "note": "Up to 4,000 characters."
      },
      {
        "path": "steps[].save",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `ask_ai`: the name the answer is saved under in the data of the run, such as `opening_line`. Later steps use it as `{{opening_line}}`, and a condition reads it as data."
      },
      {
        "path": "steps[].choices",
        "depth": 1,
        "type": "string[]",
        "required": false,
        "description": "For `ask_ai`: two to eight answers the model has to choose from, such as `[\"billing\", \"support\", \"sales\"]`. The choice is saved as written here, or as an empty value when the model picks none of them, so a `branch` after it can follow it.",
        "note": "Up to 8 items."
      },
      {
        "path": "steps[].model",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `ask_ai`: which model answers. `standard` is the model of the assistant, `fast` a smaller one that answers sooner, for short answers and choices. Without it, `standard`.",
        "values": [
          "standard",
          "fast"
        ]
      },
      {
        "path": "steps[].firstName",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `update_contact`: a new first name.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].lastName",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `update_contact`: a new last name.",
        "note": "Up to 120 characters."
      },
      {
        "path": "steps[].properties",
        "depth": 1,
        "type": "Record<string, string | number | boolean | null>",
        "required": false,
        "description": "For `update_contact`: properties to set, by name. `null` removes one. Text can hold `{{name}}` slots."
      },
      {
        "path": "steps[].subscription",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `update_contact`: `subscribed` or `unsubscribed`.",
        "values": [
          "subscribed",
          "unsubscribed"
        ]
      },
      {
        "path": "steps[].audienceId",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `add_to_audience` and `remove_from_audience`: the id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].webhookId",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "For `webhook`: the id of the webhook that gets an `automation.step` event.",
        "note": "Up to 64 characters."
      },
      {
        "path": "steps[].data",
        "depth": 1,
        "type": "Record<string, string | number | boolean>",
        "required": false,
        "description": "For `send_event`: values that go with the event, by name. Text can hold `{{name}}` slots."
      },
      {
        "path": "problems",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "What is missing or wrong in the copy you edit. Senders, templates, webhooks, audiences and the model of `ask_ai` steps are checked only when you publish or test, so a copy with no problems listed can still be refused."
      },
      {
        "path": "problems[].code",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What kind of problem it is: `missing`, `invalid`, `unknown_step`, `unreachable`, `loop` or `empty`.",
        "values": [
          "missing",
          "invalid",
          "unknown_step",
          "unreachable",
          "loop",
          "empty"
        ]
      },
      {
        "path": "problems[].step",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The id of the step it is about, or `null` for the trigger and the settings."
      },
      {
        "path": "problems[].field",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The field it is about, such as `subject` or `trigger.event`."
      },
      {
        "path": "problems[].message",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The problem in words."
      },
      {
        "path": "problems[].blocking",
        "depth": 1,
        "type": "boolean",
        "required": true,
        "description": "`true` when it has to be fixed before the automation can be published."
      },
      {
        "path": "stepStats",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "What happened at each step, by step id."
      },
      {
        "path": "stepStats[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the step."
      },
      {
        "path": "stepStats[].entered",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs got to this step."
      },
      {
        "path": "stepStats[].here",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs are waiting at this step now."
      },
      {
        "path": "stepStats[].done",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs went past it."
      },
      {
        "path": "stepStats[].failed",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs failed on it."
      },
      {
        "path": "stepStats[].skipped",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs skipped it."
      },
      {
        "path": "stepStats[].sent",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many emails it sent."
      },
      {
        "path": "stepStats[].delivered",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many of those were delivered."
      },
      {
        "path": "stepStats[].opened",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many were opened."
      },
      {
        "path": "stepStats[].clicked",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many had a link clicked."
      },
      {
        "path": "stepStats[].bounced",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many bounced."
      },
      {
        "path": "stepStats[].complained",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many were marked as spam."
      },
      {
        "path": "stepStats[].yes",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs took its `yes` path."
      },
      {
        "path": "stepStats[].no",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs took its `no` path."
      },
      {
        "path": "backfill",
        "depth": 0,
        "type": "object | null",
        "required": true,
        "description": "How far `automations.backfill` got the last time it entered the people who already qualified, or `null` when it never did."
      },
      {
        "path": "backfill.status",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "`running` while contacts are still being looked at, `done` once all of them were.",
        "values": [
          "running",
          "done"
        ]
      },
      {
        "path": "backfill.checked",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many contacts were looked at so far."
      },
      {
        "path": "backfill.entered",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many of them entered the automation."
      },
      {
        "path": "backfill.total",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many contacts there are to look at, as last counted."
      },
      {
        "path": "backfill.startedAt",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When it started."
      },
      {
        "path": "backfill.finishedAt",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "When it ended, or `null` while it runs."
      }
    ]
  },
]
