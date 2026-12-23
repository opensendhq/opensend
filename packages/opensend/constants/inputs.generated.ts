import type { OpenSendInputField } from '#opensend/types/interfaces/methods'

export const OPENSEND_INPUTS: Record<string, OpenSendInputField[]> = {
  'emails.send': [
    { name: 'from', kind: 'text', required: false, description: 'The sender, on a verified domain. An address, or a name and an address as `Acme <hello@mail.example.com>`. Needed unless a template gives one.' },
    { name: 'to', kind: 'list', required: true, description: 'Who the email is for: one address, or a list. `to`, `cc` and `bcc` take 50 addresses at most together. A test address, such as `delivered@opensend.test` or `bounced@opensend.test`, reaches nobody and ends the way its name says.' },
    { name: 'cc', kind: 'list', required: false, description: 'Who gets a copy: one address, or a list, within the 50 addresses of `to`, `cc` and `bcc` together.' },
    { name: 'bcc', kind: 'list', required: false, description: 'Who gets a copy without the others seeing: one address, or a list, within the 50 addresses of `to`, `cc` and `bcc` together.' },
    { name: 'replyTo', kind: 'text', required: false, description: 'The address replies go to, when it is not the sender. Without it, the one of the template when it has one, then the default of the workspace.' },
    { name: 'subject', kind: 'text', required: false, description: 'The subject line. Needed unless a template gives one.' },
    { name: 'html', kind: 'text', required: false, description: 'The message as HTML. It is ignored with a template, whose HTML is sent in its place.' },
    { name: 'text', kind: 'text', required: false, description: 'The message as plain text. Send it with `html`, or alone. With a template it replaces the plain text of the template.' },
    { name: 'headers', kind: 'json', required: false, description: 'Extra headers for the message, by name. Up to 20, and not the ones the platform writes itself. `In-Reply-To` and `References` join the email to the one it answers. The platform our cloud sends through does not take those two yet, so there the email goes out without them.' },
    { name: 'tags', kind: 'json', required: false, description: 'Labels of your own for the email, by name, such as `{ "campaign": "welcome" }`. Up to 10, and each name and value is 1 to 256 letters, digits, `_` or `-`. They come back on the email and in webhooks.' },
    { name: 'template', kind: 'json', required: false, description: 'A published template to build the email from. Its HTML takes the place of `html`, and its subject, plain text, sender and reply address are used when you give none.' },
    { name: 'topicId', kind: 'text', required: false, description: 'The id of a topic to send the email on. Each address in `to`, `cc` and `bcc` is then checked by itself: a contact who is unsubscribed or does not get the topic is left out, and an address that is no contact follows the default of the topic. When nobody in `to` is left, the email is not sent and is kept as `failed`. With `scheduledAt` the check is made again when that time comes.' },
    { name: 'attachments', kind: 'json', required: false, description: 'Files to attach. Up to 10, and 10 MB together. A file with a `contentId` is shown in place where the HTML names it.' },
    { name: 'scheduledAt', kind: 'text', required: false, description: 'When to send it, as an ISO 8601 time with an offset, such as `2026-12-01T09:00:00Z`. Up to 30 days ahead. Without it the email is sent now. With `topicId` it goes out up to a minute after that time, to the addresses that still get the topic then.' },
    { name: 'idempotencyKey', kind: 'text', required: false, description: 'A key of your own, 1 to 256 letters, digits, `_`, `.`, `:` or `-`. A repeat of this request with the same key within a day answers with the first result and sends nothing, and the same key with other fields is refused with `idempotency_mismatch`. The `Idempotency-Key` header does the same.' },
  ],
  'emails.batch': [
    { name: 'emails', kind: 'json', required: true, description: 'The emails to send, up to 100. Each takes the same fields as one email, without attachments or a schedule.' },
    { name: 'validation', kind: 'text', required: false, description: 'What an email refused while the batch is checked does to the others: `strict` refuses the whole batch and sends nothing, `permissive` sends the rest and lists the refused one with its reason. Without it you get `strict`. A malformed field in any email refuses the whole batch either way.' },
    { name: 'idempotencyKey', kind: 'text', required: false, description: 'A key of your own, 1 to 256 letters, digits, `_`, `.`, `:` or `-`. A repeat of this request with the same key within a day answers with the first result and sends nothing, and the same key with other fields is refused with `idempotency_mismatch`. The `Idempotency-Key` header does the same.' },
  ],
  'emails.update': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
    { name: 'scheduledAt', kind: 'text', required: true, description: 'The new time to send it, as an ISO 8601 time with an offset. Up to 30 days ahead.' },
  ],
  'emails.cancel': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
  ],
  'emails.get': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
  ],
  'emails.list': [
    { name: 'q', kind: 'text', required: false, description: 'Text to search for. Only items that contain it are returned.' },
    { name: 'limit', kind: 'number', required: false, description: 'How many items to return, from 1 to 100. Without it you get 25.' },
    { name: 'offset', kind: 'number', required: false, description: 'How many items to skip. Use it with `limit` to read the next page.' },
    { name: 'after', kind: 'text', required: false, description: 'The id of the last item you have. The answer starts with the item that follows it, which reads a long list without skipping or repeating when it changes meanwhile.' },
    { name: 'before', kind: 'text', required: false, description: 'The id of the first item you have. The answer ends with the item just before it. Give this or `after`, not both.' },
    { name: 'range', kind: 'text', required: false, description: 'The period to look at, up to now: `today` is this hour and the 23 before it, and `week`, `month` and `year` are the last 7, 30 and 365 days in UTC, counting today. `custom` runs from `from` to `to`, and `all` or no value has no limit in time.' },
    { name: 'from', kind: 'text', required: false, description: 'The first day of a `custom` period, as a date such as `2026-11-01`.' },
    { name: 'to', kind: 'text', required: false, description: 'The last day of a `custom` period, as a date such as `2026-11-30`.' },
    { name: 'status', kind: 'text', required: false, description: 'Only emails in this state.' },
    { name: 'mode', kind: 'text', required: false, description: 'Only real emails (`live`) or only emails of the sandbox (`test`).' },
  ],
  'broadcasts.create': [
    { name: 'name', kind: 'text', required: true, description: 'A name to recognise the broadcast by. Recipients never see it.' },
    { name: 'audienceId', kind: 'text', required: true, description: 'The id of the audience to send to.' },
    { name: 'topicId', kind: 'text', required: false, description: 'The id of a topic. The broadcast then only reaches the contacts who get that topic, and its unsubscribe link takes a reader out of the topic and not out of everything.' },
    { name: 'subject', kind: 'text', required: false, description: 'The subject line. `{{first_name}}`, `{{last_name}}`, `{{email}}` and the keys of your contact properties are filled in for each contact.' },
    { name: 'from', kind: 'text', required: false, description: 'The sender, on a verified domain, such as `Acme <news@mail.example.com>`.' },
    { name: 'replyTo', kind: 'text', required: false, description: 'The address replies go to, when it is not the sender. Empty to leave it to the default of the workspace.' },
    { name: 'openTracking', kind: 'flag', required: false, description: 'Whether to count the opens of its messages. Without it, yes. A broadcast follows its own switches, not those of its domain.' },
    { name: 'clickTracking', kind: 'flag', required: false, description: 'Whether to count the clicks in its messages, which rewrites its links. Without it, yes.' },
    { name: 'html', kind: 'text', required: false, description: 'The HTML of the message. The same variables as the subject, and `{{unsubscribe_url}}` for the unsubscribe link, which is added at the end when the HTML has none. Leave it out with `design`.' },
    { name: 'text', kind: 'text', required: false, description: 'The plain text of the message, with the same variables. An unsubscribe link is added at its end when it has no `{{unsubscribe_url}}`. Leave it out with `design`.' },
    { name: 'design', kind: 'json', required: false, description: 'The message as blocks, in place of `html` and `text`, which are then made from it. The same variables stand in the text of a block, and `{{unsubscribe_url}}` as the whole `href` of a link. `null` or nothing for a broadcast written as HTML.' },
    { name: 'starter', kind: 'text', required: false, description: 'The id of a ready-made template to start from, such as `announcement`, in place of `design`, `html` and `text`. `templates.starters` lists them. The broadcast gets its blocks, and its subject when you give none. A broadcast holds no defaults, so the variables of the starter are written out: each becomes its default, or its label when it has none, and a link or a picture with no default gets an example address to replace. The names a broadcast fills for each contact stay variables: `first_name`, `last_name`, `email`, `unsubscribe_url` and the keys of your contact properties.' },
    { name: 'style', kind: 'text', required: false, description: 'The look the starter is drawn in: `minimal`, `modern`, `bold`, `classic`, `dark` or `soft`. Without it, the default style of the starter. It goes with `starter` only.' },
  ],
  'broadcasts.update': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
    { name: 'name', kind: 'text', required: false, description: 'A new name.' },
    { name: 'audienceId', kind: 'text', required: false, description: 'The id of another audience to send to.' },
    { name: 'topicId', kind: 'text', required: false, description: 'The id of another topic, or `null` to send on no topic.' },
    { name: 'subject', kind: 'text', required: false, description: 'A new subject line.' },
    { name: 'from', kind: 'text', required: false, description: 'A new sender, on a verified domain.' },
    { name: 'replyTo', kind: 'text', required: false, description: 'A new address for replies. Empty to leave it to the default of the workspace, or to the sender when there is none.' },
    { name: 'openTracking', kind: 'flag', required: false, description: 'Whether to count the opens of its messages.' },
    { name: 'clickTracking', kind: 'flag', required: false, description: 'Whether to count the clicks in its messages.' },
    { name: 'html', kind: 'text', required: false, description: 'New HTML, or `null` to remove it. A broadcast built from blocks takes `design` in its place.' },
    { name: 'text', kind: 'text', required: false, description: 'New plain text, or `null` to remove it. A broadcast built from blocks takes `design` in its place.' },
    { name: 'design', kind: 'json', required: false, description: 'New blocks, as the whole design. The HTML and the plain text are made from them again. `null` turns the broadcast into one written as HTML, which keeps the HTML and the plain text it has unless they come with it.' },
  ],
  'broadcasts.edit': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
    { name: 'operations', kind: 'json', required: true, description: 'What to change, in order: 1 to 50 operations. Each one works on the design the one before it left, and the design has to hold after each. When one is refused, nothing is saved.' },
  ],
  'broadcasts.send': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
    { name: 'scheduledAt', kind: 'text', required: false, description: 'When to start sending, as an ISO 8601 time in UTC that ends in `Z`, such as `2026-12-01T09:00:00Z`. Without it the broadcast starts now.' },
  ],
  'broadcasts.test': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
    { name: 'to', kind: 'list', required: true, description: 'Who gets the test: one address, or up to 50.' },
  ],
  'broadcasts.duplicate': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
    { name: 'name', kind: 'text', required: false, description: 'A name for the copy. Without it the name gets "(copy)" added.' },
  ],
  'broadcasts.get': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
  ],
  'broadcasts.list': [
    { name: 'q', kind: 'text', required: false, description: 'Text to search for. Only items that contain it are returned.' },
    { name: 'limit', kind: 'number', required: false, description: 'How many items to return, from 1 to 100. Without it you get 25.' },
    { name: 'offset', kind: 'number', required: false, description: 'How many items to skip. Use it with `limit` to read the next page.' },
    { name: 'after', kind: 'text', required: false, description: 'The id of the last item you have. The answer starts with the item that follows it, which reads a long list without skipping or repeating when it changes meanwhile.' },
    { name: 'before', kind: 'text', required: false, description: 'The id of the first item you have. The answer ends with the item just before it. Give this or `after`, not both.' },
    { name: 'status', kind: 'text', required: false, description: 'Only broadcasts in this state: `draft`, `scheduled`, `sending` or `sent`.' },
    { name: 'audienceId', kind: 'text', required: false, description: 'Only broadcasts for this audience.' },
  ],
  'broadcasts.remove': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
  ],
  'audiences.create': [
    { name: 'name', kind: 'text', required: true, description: 'A name for the audience, such as `Newsletter`.' },
  ],
  'audiences.list': [
    { name: 'q', kind: 'text', required: false, description: 'Text to search for. Only items that contain it are returned.' },
    { name: 'limit', kind: 'number', required: false, description: 'How many items to return, from 1 to 100. Without it you get 25.' },
    { name: 'offset', kind: 'number', required: false, description: 'How many items to skip. Use it with `limit` to read the next page.' },
    { name: 'after', kind: 'text', required: false, description: 'The id of the last item you have. The answer starts with the item that follows it, which reads a long list without skipping or repeating when it changes meanwhile.' },
    { name: 'before', kind: 'text', required: false, description: 'The id of the first item you have. The answer ends with the item just before it. Give this or `after`, not both.' },
    { name: 'range', kind: 'text', required: false, description: 'The period to look at, up to now: `today` is this hour and the 23 before it, and `week`, `month` and `year` are the last 7, 30 and 365 days in UTC, counting today. `custom` runs from `from` to `to`, and `all` or no value has no limit in time.' },
    { name: 'from', kind: 'text', required: false, description: 'The first day of a `custom` period, as a date such as `2026-11-01`.' },
    { name: 'to', kind: 'text', required: false, description: 'The last day of a `custom` period, as a date such as `2026-11-30`.' },
    { name: 'contact', kind: 'text', required: false, description: 'Only the audiences this contact is in, by the id of the contact or their address. They come in the order the contact joined them.' },
  ],
  'audiences.get': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
  ],
  'audiences.update': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
    { name: 'name', kind: 'text', required: true, description: 'The new name of the audience.' },
  ],
  'audiences.remove': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
  ],
  'audiences.join': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the audience.' },
    { name: 'contact', kind: 'text', required: true, description: 'The id of the contact, or their address.' },
  ],
  'audiences.leave': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the audience.' },
    { name: 'contact', kind: 'text', required: true, description: 'The id of the contact, or their address.' },
  ],
  'templates.create': [
    { name: 'name', kind: 'text', required: true, description: 'A name for the template.' },
    { name: 'alias', kind: 'text', required: false, description: 'A short name of your own to send with. It is kept in lowercase letters, digits and hyphens, so `Order Confirmation` becomes `order-confirmation`. Without it one is made from the name.' },
    { name: 'subject', kind: 'text', required: false, description: 'The subject line. `{{NAME}}` marks a variable.' },
    { name: 'html', kind: 'text', required: false, description: 'The HTML of the message. `{{NAME}}` marks a variable. Leave it out with `design`.' },
    { name: 'design', kind: 'json', required: false, description: 'The message as blocks, in place of `html` and `text`, which are then made from it. `null` or nothing for a template written as HTML.' },
    { name: 'starter', kind: 'text', required: false, description: 'The id of a ready-made template to start from, such as `welcome`, in place of `design`, `html` and `text`. `templates.starters` lists them. The template gets its blocks, and its subject and defaults when you give none.' },
    { name: 'style', kind: 'text', required: false, description: 'The look the starter is drawn in: `minimal`, `modern`, `bold`, `classic`, `dark` or `soft`. Without it, the default style of the starter. It goes with `starter` only.' },
    { name: 'text', kind: 'text', required: false, description: 'The message as plain text, for mail apps that show no HTML. `{{NAME}}` marks a variable. `null` for none. Leave it out with `design`, and for a template built from blocks.' },
    { name: 'from', kind: 'text', required: false, description: 'The sender an email built from it gets when the send names none, such as `Acme <hello@mail.example.com>`. Empty for none.' },
    { name: 'replyTo', kind: 'text', required: false, description: 'The address replies go to when the send names none. Empty to leave it to the default of the workspace.' },
    { name: 'defaults', kind: 'json', required: false, description: 'A value for a variable, by name, used when a send gives none for it, such as `{ "PLAN": "Free" }`. It replaces the defaults saved before.' },
  ],
  'templates.get': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
  ],
  'templates.list': [
    { name: 'q', kind: 'text', required: false, description: 'Text to search for. Only items that contain it are returned.' },
    { name: 'limit', kind: 'number', required: false, description: 'How many items to return, from 1 to 100. Without it you get 25.' },
    { name: 'offset', kind: 'number', required: false, description: 'How many items to skip. Use it with `limit` to read the next page.' },
    { name: 'after', kind: 'text', required: false, description: 'The id of the last item you have. The answer starts with the item that follows it, which reads a long list without skipping or repeating when it changes meanwhile.' },
    { name: 'before', kind: 'text', required: false, description: 'The id of the first item you have. The answer ends with the item just before it. Give this or `after`, not both.' },
    { name: 'status', kind: 'text', required: false, description: 'Only templates in this state: `draft` or `published`.' },
  ],
  'templates.update': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
    { name: 'name', kind: 'text', required: false, description: 'A new name.' },
    { name: 'alias', kind: 'text', required: false, description: 'A new alias, kept in lowercase letters, digits and hyphens. It has to be free.' },
    { name: 'subject', kind: 'text', required: false, description: 'A new subject line.' },
    { name: 'html', kind: 'text', required: false, description: 'New HTML. A template built from blocks takes `design` in its place.' },
    { name: 'design', kind: 'json', required: false, description: 'New blocks, as the whole design. The HTML and the plain text are made from them again. To change single blocks, send operations to `templates.edit` in its place. `null` turns the template into one written as HTML, which keeps the HTML it has unless `html` comes with it.' },
    { name: 'text', kind: 'text', required: false, description: 'The message as plain text, for mail apps that show no HTML. `{{NAME}}` marks a variable. `null` for none. Leave it out with `design`, and for a template built from blocks.' },
    { name: 'from', kind: 'text', required: false, description: 'The sender an email built from it gets when the send names none, such as `Acme <hello@mail.example.com>`. Empty for none.' },
    { name: 'replyTo', kind: 'text', required: false, description: 'The address replies go to when the send names none. Empty to leave it to the default of the workspace.' },
    { name: 'defaults', kind: 'json', required: false, description: 'A value for a variable, by name, used when a send gives none for it, such as `{ "PLAN": "Free" }`. It replaces the defaults saved before.' },
  ],
  'templates.edit': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
    { name: 'operations', kind: 'json', required: true, description: 'What to change, in order: 1 to 50 operations. Each one works on the design the one before it left, and the design has to hold after each. When one is refused, nothing is saved.' },
  ],
  'templates.publish': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
  ],
  'templates.test': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
    { name: 'to', kind: 'list', required: true, description: 'Who gets the test: one address, or up to 50.' },
    { name: 'from', kind: 'text', required: false, description: 'The sender of the test, on a verified domain. Without it, the one of the template.' },
    { name: 'variables', kind: 'json', required: false, description: 'A value for a variable, by name, for this test only. A variable with no value and no default stays in the message as `{{NAME}}`.' },
  ],
  'templates.render': [
    { name: 'design', kind: 'json', required: true, description: 'The blocks to render, shaped like the `design` of a template.' },
    { name: 'variables', kind: 'json', required: false, description: 'A value for a variable, by name. A variable with no value stays in the result as `{{NAME}}`.' },
    { name: 'marks', kind: 'flag', required: false, description: '`true` to mark every block in the HTML with `data-block` and its id, every variable in text with `data-variable` and its name, and the wrapper of custom code with `data-raw`, so an editor can find them. Leave it out for the HTML a template stores and sends.' },
  ],
  'templates.duplicate': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
    { name: 'name', kind: 'text', required: false, description: 'A name for the copy. Without it the name gets "(copy)" added.' },
  ],
  'templates.versions': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
    { name: 'limit', kind: 'number', required: false, description: 'How many items to return, from 1 to 100. Without it you get 25.' },
    { name: 'offset', kind: 'number', required: false, description: 'How many items to skip. Use it with `limit` to read the next page.' },
  ],
  'templates.version': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
    { name: 'version', kind: 'number', required: true, description: 'The number of the version. The first publish is 1.' },
  ],
  'templates.restore': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
    { name: 'version', kind: 'number', required: true, description: 'The number of the version. The first publish is 1.' },
  ],
  'templates.remove': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
  ],
  'templates.starters': [
    { name: 'limit', kind: 'number', required: false, description: 'How many items to return, from 1 to 100. Without it you get 25.' },
    { name: 'offset', kind: 'number', required: false, description: 'How many items to skip. Use it with `limit` to read the next page.' },
    { name: 'q', kind: 'text', required: false, description: 'Text to search for. Only starters that have it in their name or their description are returned.' },
    { name: 'category', kind: 'text', required: false, description: 'Only starters of this kind: `account`, `commerce`, `notify`, `marketing`, `events`, `hospitality`, `health`, `education`, `real-estate`, `nonprofit`, `travel`, `recruiting` or `community`.' },
  ],
  'templates.starter': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the starter, such as `welcome`.' },
    { name: 'style', kind: 'text', required: false, description: 'The look to draw it in: `minimal`, `modern`, `bold`, `classic`, `dark` or `soft`. Without it, the default style of the starter.' },
  ],
  'automations.create': [
    { name: 'name', kind: 'text', required: true, description: 'A name for the automation.' },
    { name: 'description', kind: 'text', required: false, description: 'A sentence about what it is for.' },
    { name: 'trigger', kind: 'json', required: false, description: 'What starts a run. Without it the automation waits for an event you name later.' },
    { name: 'steps', kind: 'json', required: false, description: 'The steps of the flow. The first one is where a run starts.' },
    { name: 'settings', kind: 'json', required: false, description: 'The rules of the automation. What you leave out keeps its default: `timezone` `UTC`, `reentry` `after_exit` with `reentryAfterDays` 0, `respectUnsubscribes` `true`, no `exitOn` events, and `null` for `window`, `frequencyCap` and `timezoneProperty`.' },
  ],
  'automations.update': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
    { name: 'name', kind: 'text', required: false, description: 'A new name.' },
    { name: 'description', kind: 'text', required: false, description: 'A new sentence about what it is for.' },
    { name: 'trigger', kind: 'json', required: false, description: 'What starts a run, as it should be saved.' },
    { name: 'steps', kind: 'json', required: false, description: 'Every step of the flow, as it should be saved. The first one is where a run starts.' },
    { name: 'settings', kind: 'json', required: false, description: 'The rules to change. What you leave out stays as it is.' },
  ],
  'automations.publish': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
  ],
  'automations.pause': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
    { name: 'runs', kind: 'text', required: false, description: 'What happens to the people already in it: `hold` keeps them where they are until you resume, `finish` lets them go on to the end, `cancel` ends each run at its next step, so a waiting run ends when its wait is over. Without it they are held.' },
  ],
  'automations.resume': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
  ],
  'automations.test': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
    { name: 'email', kind: 'text', required: true, description: 'The address the test runs for, as the person of the run. Its emails go there, except those of a step with `to`.' },
    { name: 'data', kind: 'json', required: false, description: 'Data to run it with, as an event would carry.' },
  ],
  'automations.enroll': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
    { name: 'email', kind: 'text', required: false, description: 'The address of the person. Give this or `contactId`.' },
    { name: 'contactId', kind: 'text', required: false, description: 'The id of a contact. Give this or `email`.' },
    { name: 'data', kind: 'json', required: false, description: 'Data for the run, as an event would carry. Its values fill `{{name}}` slots.' },
  ],
  'automations.duplicate': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
    { name: 'name', kind: 'text', required: false, description: 'A name for the copy. Without it the name gets "(copy)" added.' },
  ],
  'automations.get': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
  ],
  'automations.list': [
    { name: 'q', kind: 'text', required: false, description: 'Text to search for. Only items that contain it are returned.' },
    { name: 'limit', kind: 'number', required: false, description: 'How many items to return, from 1 to 100. Without it you get 25.' },
    { name: 'offset', kind: 'number', required: false, description: 'How many items to skip. Use it with `limit` to read the next page.' },
    { name: 'after', kind: 'text', required: false, description: 'The id of the last item you have. The answer starts with the item that follows it, which reads a long list without skipping or repeating when it changes meanwhile.' },
    { name: 'before', kind: 'text', required: false, description: 'The id of the first item you have. The answer ends with the item just before it. Give this or `after`, not both.' },
    { name: 'status', kind: 'text', required: false, description: 'Only automations in this state: `draft`, `active` or `paused`.' },
  ],
  'automations.remove': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
  ],
  'automations.versions': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
    { name: 'limit', kind: 'number', required: false, description: 'How many versions to return, from 1 to 100, as every list takes. A page holds 20 at most, since a flow can be a megabyte, and `hasMore` says when there are more. Without it you get 10.' },
    { name: 'offset', kind: 'number', required: false, description: 'How many versions to skip. Use it with `limit` to read the next page.' },
  ],
  'automations.version': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
    { name: 'version', kind: 'number', required: true, description: 'The number of the version. The first publish is 1.' },
  ],
  'automations.restore': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
    { name: 'version', kind: 'number', required: true, description: 'The number of the version. The first publish is 1.' },
  ],
  'automations.backfill': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
  ],
  'runs.list': [
    { name: 'q', kind: 'text', required: false, description: 'Text to search for. Only items that contain it are returned.' },
    { name: 'limit', kind: 'number', required: false, description: 'How many items to return, from 1 to 100. Without it you get 25.' },
    { name: 'offset', kind: 'number', required: false, description: 'How many items to skip. Use it with `limit` to read the next page.' },
    { name: 'after', kind: 'text', required: false, description: 'The id of the last item you have. The answer starts with the item that follows it, which reads a long list without skipping or repeating when it changes meanwhile.' },
    { name: 'before', kind: 'text', required: false, description: 'The id of the first item you have. The answer ends with the item just before it. Give this or `after`, not both.' },
    { name: 'automationId', kind: 'text', required: true, description: 'The id of the automation.' },
    { name: 'status', kind: 'text', required: false, description: 'Only runs in this state: `running`, `waiting`, `completed`, `exited`, `failed` or `canceled`.' },
  ],
  'runs.get': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
    { name: 'automationId', kind: 'text', required: true, description: 'The id of the automation.' },
  ],
  'runs.cancel': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
    { name: 'automationId', kind: 'text', required: true, description: 'The id of the automation.' },
  ],
  'runs.retry': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
    { name: 'automationId', kind: 'text', required: true, description: 'The id of the automation.' },
  ],
  'events.send': [
    { name: 'name', kind: 'text', required: true, description: 'The name of the event, such as `order.paid`. A new name is defined as it is sent. Names that start with `contact.`, `email.` or `automation.` belong to the built-in events and are refused.' },
    { name: 'email', kind: 'text', required: false, description: 'The address of the person it is about. Give this or `contactId`.' },
    { name: 'contactId', kind: 'text', required: false, description: 'The id of the contact it is about. Give this or `email`.' },
    { name: 'data', kind: 'json', required: false, description: 'Values that come with the event, up to 10 KB. They fill `{{name}}` slots in emails and can be tested by conditions.' },
    { name: 'idempotencyKey', kind: 'text', required: false, description: 'A key of your own that makes a repeat of this request answer with the first result and start nothing. The `Idempotency-Key` header does the same.' },
  ],
  'events.create': [
    { name: 'name', kind: 'text', required: true, description: 'A name for the event, such as `order.paid`: up to 64 letters, digits, dots, dashes, colons and underscores, starting with a letter or a digit. Names that start with `contact.`, `email.` or `automation.` belong to the built-in events and are refused.' },
    { name: 'schema', kind: 'json', required: false, description: 'The type each value of its data has to have when it is given, by name: `string`, `number`, `boolean` or `date`. A value that reads as its type, such as `"49"` for a number, is turned into it. Without it the event takes any data.' },
  ],
  'events.list': [
    { name: 'q', kind: 'text', required: false, description: 'Text to search for. Only items that contain it are returned.' },
    { name: 'limit', kind: 'number', required: false, description: 'How many items to return, from 1 to 100. Without it you get 25.' },
    { name: 'offset', kind: 'number', required: false, description: 'How many items to skip. Use it with `limit` to read the next page.' },
    { name: 'after', kind: 'text', required: false, description: 'The id of the last item you have. The answer starts with the item that follows it, which reads a long list without skipping or repeating when it changes meanwhile.' },
    { name: 'before', kind: 'text', required: false, description: 'The id of the first item you have. The answer ends with the item just before it. Give this or `after`, not both.' },
  ],
  'events.get': [
    { name: 'id', kind: 'text', required: true, description: 'The id or the name of the event.' },
  ],
  'events.update': [
    { name: 'id', kind: 'text', required: true, description: 'The id or the name of the event.' },
    { name: 'schema', kind: 'json', required: true, description: 'The type each value of its data has to have when it is given, by name, or `null` to take any data.' },
  ],
  'events.remove': [
    { name: 'id', kind: 'text', required: true, description: 'The id or the name of the event.' },
  ],
  'metrics.get': [
    { name: 'range', kind: 'text', required: false, description: 'The period to count: `today`, `week`, `month`, `year`, `all` or `custom`, which holds 3,660 days at most. Without it you get the last month.' },
    { name: 'from', kind: 'text', required: false, description: 'The first day of a `custom` period, as a date such as `2026-11-01`.' },
    { name: 'to', kind: 'text', required: false, description: 'The last day of a `custom` period, as a date such as `2026-11-30`.' },
    { name: 'domain', kind: 'text', required: false, description: 'Only mail sent from this domain.' },
  ],
  'metrics.inspect': [
    { name: 'range', kind: 'text', required: false, description: 'The period to look at: `today`, `week`, `month`, `year`, `all` or `custom`, in whole days, in UTC or in `timezone`. Without it you get the last month. `all` is the last year, the longest period the platform answers.' },
    { name: 'from', kind: 'text', required: false, description: 'The first day of a `custom` period, as a date such as `2026-11-01`.' },
    { name: 'to', kind: 'text', required: false, description: 'The last day of a `custom` period, as a date such as `2026-11-30`.' },
    { name: 'timezone', kind: 'text', required: false, description: 'The time zone the days are cut in, such as `Europe/Berlin`: each day then runs from midnight to midnight there, summer time included. Without it the days are in UTC.' },
    { name: 'grain', kind: 'text', required: false, description: 'How long each point of the series is: `minute`, `hour` or `day`. Without it you get `day`. `minute` takes a period of one day, and `hour` one of 60 days at most.' },
    { name: 'sender', kind: 'text', required: false, description: 'Only the emails sent from this address.' },
    { name: 'recipient', kind: 'text', required: false, description: 'Only the emails sent to this address, and of their recipients only this one.' },
    { name: 'tag', kind: 'text', required: false, description: 'Only the emails that carry this tag: its name, such as `campaign`, or its name and value, such as `campaign:welcome`. Several tags separated by commas, up to 10, keep the emails that carry every one.' },
  ],
  'domains.create': [
    { name: 'name', kind: 'text', required: true, description: 'The domain to send from, such as `mail.example.com`. A subdomain keeps your main domain apart from your sending.' },
    { name: 'region', kind: 'text', required: false, description: 'The region kept on the domain: `us-east-1`, `eu-west-1` or `ap-northeast-1`. It does not change how mail is sent. Without it, `us-east-1`.' },
    { name: 'openTracking', kind: 'flag', required: false, description: 'Whether to count opens for mail from this domain. Without it, yes.' },
    { name: 'clickTracking', kind: 'flag', required: false, description: 'Whether to count clicks for mail from this domain. Without it, no.' },
  ],
  'domains.verify': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
  ],
  'domains.connections': [
  ],
  'domains.connect': [
  ],
  'domains.disconnect': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the DNS connection, from `domains.connections`.' },
  ],
  'domains.get': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
  ],
  'domains.list': [
    { name: 'q', kind: 'text', required: false, description: 'Text to search for. Only items that contain it are returned.' },
    { name: 'limit', kind: 'number', required: false, description: 'How many items to return, from 1 to 100. Without it you get 25.' },
    { name: 'offset', kind: 'number', required: false, description: 'How many items to skip. Use it with `limit` to read the next page.' },
    { name: 'after', kind: 'text', required: false, description: 'The id of the last item you have. The answer starts with the item that follows it, which reads a long list without skipping or repeating when it changes meanwhile.' },
    { name: 'before', kind: 'text', required: false, description: 'The id of the first item you have. The answer ends with the item just before it. Give this or `after`, not both.' },
    { name: 'status', kind: 'text', required: false, description: 'Only domains in this state: `pending`, `verified` or `failed`.' },
    { name: 'region', kind: 'text', required: false, description: 'Only domains in this region.' },
  ],
  'domains.update': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
    { name: 'openTracking', kind: 'flag', required: false, description: 'Whether to count opens for mail from this domain.' },
    { name: 'clickTracking', kind: 'flag', required: false, description: 'Whether to count clicks for mail from this domain.' },
  ],
  'domains.remove': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
  ],
  'domains.dns': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the domain.' },
  ],
  'domains.publish': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the domain.' },
    { name: 'replace', kind: 'flag', required: false, description: 'Whether to replace the records that stand where these go. Without it nothing is replaced: the answer lists them as `conflicts` and nothing is written, so you can choose.' },
    { name: 'connectionId', kind: 'text', required: false, description: 'The connection to publish through, when more than one can write the zone. `domains.dns` lists them as `candidates`.' },
  ],
  'apiKeys.create': [
    { name: 'name', kind: 'text', required: true, description: 'A name to recognise the key by, such as the app that uses it.' },
    { name: 'access', kind: 'text', required: false, description: 'What the key may do: `full` for everything, `sending` for sending email and nothing else. Without it the key gets `sending`.' },
    { name: 'domainId', kind: 'text', required: false, description: 'The id of the one domain the key may send from. Only for a key with `sending` access.' },
    { name: 'mode', kind: 'text', required: false, description: '`live` for a key that sends real email. `test` for a key of the sandbox: every email it sends is simulated, reaches nobody and needs no verified domain. A test key always has `sending` access, and it may also read test emails with `emails.get` and `emails.list`. Without it the key is `live`.' },
  ],
  'apiKeys.enroll': [
    { name: 'name', kind: 'text', required: true, description: 'A name to recognise the key by, such as the app that holds it.' },
    { name: 'token', kind: 'text', required: true, description: 'The key itself, as Resend gave it. It starts with `re_`. It is checked with Resend, kept as a hash and never shown again.' },
    { name: 'access', kind: 'text', required: false, description: 'What the key may do here: `full` or `sending`. Without it the key keeps what it may do at Resend. A key that only sends there cannot be given `full`.' },
    { name: 'domainId', kind: 'text', required: false, description: 'The id of the one domain the key may send from. Only for a key with `sending` access.' },
  ],
  'apiKeys.list': [
    { name: 'q', kind: 'text', required: false, description: 'Text to search for. Only items that contain it are returned.' },
    { name: 'limit', kind: 'number', required: false, description: 'How many items to return, from 1 to 100. Without it you get 25.' },
    { name: 'offset', kind: 'number', required: false, description: 'How many items to skip. Use it with `limit` to read the next page.' },
    { name: 'after', kind: 'text', required: false, description: 'The id of the last item you have. The answer starts with the item that follows it, which reads a long list without skipping or repeating when it changes meanwhile.' },
    { name: 'before', kind: 'text', required: false, description: 'The id of the first item you have. The answer ends with the item just before it. Give this or `after`, not both.' },
    { name: 'access', kind: 'text', required: false, description: 'Only keys with this access: `full` or `sending`.' },
    { name: 'mode', kind: 'text', required: false, description: 'Only keys in this mode: `live` or `test`.' },
  ],
  'apiKeys.remove': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
  ],
  'webhooks.create': [
    { name: 'url', kind: 'text', required: true, description: 'A public `https://` address of yours that takes a POST.' },
    { name: 'events', kind: 'list', required: false, description: 'The events to be told about. Without it the webhook gets every event.' },
    { name: 'format', kind: 'text', required: false, description: 'How an event is written and signed. `resend` sends the `svix-id`, `svix-timestamp` and `svix-signature` headers and the body an endpoint built for Resend already reads. Without it, `native`.' },
    { name: 'secret', kind: 'text', required: false, description: 'The signing secret the endpoint already checks with, as Resend gave it: `whsec_` and Base64. Only for the `resend` format. Without it a new secret is made.' },
  ],
  'webhooks.list': [
    { name: 'q', kind: 'text', required: false, description: 'Text to search for. Only items that contain it are returned.' },
    { name: 'limit', kind: 'number', required: false, description: 'How many items to return, from 1 to 100. Without it you get 25.' },
    { name: 'offset', kind: 'number', required: false, description: 'How many items to skip. Use it with `limit` to read the next page.' },
    { name: 'after', kind: 'text', required: false, description: 'The id of the last item you have. The answer starts with the item that follows it, which reads a long list without skipping or repeating when it changes meanwhile.' },
    { name: 'before', kind: 'text', required: false, description: 'The id of the first item you have. The answer ends with the item just before it. Give this or `after`, not both.' },
    { name: 'status', kind: 'text', required: false, description: 'Only webhooks in this state: `enabled` or `disabled`.' },
  ],
  'webhooks.update': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
    { name: 'url', kind: 'text', required: false, description: 'A new address.' },
    { name: 'events', kind: 'list', required: false, description: 'The events to be told about from now on.' },
    { name: 'status', kind: 'text', required: false, description: '`enabled` to post events, `disabled` to stop.' },
    { name: 'format', kind: 'text', required: false, description: '`native` or `resend`: how events are written and signed from now on.' },
  ],
  'webhooks.remove': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
  ],
  'webhooks.test': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
  ],
  'webhooks.deliveries': [
    { name: 'q', kind: 'text', required: false, description: 'Text to search for. Only items that contain it are returned.' },
    { name: 'limit', kind: 'number', required: false, description: 'How many items to return, from 1 to 100. Without it you get 25.' },
    { name: 'offset', kind: 'number', required: false, description: 'How many items to skip. Use it with `limit` to read the next page.' },
    { name: 'after', kind: 'text', required: false, description: 'The id of the last item you have. The answer starts with the item that follows it, which reads a long list without skipping or repeating when it changes meanwhile.' },
    { name: 'before', kind: 'text', required: false, description: 'The id of the first item you have. The answer ends with the item just before it. Give this or `after`, not both.' },
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
  ],
  'webhooks.redeliver': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
    { name: 'deliveryId', kind: 'text', required: true, description: 'The id of the delivery, as the list of deliveries gives it.' },
  ],
  'imports.inspect': [
    { name: 'source', kind: 'text', required: false, description: 'The service to read the account from. Without it, `resend`.' },
    { name: 'apiKey', kind: 'text', required: true, description: 'A key of the other account with full access. At Resend it starts with `re_`. It is used to read, never to send or to change anything there.' },
  ],
  'imports.create': [
    { name: 'source', kind: 'text', required: false, description: 'The service to read the account from. Without it, `resend`.' },
    { name: 'apiKey', kind: 'text', required: true, description: 'A key of the other account with full access. At Resend it starts with `re_`. It is used to read, never to send or to change anything there.' },
    { name: 'resources', kind: 'list', required: false, description: 'What to bring over: any of `domains`, `suppressions`, `audiences`, `contacts`, `contact_properties`, `topics`, `templates`, `broadcasts`, `webhooks`, `events`, `automations` and `api_keys`. Without it, all of them.' },
  ],
  'imports.get': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
  ],
  'imports.list': [
    { name: 'q', kind: 'text', required: false, description: 'Text to search for. Only items that contain it are returned.' },
    { name: 'limit', kind: 'number', required: false, description: 'How many items to return, from 1 to 100. Without it you get 25.' },
    { name: 'offset', kind: 'number', required: false, description: 'How many items to skip. Use it with `limit` to read the next page.' },
    { name: 'after', kind: 'text', required: false, description: 'The id of the last item you have. The answer starts with the item that follows it, which reads a long list without skipping or repeating when it changes meanwhile.' },
    { name: 'before', kind: 'text', required: false, description: 'The id of the first item you have. The answer ends with the item just before it. Give this or `after`, not both.' },
    { name: 'status', kind: 'text', required: false, description: 'Only imports in this state.' },
  ],
  'imports.cancel': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
  ],
  'images.add': [
    { name: 'url', kind: 'text', required: true, description: 'The public `https://` address of the file: a PNG, JPEG, GIF or WebP image, or a WOFF2, WOFF, TrueType or OpenType font, of 5 MB at most.' },
  ],
  'images.upload': [
    { name: 'name', kind: 'text', required: true, description: 'The name of the file, such as `logo.png` or `brand.woff2`. The file is listed and found by it. What kind of file it is, is read from the file itself, never from the name.' },
    { name: 'content', kind: 'text', required: true, description: 'The file itself, encoded as Base64 with no `data:` prefix: a PNG, JPEG, GIF or WebP image, or a WOFF2, WOFF, TrueType or OpenType font, of 5 MB at most.' },
  ],
  'images.list': [
    { name: 'q', kind: 'text', required: false, description: 'Text to search for. Only items that contain it are returned.' },
    { name: 'limit', kind: 'number', required: false, description: 'How many items to return, from 1 to 100. Without it you get 25.' },
    { name: 'offset', kind: 'number', required: false, description: 'How many items to skip. Use it with `limit` to read the next page.' },
    { name: 'after', kind: 'text', required: false, description: 'The id of the last item you have. The answer starts with the item that follows it, which reads a long list without skipping or repeating when it changes meanwhile.' },
    { name: 'before', kind: 'text', required: false, description: 'The id of the first item you have. The answer ends with the item just before it. Give this or `after`, not both.' },
    { name: 'status', kind: 'text', required: false, description: 'Only files in this state: `pending`, `ready` or `failed`.' },
    { name: 'kind', kind: 'text', required: false, description: 'Only images, with `image`, or only fonts, with `font`.' },
  ],
  'images.get': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
  ],
  'images.remove': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
  ],
  'billing.plans': [
  ],
  'billing.checkout': [
    { name: 'planId', kind: 'text', required: true, description: 'The plan to buy: `starter`, `pro` or `max`.' },
    { name: 'interval', kind: 'text', required: false, description: 'Pay by the `month` or by the `year`. By the month when left out.' },
  ],
  'billing.portal': [
  ],
  'billing.invoices': [
  ],
  'contacts.create': [
    { name: 'email', kind: 'text', required: true, description: 'The address of the contact. A workspace holds an address once.' },
    { name: 'firstName', kind: 'text', required: false, description: 'The first name, used for `{{first_name}}` in broadcasts.' },
    { name: 'lastName', kind: 'text', required: false, description: 'The last name, used for `{{last_name}}` in broadcasts.' },
    { name: 'status', kind: 'text', required: false, description: '`subscribed` or `unsubscribed`. Without it the contact is subscribed.' },
    { name: 'properties', kind: 'json', required: false, description: 'Values of your own, by name, such as `{ "plan": "pro" }`: text, numbers and true or false. Up to 50.' },
    { name: 'audienceIds', kind: 'list', required: false, description: 'The ids of the audiences to put the contact in. Without it, in none.' },
    { name: 'topics', kind: 'json', required: false, description: 'What the contact chose for a topic, by the id of the topic: `opt_in` or `opt_out`. A topic left out follows its own default.' },
  ],
  'contacts.list': [
    { name: 'q', kind: 'text', required: false, description: 'Text to search for. Only items that contain it are returned.' },
    { name: 'limit', kind: 'number', required: false, description: 'How many items to return, from 1 to 100. Without it you get 25.' },
    { name: 'offset', kind: 'number', required: false, description: 'How many items to skip. Use it with `limit` to read the next page.' },
    { name: 'after', kind: 'text', required: false, description: 'The id of the last item you have. The answer starts with the item that follows it, which reads a long list without skipping or repeating when it changes meanwhile.' },
    { name: 'before', kind: 'text', required: false, description: 'The id of the first item you have. The answer ends with the item just before it. Give this or `after`, not both.' },
    { name: 'audienceId', kind: 'text', required: false, description: 'Only the contacts in this audience. Without it, every contact of the workspace.' },
    { name: 'status', kind: 'text', required: false, description: 'Only contacts in this state: `subscribed` or `unsubscribed`.' },
  ],
  'contacts.get': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the contact, or their address.' },
  ],
  'contacts.update': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the contact, or their address.' },
    { name: 'firstName', kind: 'text', required: false, description: 'A new first name.' },
    { name: 'lastName', kind: 'text', required: false, description: 'A new last name.' },
    { name: 'status', kind: 'text', required: false, description: '`subscribed` or `unsubscribed`.' },
    { name: 'properties', kind: 'json', required: false, description: 'Properties to set, by name. `null` removes one. The others stay as they are. A contact holds up to 50, and a change that would leave it with more is refused.' },
    { name: 'topics', kind: 'json', required: false, description: 'Choices to set, by the id of the topic: `opt_in` or `opt_out`. `null` goes back to the default of the topic. The others stay as they are.' },
  ],
  'contacts.remove': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the contact, or their address.' },
  ],
  'contactProperties.create': [
    { name: 'key', kind: 'text', required: true, description: 'The name of the property, such as `plan`: letters, digits and underscores, not starting with a digit.' },
    { name: 'type', kind: 'text', required: false, description: 'What its values are: `string`, `number` or `boolean`. Without it, `string`.' },
    { name: 'fallback', kind: 'json', required: false, description: 'What fills `{{key}}` for a contact with no value, of the same type as the property. Without it, nothing.' },
  ],
  'contactProperties.list': [
    { name: 'q', kind: 'text', required: false, description: 'Text to search for. Only items that contain it are returned.' },
    { name: 'limit', kind: 'number', required: false, description: 'How many items to return, from 1 to 100. Without it you get 25.' },
    { name: 'offset', kind: 'number', required: false, description: 'How many items to skip. Use it with `limit` to read the next page.' },
    { name: 'after', kind: 'text', required: false, description: 'The id of the last item you have. The answer starts with the item that follows it, which reads a long list without skipping or repeating when it changes meanwhile.' },
    { name: 'before', kind: 'text', required: false, description: 'The id of the first item you have. The answer ends with the item just before it. Give this or `after`, not both.' },
  ],
  'contactProperties.get': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
  ],
  'contactProperties.update': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
    { name: 'fallback', kind: 'json', required: true, description: 'The new fallback, of the same type as the property, or `null` for none.' },
  ],
  'contactProperties.remove': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
  ],
  'topics.create': [
    { name: 'name', kind: 'text', required: true, description: 'A name for the topic, such as `Product news`.' },
    { name: 'description', kind: 'text', required: false, description: 'A line about what the topic is, shown to readers.' },
    { name: 'defaultSubscription', kind: 'text', required: false, description: '`opt_in` when contacts get the topic unless they say no, `opt_out` when they only get it after they say yes. Without it, `opt_in`. It cannot be changed later.' },
    { name: 'visibility', kind: 'text', required: false, description: '`public` or `private`. Without it, `public`.' },
  ],
  'topics.list': [
    { name: 'q', kind: 'text', required: false, description: 'Text to search for. Only items that contain it are returned.' },
    { name: 'limit', kind: 'number', required: false, description: 'How many items to return, from 1 to 100. Without it you get 25.' },
    { name: 'offset', kind: 'number', required: false, description: 'How many items to skip. Use it with `limit` to read the next page.' },
    { name: 'after', kind: 'text', required: false, description: 'The id of the last item you have. The answer starts with the item that follows it, which reads a long list without skipping or repeating when it changes meanwhile.' },
    { name: 'before', kind: 'text', required: false, description: 'The id of the first item you have. The answer ends with the item just before it. Give this or `after`, not both.' },
    { name: 'contact', kind: 'text', required: false, description: 'The id of a contact, or their address. Each topic then says in `subscription` what that contact chose, or its default.' },
  ],
  'topics.get': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
  ],
  'topics.update': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
    { name: 'name', kind: 'text', required: false, description: 'A new name.' },
    { name: 'description', kind: 'text', required: false, description: 'A new description.' },
    { name: 'visibility', kind: 'text', required: false, description: '`public` or `private`.' },
  ],
  'topics.remove': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
  ],
  'suppressions.create': [
    { name: 'email', kind: 'text', required: true, description: 'The address to stop sending to.' },
  ],
  'suppressions.list': [
    { name: 'q', kind: 'text', required: false, description: 'Only addresses that contain this text.' },
    { name: 'reason', kind: 'text', required: false, description: 'Only entries with this reason: `bounce`, `complaint` or `manual`.' },
    { name: 'limit', kind: 'number', required: false, description: 'How many entries to return, from 1 to 100. Without it you get 25.' },
    { name: 'cursor', kind: 'text', required: false, description: 'The `next` value of the page before, to read the page after it.' },
  ],
  'suppressions.remove': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
  ],
  'inbound.list': [
    { name: 'q', kind: 'text', required: false, description: 'Text to search for. Only items that contain it are returned.' },
    { name: 'limit', kind: 'number', required: false, description: 'How many items to return, from 1 to 100. Without it you get 25.' },
    { name: 'offset', kind: 'number', required: false, description: 'How many items to skip. Use it with `limit` to read the next page.' },
    { name: 'after', kind: 'text', required: false, description: 'The id of the last item you have. The answer starts with the item that follows it, which reads a long list without skipping or repeating when it changes meanwhile.' },
    { name: 'before', kind: 'text', required: false, description: 'The id of the first item you have. The answer ends with the item just before it. Give this or `after`, not both.' },
    { name: 'range', kind: 'text', required: false, description: 'The period to look at, up to now: `today` is this hour and the 23 before it, and `week`, `month` and `year` are the last 7, 30 and 365 days in UTC, counting today. `custom` runs from `from` to `to`, and `all` or no value has no limit in time.' },
    { name: 'from', kind: 'text', required: false, description: 'The first day of a `custom` period, as a date such as `2026-11-01`.' },
    { name: 'to', kind: 'text', required: false, description: 'The last day of a `custom` period, as a date such as `2026-11-30`.' },
    { name: 'domain', kind: 'text', required: false, description: 'Only mail received on this domain.' },
  ],
  'inbound.get': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
  ],
  'inbound.attachments': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
  ],
  'inbound.attachment': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
    { name: 'attachment', kind: 'text', required: true, description: 'The id of one file of the email, such as `att_01_0`.' },
  ],
  'inbound.update': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
    { name: 'removeAttachments', kind: 'list', required: true, description: 'The ids of files to delete. Each stays in `files` with the state `removed`, so the email still lists what arrived.' },
  ],
  'inbound.remove': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
  ],
  'logs.list': [
    { name: 'q', kind: 'text', required: false, description: 'Text to search for. Only items that contain it are returned.' },
    { name: 'limit', kind: 'number', required: false, description: 'How many items to return, from 1 to 100. Without it you get 25.' },
    { name: 'offset', kind: 'number', required: false, description: 'How many items to skip. Use it with `limit` to read the next page.' },
    { name: 'after', kind: 'text', required: false, description: 'The id of the last item you have. The answer starts with the item that follows it, which reads a long list without skipping or repeating when it changes meanwhile.' },
    { name: 'before', kind: 'text', required: false, description: 'The id of the first item you have. The answer ends with the item just before it. Give this or `after`, not both.' },
    { name: 'range', kind: 'text', required: false, description: 'The period to look at, up to now: `today` is this hour and the 23 before it, and `week`, `month` and `year` are the last 7, 30 and 365 days in UTC, counting today. `custom` runs from `from` to `to`, and `all` or no value has no limit in time.' },
    { name: 'from', kind: 'text', required: false, description: 'The first day of a `custom` period, as a date such as `2026-11-01`.' },
    { name: 'to', kind: 'text', required: false, description: 'The last day of a `custom` period, as a date such as `2026-11-30`.' },
    { name: 'method', kind: 'text', required: false, description: 'Only requests with this HTTP verb.' },
    { name: 'outcome', kind: 'text', required: false, description: 'Only requests that ended this way: `success`, `client_error` or `server_error`.' },
    { name: 'keyId', kind: 'text', required: false, description: 'Only requests made with this API key.' },
    { name: 'resourceId', kind: 'text', required: false, description: 'Only requests that made or changed the thing with this id, such as an email.' },
    { name: 'tool', kind: 'text', required: false, description: 'Only MCP requests that called this tool.' },
  ],
  'logs.get': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
  ],
  'workspace.get': [
  ],
  'workspace.update': [
    { name: 'name', kind: 'text', required: false, description: 'A new name for the workspace.' },
    { name: 'image', kind: 'text', required: false, description: 'A new picture for the workspace: the content of a square WebP file in base64, at most 256 by 256 pixels and 64 KB. `null` removes the picture.' },
    { name: 'unsubscribePage', kind: 'json', required: false, description: 'How the unsubscribe page should look. Send every field of it.' },
    { name: 'billingEmail', kind: 'text', required: false, description: 'Where invoices and billing notices should go.' },
    { name: 'replyTo', kind: 'text', required: false, description: 'The address replies go to when a message names none and its template has none: every email, broadcast and automation step of the workspace. Empty to have none.' },
    { name: 'hostImages', kind: 'flag', required: false, description: 'Kept so that programs written before 2026-12-12 still work, and it changes nothing: every image and font of your templates and broadcasts is copied, and mail links only the copy.' },
  ],
  'members.invite': [
    { name: 'email', kind: 'text', required: true, description: 'The address to invite.' },
    { name: 'name', kind: 'text', required: false, description: 'The name of the person, shown until they sign in.' },
    { name: 'role', kind: 'text', required: false, description: 'What they may do: `admin`, `member` or `viewer`. Without it they join as a member.' },
  ],
  'members.list': [
    { name: 'q', kind: 'text', required: false, description: 'Text to search for. Only items that contain it are returned.' },
    { name: 'limit', kind: 'number', required: false, description: 'How many items to return, from 1 to 100. Without it you get 25.' },
    { name: 'offset', kind: 'number', required: false, description: 'How many items to skip. Use it with `limit` to read the next page.' },
    { name: 'after', kind: 'text', required: false, description: 'The id of the last item you have. The answer starts with the item that follows it, which reads a long list without skipping or repeating when it changes meanwhile.' },
    { name: 'before', kind: 'text', required: false, description: 'The id of the first item you have. The answer ends with the item just before it. Give this or `after`, not both.' },
    { name: 'role', kind: 'text', required: false, description: 'Only members with this role.' },
    { name: 'status', kind: 'text', required: false, description: 'Only members in this state: `active` or `invited`.' },
  ],
  'members.update': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
    { name: 'role', kind: 'text', required: false, description: 'A new role: `admin`, `member` or `viewer`.' },
    { name: 'resend', kind: 'flag', required: false, description: 'Send the invitation again, which gives the person 7 days from now to join. Only for someone who has not joined yet.' },
  ],
  'members.remove': [
    { name: 'id', kind: 'text', required: true, description: 'The id of the item.' },
  ],
  'server.get': [
  ],
  'server.inspect': [
  ],
  'account.get': [
  ],
  'methods.list': [
    { name: 'namespace', kind: 'text', required: false, description: 'Only the methods of this group.' },
  ],
  'ask.send': [
    { name: 'messages', kind: 'json', required: true, description: 'The conversation so far, oldest first. The last message is the question.' },
    { name: 'page', kind: 'text', required: false, description: 'The screen the person is on, so the answer can be about it.' },
    { name: 'run', kind: 'json', required: false, description: 'A change the assistant proposed and the person confirmed. With it the change is made and no model is asked.' },
  ],
}
