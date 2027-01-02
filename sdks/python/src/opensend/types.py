"""The input and the answer of every call, as TypedDicts.

Generated from the schemas the API checks them with. Do not edit it by hand. The
types describe and never restrict: a call sends and returns plain JSON.
"""

from typing import Any, Literal, NotRequired, Required, TypedDict


class EmailsSendInputTemplate(TypedDict):
    """A published template to build the email from. Its HTML takes the place of `html`,
    and its subject, plain text, sender and reply address are used when you give
    none.
    """

    id: str
    """The id or the alias of a published template."""
    variables: NotRequired[dict[str, str | float]]
    """A value for each `{{NAME}}` in the template, by name. A variable with a default
    in the template can be left out.
    """


class EmailsSendInputAttachments(TypedDict, total=False):
    filename: Required[str]
    """The name of the file as the recipient sees it."""
    content: str
    """The file, encoded as Base64. Give this or `path`, not both."""
    path: str
    """An `https://` address to fetch the file from. Give this or `content`, not both.
    """
    contentType: str
    """The media type of the file, such as `application/pdf`. Without it the type is
    taken from the name.
    """
    contentId: str
    """Shows the file in place inside the HTML, which names it as `cid:` and this id, as
    `<img src="cid:logo">` does for `logo`. Letters, digits and `. _ - + = $ @`, 128
    at most, and one of its own for each file of the email.
    """


EmailsSendInput = TypedDict(
    "EmailsSendInput",
    {
        "from": str,
        "to": Required[str | list[str]],
        "cc": str | list[str],
        "bcc": str | list[str],
        "replyTo": str,
        "subject": str,
        "html": str,
        "text": str,
        "headers": dict[str, str],
        "tags": dict[str, str],
        "template": EmailsSendInputTemplate,
        "topicId": str,
        "attachments": list[EmailsSendInputAttachments],
        "scheduledAt": str,
        "idempotencyKey": str,
    },
    total=False,
)
"""What emails.send takes.

`from`: The sender, on a verified domain. An address, or a name and an address as
`Acme <hello@mail.example.com>`. Needed unless a template gives one.

`to`: Who the email is for: one address, or a list. `to`, `cc` and `bcc` take 50
addresses at most together. A test address, such as `delivered@opensend.test` or
`bounced@opensend.test`, reaches nobody and ends the way its name says.

`cc`: Who gets a copy: one address, or a list, within the 50 addresses of `to`, `cc`
and `bcc` together.

`bcc`: Who gets a copy without the others seeing: one address, or a list, within the
50 addresses of `to`, `cc` and `bcc` together.

`replyTo`: The address replies go to, when it is not the sender. Without it, the one
of the template when it has one, then the default of the workspace.

`subject`: The subject line. Needed unless a template gives one.

`html`: The message as HTML. It is ignored with a template, whose HTML is sent in its
place.

`text`: The message as plain text. Send it with `html`, or alone. With a template it
replaces the plain text of the template.

`headers`: Extra headers for the message, by name. Up to 20, and not the ones the
platform writes itself. `In-Reply-To` and `References` join the email to the one it
answers.

`tags`: Labels of your own for the email, by name, such as `{ "campaign": "welcome"
}`. Up to 10, and each name and value is 1 to 256 letters, digits, `_` or `-`. They
come back on the email and in webhooks.

`template`: A published template to build the email from. Its HTML takes the place of
`html`, and its subject, plain text, sender and reply address are used when you give
none.

`topicId`: The id of a topic to send the email on. Each address in `to`, `cc` and
`bcc` is then checked by itself: a contact who is unsubscribed or does not get the
topic is left out, and an address that is no contact follows the default of the
topic. When nobody in `to` is left, the email is not sent and is kept as `failed`.
With `scheduledAt` the check is made again when that time comes.

`attachments`: Files to attach. Up to 10, and 10 MB together. A file with a
`contentId` is shown in place where the HTML names it.

`scheduledAt`: When to send it, as an ISO 8601 time with an offset, such as
`2026-12-01T09:00:00Z`. Up to 30 days ahead. Without it the email is sent now. With
`topicId` it goes out up to a minute after that time, to the addresses that still get
the topic then.

`idempotencyKey`: A key of your own, 1 to 256 letters, digits, `_`, `.`, `:` or `-`.
A repeat of this request with the same key within a day answers with the first result
and sends nothing, and the same key with other fields is refused with
`idempotency_mismatch`. The `Idempotency-Key` header does the same.
"""


class EmailsSendOutputAttachments(TypedDict):
    filename: str
    """The name of the file."""
    contentType: str | None
    """The media type of the file, or `null` when none was given."""
    size: int | None
    """The size of the file in bytes, or `null` when it was given by address."""
    contentId: str | None
    """The content id the HTML shows the file by in place, after `cid:`, or `null` for a
    file that is only attached.
    """


class EmailsSendOutputAutomation(TypedDict):
    id: str
    """The id of the automation."""
    runId: str
    """The id of the run."""
    stepId: str
    """The id of the step that sent it."""


class EmailsSendOutputEvents(TypedDict):
    type: Literal["queued", "sent", "delivered", "delayed", "bounced", "opened", "clicked", "complained", "failed", "scheduled", "canceled"]
    """What happened: the status the email moved to."""
    at: str
    """When it happened."""
    detail: str
    """More about it, such as the reason for a bounce. Often empty."""


EmailsSendOutput = TypedDict(
    "EmailsSendOutput",
    {
        "object": Literal["email"],
        "id": str,
        "from": str,
        "to": list[str],
        "subject": str,
        "status": Literal["queued", "sent", "delivered", "delayed", "bounced", "opened", "clicked", "complained", "failed", "scheduled", "canceled"],
        "mode": Literal["live", "test"],
        "domain": str,
        "cc": list[str],
        "bcc": list[str],
        "replyTo": str | None,
        "topicId": str | None,
        "scheduledAt": str | None,
        "createdAt": str,
        "html": str | None,
        "text": str | None,
        "headers": dict[str, str],
        "tags": dict[str, str],
        "attachments": list[EmailsSendOutputAttachments],
        "templateId": str | None,
        "automation": EmailsSendOutputAutomation | None,
        "events": list[EmailsSendOutputEvents],
    },
)
"""What emails.send answers with.

`id`: The id of the email.

`from`: The sender.

`to`: Who the email is for.

`subject`: The subject line.

`status`: Where the email is: `scheduled`, `queued`, `sent`, `delivered`, `delayed`,
`bounced`, `complained`, `failed` or `canceled`, and `opened` or `clicked` once the
recipient acts.

`mode`: `live` for a real email. `test` for an email of the sandbox: it was sent with
a test key or to test addresses, nothing left the service and what happened to it is
simulated.

`domain`: The domain it was sent from.

`cc`: Who got a copy.

`bcc`: Who got a copy without the others seeing.

`replyTo`: The address replies go to, or `null`.

`topicId`: The id of the topic it was sent on, or `null`. On a topic, `to`, `cc` and
`bcc` hold the addresses that get it, or everyone you named when the email is
`failed` because nobody in `to` does.

`scheduledAt`: When it is due to be sent, or `null` for an email sent at once.

`createdAt`: When the API accepted the email.

`html`: The message as HTML, or `null`.

`text`: The message as plain text, or `null`.

`headers`: The extra headers you sent, by name.

`tags`: The tags you sent, by name.

`attachments`: The files that were attached. Their content is not kept.

`templateId`: The id of the template it was built from, or `null`.

`automation`: The automation run that sent it, or `null` for an email you sent
yourself.

`events`: What has happened to the email, oldest first.
"""


EmailsBatchInputEmails = TypedDict(
    "EmailsBatchInputEmails",
    {
        "from": str,
        "to": Required[str | list[str]],
        "cc": str | list[str],
        "bcc": str | list[str],
        "replyTo": str,
        "subject": str,
        "html": str,
        "text": str,
        "headers": dict[str, str],
        "tags": dict[str, str],
        "template": EmailsSendInputTemplate,
        "topicId": str,
    },
    total=False,
)
"""`from`: The sender, on a verified domain. An address, or a name and an address as
`Acme <hello@mail.example.com>`. Needed unless a template gives one.

`to`: Who the email is for: one address, or a list. `to`, `cc` and `bcc` take 50
addresses at most together. A test address, such as `delivered@opensend.test` or
`bounced@opensend.test`, reaches nobody and ends the way its name says.

`cc`: Who gets a copy: one address, or a list, within the 50 addresses of `to`, `cc`
and `bcc` together.

`bcc`: Who gets a copy without the others seeing: one address, or a list, within the
50 addresses of `to`, `cc` and `bcc` together.

`replyTo`: The address replies go to, when it is not the sender. Without it, the one
of the template when it has one, then the default of the workspace.

`subject`: The subject line. Needed unless a template gives one.

`html`: The message as HTML. It is ignored with a template, whose HTML is sent in its
place.

`text`: The message as plain text. Send it with `html`, or alone. With a template it
replaces the plain text of the template.

`headers`: Extra headers for the message, by name. Up to 20, and not the ones the
platform writes itself. `In-Reply-To` and `References` join the email to the one it
answers.

`tags`: Labels of your own for the email, by name, such as `{ "campaign": "welcome"
}`. Up to 10, and each name and value is 1 to 256 letters, digits, `_` or `-`. They
come back on the email and in webhooks.

`template`: A published template to build the email from. Its HTML takes the place of
`html`, and its subject, plain text, sender and reply address are used when you give
none.

`topicId`: The id of a topic to send the email on. Each address in `to`, `cc` and
`bcc` is then checked by itself: a contact who is unsubscribed or does not get the
topic is left out, and an address that is no contact follows the default of the
topic. When nobody in `to` is left, the email is not sent and is kept as `failed`.
With `scheduledAt` the check is made again when that time comes.
"""


class EmailsBatchInput(TypedDict, total=False):
    """What emails.batch takes."""

    emails: Required[list[EmailsBatchInputEmails]]
    """The emails to send, up to 100. Each takes the same fields as one email, without
    attachments or a schedule.
    """
    validation: Literal["strict", "permissive"]
    """What an email refused while the batch is checked does to the others: `strict`
    refuses the whole batch and sends nothing, `permissive` sends the rest and lists
    the refused one with its reason. Without it you get `strict`. A malformed field
    in any email refuses the whole batch either way.
    """
    idempotencyKey: str
    """A key of your own, 1 to 256 letters, digits, `_`, `.`, `:` or `-`. A repeat of
    this request with the same key within a day answers with the first result and
    sends nothing, and the same key with other fields is refused with
    `idempotency_mismatch`. The `Idempotency-Key` header does the same.
    """


class EmailsBatchOutputDataError(TypedDict):
    code: str
    """The code of the refusal, or `topic_opted_out` for an email that was kept as
    `failed`.
    """
    message: str
    """The reason in words."""


class EmailsBatchOutputData(TypedDict):
    index: int
    """The position of this email in the list you sent, from 0."""
    id: str | None
    """The id of the email, or `null` when it was refused. An email that nobody on its
    topic gets is not refused: it is kept, so it has an id.
    """
    status: Literal["queued", "sent", "delivered", "delayed", "bounced", "opened", "clicked", "complained", "failed", "scheduled", "canceled"] | None
    """The status of the email, or `null` when it was refused. `failed` for an email
    that was kept and not sent, because nobody it was for gets its topic.
    """
    mode: Literal["live", "test"] | None
    """`live` for a real email, `test` for an email of the sandbox, or `null` when it
    was refused.
    """
    error: EmailsBatchOutputDataError | None
    """Why it was refused, or why it was kept as `failed` and not sent. `null` for an
    email that was accepted.
    """


class EmailsBatchOutput(TypedDict):
    """What emails.batch answers with."""

    object: Literal["list"]
    data: list[EmailsBatchOutputData]
    """One entry for each email you sent, in the same order."""
    sent: int
    """How many were accepted."""
    failed: int
    """How many were refused, or kept as `failed` because nobody on their topic gets
    them.
    """


class EmailsUpdateInput(TypedDict):
    """What emails.update takes after the id."""

    scheduledAt: str
    """The new time to send it, as an ISO 8601 time with an offset. Up to 30 days ahead.
    """


EmailsUpdateOutput = EmailsSendOutput
"""What emails.update answers with."""


EmailsCancelOutput = EmailsSendOutput
"""What emails.cancel answers with."""


EmailsGetOutput = TypedDict(
    "EmailsGetOutput",
    {
        "object": Literal["email"],
        "id": str,
        "from": str,
        "to": list[str],
        "subject": str,
        "status": Literal["queued", "sent", "delivered", "delayed", "bounced", "opened", "clicked", "complained", "failed", "scheduled", "canceled"],
        "mode": Literal["live", "test"],
        "domain": str,
        "cc": list[str],
        "bcc": list[str],
        "replyTo": str | None,
        "topicId": str | None,
        "scheduledAt": str | None,
        "createdAt": str,
        "html": str | None,
        "text": str | None,
        "headers": dict[str, str],
        "tags": dict[str, str],
        "attachments": list[EmailsSendOutputAttachments],
        "templateId": str | None,
        "automation": EmailsSendOutputAutomation | None,
        "events": list[EmailsSendOutputEvents],
        "threadId": str | None,
    },
)
"""What emails.get answers with.

`id`: The id of the email.

`from`: The sender.

`to`: Who the email is for.

`subject`: The subject line.

`status`: Where the email is: `scheduled`, `queued`, `sent`, `delivered`, `delayed`,
`bounced`, `complained`, `failed` or `canceled`, and `opened` or `clicked` once the
recipient acts.

`mode`: `live` for a real email. `test` for an email of the sandbox: it was sent with
a test key or to test addresses, nothing left the service and what happened to it is
simulated.

`domain`: The domain it was sent from.

`cc`: Who got a copy.

`bcc`: Who got a copy without the others seeing.

`replyTo`: The address replies go to, or `null`.

`topicId`: The id of the topic it was sent on, or `null`. On a topic, `to`, `cc` and
`bcc` hold the addresses that get it, or everyone you named when the email is
`failed` because nobody in `to` does.

`scheduledAt`: When it is due to be sent, or `null` for an email sent at once.

`createdAt`: When the API accepted the email.

`html`: The message as HTML, or `null`.

`text`: The message as plain text, or `null`.

`headers`: The extra headers you sent, by name.

`tags`: The tags you sent, by name.

`attachments`: The files that were attached. Their content is not kept.

`templateId`: The id of the template it was built from, or `null`.

`automation`: The automation run that sent it, or `null` for an email you sent
yourself.

`events`: What has happened to the email, oldest first.

`threadId`: The id of the thread the email is in, or `null` when no inbox has it.
"""


EmailsListInput = TypedDict(
    "EmailsListInput",
    {
        "q": str,
        "limit": int,
        "offset": int,
        "after": str,
        "before": str,
        "range": Literal["today", "week", "month", "year", "all", "custom"],
        "from": str,
        "to": str,
        "status": Literal["queued", "sent", "delivered", "delayed", "bounced", "opened", "clicked", "complained", "failed", "scheduled", "canceled"],
        "mode": Literal["live", "test"],
    },
    total=False,
)
"""What emails.list takes.

`q`: Text to search for. Only items that contain it are returned.

`limit`: How many items to return, from 1 to 100. Without it you get 25.

`offset`: How many items to skip. Use it with `limit` to read the next page.

`after`: The id of the last item you have. The answer starts with the item that
follows it, which reads a long list without skipping or repeating when it changes
meanwhile.

`before`: The id of the first item you have. The answer ends with the item just
before it. Give this or `after`, not both.

`range`: The period to look at, up to now: `today` is this hour and the 23 before it,
and `week`, `month` and `year` are the last 7, 30 and 365 days in UTC, counting
today. `custom` runs from `from` to `to`, and `all` or no value has no limit in time.

`from`: The first day of a `custom` period, as a date such as `2026-11-01`.

`to`: The last day of a `custom` period, as a date such as `2026-11-30`.

`status`: Only emails in this state.

`mode`: Only real emails (`live`) or only emails of the sandbox (`test`).
"""


EmailsListOutputData = TypedDict(
    "EmailsListOutputData",
    {
        "object": Literal["email"],
        "id": str,
        "from": str,
        "to": list[str],
        "subject": str,
        "status": Literal["queued", "sent", "delivered", "delayed", "bounced", "opened", "clicked", "complained", "failed", "scheduled", "canceled"],
        "mode": Literal["live", "test"],
        "domain": str,
        "cc": list[str],
        "bcc": list[str],
        "replyTo": str | None,
        "topicId": str | None,
        "scheduledAt": str | None,
        "createdAt": str,
    },
)
"""`id`: The id of the email.

`from`: The sender.

`to`: Who the email is for.

`subject`: The subject line.

`status`: Where the email is: `scheduled`, `queued`, `sent`, `delivered`, `delayed`,
`bounced`, `complained`, `failed` or `canceled`, and `opened` or `clicked` once the
recipient acts.

`mode`: `live` for a real email. `test` for an email of the sandbox: it was sent with
a test key or to test addresses, nothing left the service and what happened to it is
simulated.

`domain`: The domain it was sent from.

`cc`: Who got a copy.

`bcc`: Who got a copy without the others seeing.

`replyTo`: The address replies go to, or `null`.

`topicId`: The id of the topic it was sent on, or `null`. On a topic, `to`, `cc` and
`bcc` hold the addresses that get it, or everyone you named when the email is
`failed` because nobody in `to` does.

`scheduledAt`: When it is due to be sent, or `null` for an email sent at once.

`createdAt`: When the API accepted the email.
"""


class EmailsListOutput(TypedDict):
    """What emails.list answers with."""

    object: Literal["list"]
    data: list[EmailsListOutputData]
    """The items on this page."""
    total: int
    """How many items match in all, on every page together."""
    hasMore: bool
    """Whether more items follow this page."""


class BroadcastsCreateInputDesignFonts(TypedDict):
    family: str
    """The name of the font, such as `Inter`. A block or the page uses the font by
    naming it in `fontFamily`.
    """
    fallback: str
    """The fonts to use where this one does not load, the one you want most first, such
    as `Helvetica, Arial, sans-serif`. Pick fonts every device has.
    """
    url: str
    """The full `https` address of the font file: one this service serves, from an
    upload or one of the fonts it hosts, or one on your own domain or a CDN, which is
    copied here before mail links it. It cannot be a variable.
    """
    format: Literal["woff2", "woff", "truetype", "opentype"]
    """The format of the file: `woff2`, `woff`, `truetype` or `opentype`."""
    weight: NotRequired[float | str]
    """The weight this file holds: a number from 100 to 900 in hundreds, `normal` or
    `bold`, or for a variable font the lightest and the heaviest it draws, such as
    `100 900`. Without it, 400.
    """
    style: NotRequired[Literal["normal", "italic"]]
    """The style this file holds: `normal` or `italic`. Without it, `normal`."""


BroadcastsCreateInputDesignBody = TypedDict(
    "BroadcastsCreateInputDesignBody",
    {
        "kind": Required[Literal["Section", "Row", "Column", "Container", "Text", "Heading", "Button", "Link", "Img", "Hr", "Markdown", "CodeBlock", "CodeInline", "Html"]],
        "id": str,
        "style": dict[str, str | float],
        "align": Literal["left", "center", "right"],
        "className": str,
        "only": Literal["desktop", "phone"],
        "phone": dict[str, str | float],
        "dark": dict[str, str | float],
        "text": str,
        "children": list[Any],
        "href": str,
        "target": Literal["_blank", "_self"],
        "src": str,
        "alt": str,
        "width": str | float,
        "height": str | float,
        "valign": Literal["top", "middle", "bottom"],
        "as": Literal["h1", "h2", "h3", "h4", "h5", "h6"],
        "language": str,
        "theme": str,
        "lineNumbers": bool,
        "stack": bool,
    },
    total=False,
)
"""`kind`: What the block is. `Section`, `Row`, `Column` and `Container` hold other
blocks. `Text`, `Heading`, `Button`, `Link`, `Markdown`, `CodeBlock` and `CodeInline`
hold text. `Img` is an image, `Hr` a line and `Html` custom code: HTML of your own
that goes into the message as it is.

`id`: A name for the block that no other block of the design has: lowercase letters,
digits and hyphens. Leave it out and the block gets one.

`style`: CSS for the block, by property name, such as `{ "fontSize": "16px", "color":
"#111111" }`. Only properties that work in mail are taken.

`align`: Where the block sits across its line: `left`, `center` or `right`.

`className`: Class names for the block, one or several with one space between them,
such as `hero wide`, 200 characters at most. The `css` of the design reaches the
block by them. A name cannot start with `r-`.

`only`: The one kind of screen the block shows on: `desktop` hides it on a phone, and
`phone` shows it on a phone and nowhere else. Without it, the block shows everywhere.

`phone`: CSS that takes the place of the style of the block on a phone, a screen up
to 600 pixels wide, by property name, such as `{ "fontSize": "14px", "padding":
"12px" }`. It takes: fontSize, lineHeight, textAlign, padding, paddingTop,
paddingRight, paddingBottom, paddingLeft, margin, marginTop, marginRight,
marginBottom, marginLeft, width, maxWidth, height.

`dark`: Colours that take the place of the ones of the block for a reader in dark
mode, by property name, such as `{ "color": "#f4f4f5" }`. It takes: color,
backgroundColor, borderColor.

`text`: The words of a block that holds text, up to 20000 characters. `{{NAME}}`
marks a variable. A `Markdown` block takes Markdown here, a `CodeBlock` takes the
code and an `Html` block takes its HTML, up to 60000 characters.

`children`: The blocks inside a `Section`, a `Row`, a `Column` or a `Container`, each
shaped like a block of `body`. A `Row` takes `Column` blocks only, and a `Column`
sits in a `Row` only.

`href`: Where a `Button` or a `Link` leads: a full address, or one variable as the
whole value, such as `{{URL}}`.

`target`: Where the link opens: `_blank` for a new tab or `_self`. Without it,
`_blank`.

`src`: The address of the picture of an `Img`: a full address, or one variable as the
whole value.

`alt`: What the picture of an `Img` shows, in words, for someone who cannot see it.

`width`: The width of an `Img` or a `Column`: a number of pixels, or a length such as
`50%`.

`height`: The height of an `Img`: a number of pixels, or a length.

`valign`: Where the content of a `Column` sits: `top`, `middle` or `bottom`.

`as`: The level of a `Heading`, from `h1` to `h6`. Without it, `h1`.

`language`: The language of a `CodeBlock`, such as `typescript` or `bash`. One it
does not know is shown as plain text.

`theme`: The colours of a `CodeBlock`: `oneDark`, `oneLight`, `dracula`, `nord`,
`vscDarkPlus`, `vs`, `ghcolors` or `materialLight`. Without it, or with a name it
does not know, `oneDark`.

`lineNumbers`: Whether a `CodeBlock` numbers its lines.

`stack`: `true` puts the columns of a `Row` under each other on a phone. Only a `Row`
takes it.
"""


class BroadcastsCreateInputDesign(TypedDict, total=False):
    preview: str
    """The line a mail app shows beside the subject before the message is opened.
    `{{NAME}}` marks a variable.
    """
    style: dict[str, str | float]
    """CSS for the whole message, by property name. A background colour fills the page,
    a `maxWidth` centres the content, and `fontFamily`, `fontSize` and `lineHeight`
    are what text gets unless a block sets its own.
    """
    dark: dict[str, str | float]
    """Colours for the whole message for a reader in dark mode, by property name:
    `backgroundColor` fills the page, and `color` and `borderColor` go to the
    content. It takes: color, backgroundColor, borderColor.
    """
    fonts: list[BroadcastsCreateInputDesignFonts]
    """Fonts the message loads from an address of your own, 4 at most. A block or the
    page uses one by naming its `family` in `fontFamily`, and gets its `fallback`
    added for the mail apps that load no web fonts.
    """
    css: str
    """CSS of your own for the whole message, up to 20000 characters. It goes into the
    head after the rules the design makes, and reaches a block by its `className`. A
    rule that has to beat the style a block carries needs `!important`. `</style`,
    `@import`, `expression(`, `javascript:`, `behavior:`, `-moz-binding` are refused.
    """
    body: Required[list[BroadcastsCreateInputDesignBody]]
    """The blocks of the message, from top to bottom. A design holds 500 blocks at most,
    counting the ones inside others, and they sit 8 deep at most.
    """


BroadcastsCreateInput = TypedDict(
    "BroadcastsCreateInput",
    {
        "name": Required[str],
        "audienceId": Required[str],
        "topicId": str | None,
        "subject": str,
        "from": str,
        "replyTo": Literal[""] | str,
        "openTracking": bool,
        "clickTracking": bool,
        "html": str,
        "text": str,
        "design": BroadcastsCreateInputDesign | None,
        "starter": str,
        "style": Literal["minimal", "modern", "bold", "classic", "dark", "soft"],
    },
    total=False,
)
"""What broadcasts.create takes.

`name`: A name to recognise the broadcast by. Recipients never see it.

`audienceId`: The id of the audience to send to.

`topicId`: The id of a topic. The broadcast then only reaches the contacts who get
that topic, and its unsubscribe link takes a reader out of the topic and not out of
everything.

`subject`: The subject line. `{{first_name}}`, `{{last_name}}`, `{{email}}` and the
keys of your contact properties are filled in for each contact.

`from`: The sender, on a verified domain, such as `Acme <news@mail.example.com>`.

`replyTo`: The address replies go to, when it is not the sender. Empty to leave it to
the default of the workspace.

`openTracking`: Whether to count the opens of its messages. Without it, yes. A
broadcast follows its own switches, not those of its domain.

`clickTracking`: Whether to count the clicks in its messages, which rewrites its
links. Without it, yes.

`html`: The HTML of the message. The same variables as the subject, and
`{{unsubscribe_url}}` for the unsubscribe link, which is added at the end when the
HTML has none. Leave it out with `design`.

`text`: The plain text of the message, with the same variables. An unsubscribe link
is added at its end when it has no `{{unsubscribe_url}}`. Leave it out with `design`.

`design`: The message as blocks, in place of `html` and `text`, which are then made
from it. The same variables stand in the text of a block, and `{{unsubscribe_url}}`
as the whole `href` of a link. `null` or nothing for a broadcast written as HTML.

`starter`: The id of a ready-made template to start from, such as `announcement`, in
place of `design`, `html` and `text`. `templates.starters` lists them. The broadcast
gets its blocks, and its subject when you give none. A broadcast holds no defaults,
so the variables of the starter are written out: each becomes its default, or its
label when it has none, and a link or a picture with no default gets an example
address to replace. The names a broadcast fills for each contact stay variables:
`first_name`, `last_name`, `email`, `unsubscribe_url` and the keys of your contact
properties.

`style`: The look the starter is drawn in: `minimal`, `modern`, `bold`, `classic`,
`dark` or `soft`. Without it, the default style of the starter. It goes with
`starter` only.
"""


BroadcastsCreateOutputDesignBody = TypedDict(
    "BroadcastsCreateOutputDesignBody",
    {
        "kind": Required[Literal["Section", "Row", "Column", "Container", "Text", "Heading", "Button", "Link", "Img", "Hr", "Markdown", "CodeBlock", "CodeInline", "Html"]],
        "id": Required[str],
        "style": dict[str, str | float],
        "align": Literal["left", "center", "right"],
        "className": str,
        "only": Literal["desktop", "phone"],
        "phone": dict[str, str | float],
        "dark": dict[str, str | float],
        "text": str,
        "children": list[Any],
        "href": str,
        "target": Literal["_blank", "_self"],
        "src": str,
        "alt": str,
        "width": str | float,
        "height": str | float,
        "valign": Literal["top", "middle", "bottom"],
        "as": Literal["h1", "h2", "h3", "h4", "h5", "h6"],
        "language": str,
        "theme": str,
        "lineNumbers": bool,
        "stack": bool,
    },
    total=False,
)
"""`kind`: What the block is. `Section`, `Row`, `Column` and `Container` hold other
blocks. `Text`, `Heading`, `Button`, `Link`, `Markdown`, `CodeBlock` and `CodeInline`
hold text. `Img` is an image, `Hr` a line and `Html` custom code: HTML of your own
that goes into the message as it is.

`id`: The id of the block. No other block of the design has it.

`style`: CSS for the block, by property name, such as `{ "fontSize": "16px", "color":
"#111111" }`. Only properties that work in mail are taken.

`align`: Where the block sits across its line: `left`, `center` or `right`.

`className`: Class names for the block, one or several with one space between them,
such as `hero wide`, 200 characters at most. The `css` of the design reaches the
block by them. A name cannot start with `r-`.

`only`: The one kind of screen the block shows on: `desktop` hides it on a phone, and
`phone` shows it on a phone and nowhere else. Without it, the block shows everywhere.

`phone`: CSS that takes the place of the style of the block on a phone, a screen up
to 600 pixels wide, by property name, such as `{ "fontSize": "14px", "padding":
"12px" }`. It takes: fontSize, lineHeight, textAlign, padding, paddingTop,
paddingRight, paddingBottom, paddingLeft, margin, marginTop, marginRight,
marginBottom, marginLeft, width, maxWidth, height.

`dark`: Colours that take the place of the ones of the block for a reader in dark
mode, by property name, such as `{ "color": "#f4f4f5" }`. It takes: color,
backgroundColor, borderColor.

`text`: The words of a block that holds text, up to 20000 characters. `{{NAME}}`
marks a variable. A `Markdown` block takes Markdown here, a `CodeBlock` takes the
code and an `Html` block takes its HTML, up to 60000 characters.

`children`: The blocks inside a `Section`, a `Row`, a `Column` or a `Container`, each
shaped like a block of `body`. A `Row` takes `Column` blocks only, and a `Column`
sits in a `Row` only.

`href`: Where a `Button` or a `Link` leads: a full address, or one variable as the
whole value, such as `{{URL}}`.

`target`: Where the link opens: `_blank` for a new tab or `_self`. Without it,
`_blank`.

`src`: The address of the picture of an `Img`: a full address, or one variable as the
whole value.

`alt`: What the picture of an `Img` shows, in words, for someone who cannot see it.

`width`: The width of an `Img` or a `Column`: a number of pixels, or a length such as
`50%`.

`height`: The height of an `Img`: a number of pixels, or a length.

`valign`: Where the content of a `Column` sits: `top`, `middle` or `bottom`.

`as`: The level of a `Heading`, from `h1` to `h6`. Without it, `h1`.

`language`: The language of a `CodeBlock`, such as `typescript` or `bash`. One it
does not know is shown as plain text.

`theme`: The colours of a `CodeBlock`: `oneDark`, `oneLight`, `dracula`, `nord`,
`vscDarkPlus`, `vs`, `ghcolors` or `materialLight`. Without it, or with a name it
does not know, `oneDark`.

`lineNumbers`: Whether a `CodeBlock` numbers its lines.

`stack`: `true` puts the columns of a `Row` under each other on a phone. Only a `Row`
takes it.
"""


class BroadcastsCreateOutputDesign(TypedDict, total=False):
    preview: str
    """The line a mail app shows beside the subject before the message is opened.
    `{{NAME}}` marks a variable.
    """
    style: dict[str, str | float]
    """CSS for the whole message, by property name. A background colour fills the page,
    a `maxWidth` centres the content, and `fontFamily`, `fontSize` and `lineHeight`
    are what text gets unless a block sets its own.
    """
    dark: dict[str, str | float]
    """Colours for the whole message for a reader in dark mode, by property name:
    `backgroundColor` fills the page, and `color` and `borderColor` go to the
    content. It takes: color, backgroundColor, borderColor.
    """
    fonts: list[BroadcastsCreateInputDesignFonts]
    """Fonts the message loads from an address of your own, 4 at most. A block or the
    page uses one by naming its `family` in `fontFamily`, and gets its `fallback`
    added for the mail apps that load no web fonts.
    """
    css: str
    """CSS of your own for the whole message, up to 20000 characters. It goes into the
    head after the rules the design makes, and reaches a block by its `className`. A
    rule that has to beat the style a block carries needs `!important`. `</style`,
    `@import`, `expression(`, `javascript:`, `behavior:`, `-moz-binding` are refused.
    """
    body: Required[list[BroadcastsCreateOutputDesignBody]]
    """The blocks of the message, from top to bottom. A design holds 500 blocks at most,
    counting the ones inside others, and they sit 8 deep at most.
    """


BroadcastsCreateOutput = TypedDict(
    "BroadcastsCreateOutput",
    {
        "object": Literal["broadcast"],
        "id": str,
        "name": str,
        "subject": str,
        "audienceId": str,
        "audienceName": str,
        "topicId": str | None,
        "status": Literal["draft", "scheduled", "sent", "sending"],
        "pausedReason": Literal["limit", "service", "sender"] | None,
        "pausedDetail": str,
        "scheduledAt": str | None,
        "sentAt": str | None,
        "recipients": int,
        "delivered": int,
        "failed": int,
        "failedDetail": str,
        "from": str,
        "replyTo": str,
        "openTracking": bool,
        "clickTracking": bool,
        "html": str | None,
        "text": str | None,
        "design": BroadcastsCreateOutputDesign | None,
        "createdAt": str,
    },
)
"""What broadcasts.create answers with.

`id`: The id of the broadcast.

`name`: The name of the broadcast. Recipients never see it.

`subject`: The subject line.

`audienceId`: The id of the audience it goes to.

`audienceName`: The name of that audience.

`topicId`: The id of the topic it is sent on, or `null`. On a topic it only reaches
the contacts who get that topic.

`status`: `draft` until it is sent or scheduled, `scheduled` until its time,
`sending` while it goes out, `sent` after that.

`pausedReason`: Why it is not going on right now, or `null`. `limit` means the plan
has no marketing emails left this month. It goes on by itself once the month has
turned, the plan is larger or an open invoice for extra emails is paid. `service`
means the service that sends takes none of it for now, such as at its limit for a
day, and `pausedDetail` says more. It goes on by itself once that service does.
`sender` means the domain of its sender is not verified. It goes on once it is, and
after a day whoever is left counts in `failed`.

`pausedDetail`: What the service that sends said about it while `pausedReason` is
`service`. Empty when there is nothing to add.

`scheduledAt`: When it starts sending, or `null` when no time is set.

`sentAt`: When the last message was handed over, or `null`.

`recipients`: Before it sends, how many people are subscribed to its audience. Once
it starts sending, how many messages it has handed over.

`delivered`: How many messages were delivered.

`failed`: How many could not be sent.

`failedDetail`: Why the last of those could not be sent. Empty while there is none.

`from`: The sender, such as `Acme <news@mail.example.com>`.

`replyTo`: The address replies go to. Empty when it is the default of the workspace,
or the sender when there is none.

`openTracking`: Whether the opens of its messages are counted. On unless it was
switched off.

`clickTracking`: Whether the clicks in its messages are counted. On unless it was
switched off.

`html`: The HTML of the message, or `null`.

`text`: The plain text of the message, or `null`.

`design`: The blocks the broadcast is built from, or `null` for a broadcast written
as HTML. When it is set, `html` and `text` are made from it.

`createdAt`: When the broadcast was made.
"""


BroadcastsUpdateInput = TypedDict(
    "BroadcastsUpdateInput",
    {
        "name": str,
        "audienceId": str,
        "topicId": str | None,
        "subject": str,
        "from": str,
        "replyTo": Literal[""] | str,
        "openTracking": bool,
        "clickTracking": bool,
        "html": str | None,
        "text": str | None,
        "design": BroadcastsCreateInputDesign | None,
    },
    total=False,
)
"""What broadcasts.update takes after the id.

`name`: A new name.

`audienceId`: The id of another audience to send to.

`topicId`: The id of another topic, or `null` to send on no topic.

`subject`: A new subject line.

`from`: A new sender, on a verified domain.

`replyTo`: A new address for replies. Empty to leave it to the default of the
workspace, or to the sender when there is none.

`openTracking`: Whether to count the opens of its messages.

`clickTracking`: Whether to count the clicks in its messages.

`html`: New HTML, or `null` to remove it. A broadcast built from blocks takes
`design` in its place.

`text`: New plain text, or `null` to remove it. A broadcast built from blocks takes
`design` in its place.

`design`: New blocks, as the whole design. The HTML and the plain text are made from
them again. `null` turns the broadcast into one written as HTML, which keeps the HTML
and the plain text it has unless they come with it.
"""


BroadcastsUpdateOutput = BroadcastsCreateOutput
"""What broadcasts.update answers with."""


BroadcastsEditInputOperationsBlock = TypedDict(
    "BroadcastsEditInputOperationsBlock",
    {
        "kind": Required[Literal["Section", "Row", "Column", "Container", "Text", "Heading", "Button", "Link", "Img", "Hr", "Markdown", "CodeBlock", "CodeInline", "Html"]],
        "id": str,
        "style": dict[str, str | float],
        "align": Literal["left", "center", "right"],
        "className": str,
        "only": Literal["desktop", "phone"],
        "phone": dict[str, str | float],
        "dark": dict[str, str | float],
        "text": str,
        "children": list[Any],
        "href": str,
        "target": Literal["_blank", "_self"],
        "src": str,
        "alt": str,
        "width": str | float,
        "height": str | float,
        "valign": Literal["top", "middle", "bottom"],
        "as": Literal["h1", "h2", "h3", "h4", "h5", "h6"],
        "language": str,
        "theme": str,
        "lineNumbers": bool,
        "stack": bool,
    },
    total=False,
)
"""For `insert`: the block to add, shaped like a block of the `body` of a design, with
`children` when it holds other blocks. Without an `id` it gets one.

`kind`: What the block is. `Section`, `Row`, `Column` and `Container` hold other
blocks. `Text`, `Heading`, `Button`, `Link`, `Markdown`, `CodeBlock` and `CodeInline`
hold text. `Img` is an image, `Hr` a line and `Html` custom code: HTML of your own
that goes into the message as it is.

`id`: A name for the block that no other block of the design has: lowercase letters,
digits and hyphens. Leave it out and the block gets one.

`style`: CSS for the block, by property name, such as `{ "fontSize": "16px", "color":
"#111111" }`. Only properties that work in mail are taken.

`align`: Where the block sits across its line: `left`, `center` or `right`.

`className`: Class names for the block, one or several with one space between them,
such as `hero wide`, 200 characters at most. The `css` of the design reaches the
block by them. A name cannot start with `r-`.

`only`: The one kind of screen the block shows on: `desktop` hides it on a phone, and
`phone` shows it on a phone and nowhere else. Without it, the block shows everywhere.

`phone`: CSS that takes the place of the style of the block on a phone, a screen up
to 600 pixels wide, by property name, such as `{ "fontSize": "14px", "padding":
"12px" }`. It takes: fontSize, lineHeight, textAlign, padding, paddingTop,
paddingRight, paddingBottom, paddingLeft, margin, marginTop, marginRight,
marginBottom, marginLeft, width, maxWidth, height.

`dark`: Colours that take the place of the ones of the block for a reader in dark
mode, by property name, such as `{ "color": "#f4f4f5" }`. It takes: color,
backgroundColor, borderColor.

`text`: The words of a block that holds text, up to 20000 characters. `{{NAME}}`
marks a variable. A `Markdown` block takes Markdown here, a `CodeBlock` takes the
code and an `Html` block takes its HTML, up to 60000 characters.

`children`: The blocks inside a `Section`, a `Row`, a `Column` or a `Container`, each
shaped like a block of `body`. A `Row` takes `Column` blocks only, and a `Column`
sits in a `Row` only.

`href`: Where a `Button` or a `Link` leads: a full address, or one variable as the
whole value, such as `{{URL}}`.

`target`: Where the link opens: `_blank` for a new tab or `_self`. Without it,
`_blank`.

`src`: The address of the picture of an `Img`: a full address, or one variable as the
whole value.

`alt`: What the picture of an `Img` shows, in words, for someone who cannot see it.

`width`: The width of an `Img` or a `Column`: a number of pixels, or a length such as
`50%`.

`height`: The height of an `Img`: a number of pixels, or a length.

`valign`: Where the content of a `Column` sits: `top`, `middle` or `bottom`.

`as`: The level of a `Heading`, from `h1` to `h6`. Without it, `h1`.

`language`: The language of a `CodeBlock`, such as `typescript` or `bash`. One it
does not know is shown as plain text.

`theme`: The colours of a `CodeBlock`: `oneDark`, `oneLight`, `dracula`, `nord`,
`vscDarkPlus`, `vs`, `ghcolors` or `materialLight`. Without it, or with a name it
does not know, `oneDark`.

`lineNumbers`: Whether a `CodeBlock` numbers its lines.

`stack`: `true` puts the columns of a `Row` under each other on a phone. Only a `Row`
takes it.
"""


BroadcastsEditInputOperationsSet = TypedDict(
    "BroadcastsEditInputOperationsSet",
    {
        "align": Literal["left", "center", "right"] | None,
        "className": str | None,
        "only": Literal["desktop", "phone"] | None,
        "text": str | None,
        "href": str | None,
        "target": Literal["_blank", "_self"] | None,
        "src": str | None,
        "alt": str | None,
        "width": str | float | None,
        "height": str | float | None,
        "valign": Literal["top", "middle", "bottom"] | None,
        "as": Literal["h1", "h2", "h3", "h4", "h5", "h6"] | None,
        "language": str | None,
        "theme": str | None,
        "lineNumbers": bool | None,
        "stack": bool | None,
    },
    total=False,
)
"""For `update`: the fields of the block to change, by name. A field set to `null` is
taken off the block. `kind`, `id` and `children` cannot be changed, and `style`,
`phone` and `dark` have fields of their own in the operation.

`align`: Where the block sits across its line: `left`, `center` or `right`.

`className`: Class names for the block, one or several with one space between them,
such as `hero wide`, 200 characters at most. The `css` of the design reaches the
block by them. A name cannot start with `r-`.

`only`: The one kind of screen the block shows on: `desktop` hides it on a phone, and
`phone` shows it on a phone and nowhere else. Without it, the block shows everywhere.

`text`: The words of a block that holds text, up to 20000 characters. `{{NAME}}`
marks a variable. A `Markdown` block takes Markdown here, a `CodeBlock` takes the
code and an `Html` block takes its HTML, up to 60000 characters.

`href`: Where a `Button` or a `Link` leads: a full address, or one variable as the
whole value, such as `{{URL}}`.

`target`: Where the link opens: `_blank` for a new tab or `_self`. Without it,
`_blank`.

`src`: The address of the picture of an `Img`: a full address, or one variable as the
whole value.

`alt`: What the picture of an `Img` shows, in words, for someone who cannot see it.

`width`: The width of an `Img` or a `Column`: a number of pixels, or a length such as
`50%`.

`height`: The height of an `Img`: a number of pixels, or a length.

`valign`: Where the content of a `Column` sits: `top`, `middle` or `bottom`.

`as`: The level of a `Heading`, from `h1` to `h6`. Without it, `h1`.

`language`: The language of a `CodeBlock`, such as `typescript` or `bash`. One it
does not know is shown as plain text.

`theme`: The colours of a `CodeBlock`: `oneDark`, `oneLight`, `dracula`, `nord`,
`vscDarkPlus`, `vs`, `ghcolors` or `materialLight`. Without it, or with a name it
does not know, `oneDark`.

`lineNumbers`: Whether a `CodeBlock` numbers its lines.

`stack`: `true` puts the columns of a `Row` under each other on a phone. Only a `Row`
takes it.
"""


class BroadcastsEditInputOperations(TypedDict, total=False):
    op: Required[Literal["insert", "update", "move", "remove", "duplicate", "page"]]
    """What to do: `insert` adds a block, `update` changes one, `move` puts one
    somewhere else, `remove` takes one out with everything inside it, `duplicate`
    copies one right after itself with new ids, and `page` changes the style, the
    dark mode colours, the preview, the fonts or the CSS of the whole message.
    """
    id: str
    """For `update`, `move`, `remove` and `duplicate`: the id of the block."""
    block: BroadcastsEditInputOperationsBlock
    """For `insert`: the block to add, shaped like a block of the `body` of a design,
    with `children` when it holds other blocks. Without an `id` it gets one.
    """
    parent: str | None
    """For `insert` and `move`: the id of the block that takes it, which is a `Section`,
    a `Row`, a `Column` or a `Container`. Leave it out, or give `null`, for the top
    level of the message.
    """
    index: int
    """For `insert` and `move`: where the block ends up among the blocks of its parent,
    counted from 0. Leave it out for the end.
    """
    set: BroadcastsEditInputOperationsSet
    """For `update`: the fields of the block to change, by name. A field set to `null`
    is taken off the block. `kind`, `id` and `children` cannot be changed, and
    `style`, `phone` and `dark` have fields of their own in the operation.
    """
    style: dict[str, str | float | None]
    """For `update` and `page`: CSS to merge into the style of the block or of the whole
    message, by property name. A property set to `null` is taken out.
    """
    preview: str | None
    """For `page`: the line a mail app shows beside the subject before the message is
    opened. `null` takes it out.
    """
    fonts: list[BroadcastsCreateInputDesignFonts] | None
    """For `page`: the fonts of the message as the whole list, each shaped like a font
    of a design. `null` takes them all out.
    """
    phone: dict[str, str | float | None]
    """For `update`: CSS to merge into the phone style of the block, by property name. A
    property set to `null` is taken out.
    """
    dark: dict[str, str | float | None]
    """For `update` and `page`: colours to merge into the dark mode colours of the block
    or of the whole message, by property name. A property set to `null` is taken out.
    """
    css: str | None
    """For `page`: the CSS of the whole message, as the whole text. `null` takes it out.
    """


class BroadcastsEditInput(TypedDict):
    """What broadcasts.edit takes after the id."""

    operations: list[BroadcastsEditInputOperations]
    """What to change, in order: 1 to 50 operations. Each one works on the design the
    one before it left, and the design has to hold after each. When one is refused,
    nothing is saved.
    """


BroadcastsEditOutput = BroadcastsCreateOutput
"""What broadcasts.edit answers with."""


class BroadcastsSendInput(TypedDict, total=False):
    """What broadcasts.send takes after the id."""

    scheduledAt: str
    """When to start sending, as an ISO 8601 time in UTC that ends in `Z`, such as
    `2026-12-01T09:00:00Z`. Without it the broadcast starts now.
    """


BroadcastsSendOutput = BroadcastsCreateOutput
"""What broadcasts.send answers with."""


class BroadcastsTestInput(TypedDict):
    """What broadcasts.test takes after the id."""

    to: str | list[str]
    """Who gets the test: one address, or up to 50."""


BroadcastsTestOutput = EmailsSendOutput
"""What broadcasts.test answers with."""


class BroadcastsDuplicateInput(TypedDict, total=False):
    """What broadcasts.duplicate takes after the id."""

    name: str
    """A name for the copy. Without it the name gets "(copy)" added."""


BroadcastsDuplicateOutput = BroadcastsCreateOutput
"""What broadcasts.duplicate answers with."""


BroadcastsGetOutput = BroadcastsCreateOutput
"""What broadcasts.get answers with."""


class BroadcastsListInput(TypedDict, total=False):
    """What broadcasts.list takes."""

    q: str
    """Text to search for. Only items that contain it are returned."""
    limit: int
    """How many items to return, from 1 to 100. Without it you get 25."""
    offset: int
    """How many items to skip. Use it with `limit` to read the next page."""
    after: str
    """The id of the last item you have. The answer starts with the item that follows
    it, which reads a long list without skipping or repeating when it changes
    meanwhile.
    """
    before: str
    """The id of the first item you have. The answer ends with the item just before it.
    Give this or `after`, not both.
    """
    status: Literal["draft", "scheduled", "sent", "sending"]
    """Only broadcasts in this state: `draft`, `scheduled`, `sending` or `sent`."""
    audienceId: str
    """Only broadcasts for this audience."""


class BroadcastsListOutput(TypedDict):
    """What broadcasts.list answers with."""

    object: Literal["list"]
    data: list[BroadcastsCreateOutput]
    """The items on this page."""
    total: int
    """How many items match in all, on every page together."""
    hasMore: bool
    """Whether more items follow this page."""


class BroadcastsRemoveOutput(TypedDict):
    """What broadcasts.remove answers with."""

    object: Literal["list", "email", "broadcast", "audience", "template", "template_version", "automation_version", "template_starter", "automation", "metrics", "domain", "api_key", "webhook", "log", "workspace", "member", "method", "account", "inbound_email", "webhook_delivery", "contact", "plan", "plan_change", "checkout", "invoice", "ask_answer", "suppression", "chat", "automation_run", "event", "event_receipt", "import", "import_inventory", "topic", "contact_property", "image", "server", "statistics", "attachment", "dns_connection", "dns_connection_start", "domain_dns", "domain_publish", "inbox", "inbox_label", "thread", "thread_email", "note", "draft", "draft_text"]
    """What kind of thing was removed."""
    id: str
    """The id of what was removed."""
    deleted: Literal[True]
    """Always `true`: it is gone for good."""


class AudiencesCreateInput(TypedDict):
    """What audiences.create takes."""

    name: str
    """A name for the audience, such as `Newsletter`."""


class AudiencesCreateOutput(TypedDict):
    """What audiences.create answers with."""

    object: Literal["audience"]
    id: str
    """The id of the audience."""
    name: str
    """The name of the audience."""
    contacts: int
    """How many contacts are in it."""
    subscribed: int
    """How many of them are subscribed."""
    unsubscribed: int
    """How many of them have unsubscribed."""
    createdAt: str
    """When the audience was made."""


AudiencesListInput = TypedDict(
    "AudiencesListInput",
    {
        "q": str,
        "limit": int,
        "offset": int,
        "after": str,
        "before": str,
        "range": Literal["today", "week", "month", "year", "all", "custom"],
        "from": str,
        "to": str,
        "contact": str,
    },
    total=False,
)
"""What audiences.list takes.

`q`: Text to search for. Only items that contain it are returned.

`limit`: How many items to return, from 1 to 100. Without it you get 25.

`offset`: How many items to skip. Use it with `limit` to read the next page.

`after`: The id of the last item you have. The answer starts with the item that
follows it, which reads a long list without skipping or repeating when it changes
meanwhile.

`before`: The id of the first item you have. The answer ends with the item just
before it. Give this or `after`, not both.

`range`: The period to look at, up to now: `today` is this hour and the 23 before it,
and `week`, `month` and `year` are the last 7, 30 and 365 days in UTC, counting
today. `custom` runs from `from` to `to`, and `all` or no value has no limit in time.

`from`: The first day of a `custom` period, as a date such as `2026-11-01`.

`to`: The last day of a `custom` period, as a date such as `2026-11-30`.

`contact`: Only the audiences this contact is in, by the id of the contact or their
address. They come in the order the contact joined them.
"""


class AudiencesListOutput(TypedDict):
    """What audiences.list answers with."""

    object: Literal["list"]
    data: list[AudiencesCreateOutput]
    """The items on this page."""
    total: int
    """How many items match in all, on every page together."""
    hasMore: bool
    """Whether more items follow this page."""


AudiencesGetOutput = AudiencesCreateOutput
"""What audiences.get answers with."""


class AudiencesUpdateInput(TypedDict):
    """What audiences.update takes after the id."""

    name: str
    """The new name of the audience."""


AudiencesUpdateOutput = AudiencesCreateOutput
"""What audiences.update answers with."""


AudiencesRemoveOutput = BroadcastsRemoveOutput
"""What audiences.remove answers with."""


class AudiencesJoinInput(TypedDict):
    """What audiences.join takes after the id."""

    contact: str
    """The id of the contact, or their address."""


class AudiencesJoinOutput(TypedDict):
    """What audiences.join answers with."""

    object: Literal["contact"]
    id: str
    """The id of the contact."""
    email: str
    """The address of the contact. A workspace holds an address once."""
    firstName: str
    """The first name of the contact. Empty when it is not known."""
    lastName: str
    """The last name of the contact. Empty when it is not known."""
    status: Literal["subscribed", "unsubscribed"]
    """`subscribed` while the contact gets broadcasts, `unsubscribed` after they leave.
    """
    unsubscribedAt: str | None
    """When the contact unsubscribed, or `null`."""
    unsubscribeReason: Literal["too_many_emails", "not_for_me", "never_signed_up", "other"] | None
    """Why the contact unsubscribed, as they answered on the unsubscribe page:
    `too_many_emails`, `not_for_me`, `never_signed_up` or `other`. `null` when they
    gave no answer or left another way, such as from their mail app or through the
    API, and while they are subscribed. Subscribing again clears it.
    """
    properties: dict[str, str | float | bool]
    """Values of your own on the contact, by name. Automations can test them, and
    broadcasts and automations fill `{{name}}` slots with them.
    """
    audienceIds: list[str]
    """The ids of the audiences the contact is in."""
    topics: dict[str, Literal["opt_in", "opt_out"]]
    """What the contact chose for a topic, by the id of the topic: `opt_in` or
    `opt_out`. A topic that is not here follows its own default.
    """
    createdAt: str
    """When the contact was added."""
    updatedAt: str
    """When the contact last changed."""


AudiencesLeaveInput = AudiencesJoinInput
"""What audiences.leave takes after the id."""


AudiencesLeaveOutput = AudiencesJoinOutput
"""What audiences.leave answers with."""


TemplatesCreateInput = TypedDict(
    "TemplatesCreateInput",
    {
        "name": Required[str],
        "alias": str,
        "subject": str,
        "html": str,
        "design": BroadcastsCreateInputDesign | None,
        "starter": str,
        "style": Literal["minimal", "modern", "bold", "classic", "dark", "soft"],
        "text": str | None,
        "from": Literal[""] | str,
        "replyTo": Literal[""] | str,
        "defaults": dict[str, str],
    },
    total=False,
)
"""What templates.create takes.

`name`: A name for the template.

`alias`: A short name of your own to send with. It is kept in lowercase letters,
digits and hyphens, so `Order Confirmation` becomes `order-confirmation`. Without it
one is made from the name.

`subject`: The subject line. `{{NAME}}` marks a variable.

`html`: The HTML of the message. `{{NAME}}` marks a variable. Leave it out with
`design`.

`design`: The message as blocks, in place of `html` and `text`, which are then made
from it. `null` or nothing for a template written as HTML.

`starter`: The id of a ready-made template to start from, such as `welcome`, in place
of `design`, `html` and `text`. `templates.starters` lists them. The template gets
its blocks, and its subject and defaults when you give none.

`style`: The look the starter is drawn in: `minimal`, `modern`, `bold`, `classic`,
`dark` or `soft`. Without it, the default style of the starter. It goes with
`starter` only.

`text`: The message as plain text, for mail apps that show no HTML. `{{NAME}}` marks
a variable. `null` for none. Leave it out with `design`, and for a template built
from blocks.

`from`: The sender an email built from it gets when the send names none, such as
`Acme <hello@mail.example.com>`. Empty for none.

`replyTo`: The address replies go to when the send names none. Empty to leave it to
the default of the workspace.

`defaults`: A value for a variable, by name, used when a send gives none for it, such
as `{ "PLAN": "Free" }`. It replaces the defaults saved before.
"""


TemplatesCreateOutput = TypedDict(
    "TemplatesCreateOutput",
    {
        "object": Literal["template"],
        "id": str,
        "name": str,
        "alias": str,
        "status": Literal["draft", "published"],
        "subject": str,
        "html": str,
        "text": str | None,
        "from": str,
        "replyTo": str,
        "defaults": dict[str, str],
        "design": BroadcastsCreateOutputDesign | None,
        "layout": Literal["start", "center", "split"],
        "variables": list[str],
        "version": int,
        "publishedAt": str | None,
        "changed": bool,
        "updatedAt": str,
        "createdAt": str,
    },
)
"""What templates.create answers with.

`id`: The id of the template.

`name`: The name of the template.

`alias`: A short name of your own to send with in place of the id, such as `welcome`.

`status`: `draft` until it is published, `published` after that.

`subject`: The subject line, as last saved.

`html`: The HTML, as last saved.

`text`: The plain text version, as last saved, or `null` when it has none.

`from`: The sender an email built from it gets when the send names none. Empty for
none.

`replyTo`: The address replies go to when the send names none. Empty to leave it to
the default of the workspace.

`defaults`: A value for a variable, by name, used when a send gives none for it.

`design`: The blocks the template is built from, or `null` for a template written as
HTML. When it is set, `html` and `text` are made from it.

`layout`: How its preview is drawn in the dashboard.

`variables`: The names of the `{{NAME}}` variables in the subject, the HTML and the
plain text.

`version`: How many times it was published. 0 for a template that never was.

`publishedAt`: When it was last published, or `null`.

`changed`: Whether what is saved differs from what was last published. Emails use the
published version until you publish again.

`updatedAt`: When it was last saved.

`createdAt`: When the template was made.
"""


TemplatesGetOutput = TemplatesCreateOutput
"""What templates.get answers with."""


class TemplatesListInput(TypedDict, total=False):
    """What templates.list takes."""

    q: str
    """Text to search for. Only items that contain it are returned."""
    limit: int
    """How many items to return, from 1 to 100. Without it you get 25."""
    offset: int
    """How many items to skip. Use it with `limit` to read the next page."""
    after: str
    """The id of the last item you have. The answer starts with the item that follows
    it, which reads a long list without skipping or repeating when it changes
    meanwhile.
    """
    before: str
    """The id of the first item you have. The answer ends with the item just before it.
    Give this or `after`, not both.
    """
    status: Literal["draft", "published"]
    """Only templates in this state: `draft` or `published`."""


class TemplatesListOutput(TypedDict):
    """What templates.list answers with."""

    object: Literal["list"]
    data: list[TemplatesCreateOutput]
    """The items on this page."""
    total: int
    """How many items match in all, on every page together."""
    hasMore: bool
    """Whether more items follow this page."""


TemplatesUpdateInput = TypedDict(
    "TemplatesUpdateInput",
    {
        "name": str,
        "alias": str,
        "subject": str,
        "html": str,
        "design": BroadcastsCreateInputDesign | None,
        "text": str | None,
        "from": Literal[""] | str,
        "replyTo": Literal[""] | str,
        "defaults": dict[str, str],
    },
    total=False,
)
"""What templates.update takes after the id.

`name`: A new name.

`alias`: A new alias, kept in lowercase letters, digits and hyphens. It has to be
free.

`subject`: A new subject line.

`html`: New HTML. A template built from blocks takes `design` in its place.

`design`: New blocks, as the whole design. The HTML and the plain text are made from
them again. To change single blocks, send operations to `templates.edit` in its
place. `null` turns the template into one written as HTML, which keeps the HTML it
has unless `html` comes with it.

`text`: The message as plain text, for mail apps that show no HTML. `{{NAME}}` marks
a variable. `null` for none. Leave it out with `design`, and for a template built
from blocks.

`from`: The sender an email built from it gets when the send names none, such as
`Acme <hello@mail.example.com>`. Empty for none.

`replyTo`: The address replies go to when the send names none. Empty to leave it to
the default of the workspace.

`defaults`: A value for a variable, by name, used when a send gives none for it, such
as `{ "PLAN": "Free" }`. It replaces the defaults saved before.
"""


TemplatesUpdateOutput = TemplatesCreateOutput
"""What templates.update answers with."""


TemplatesEditInput = BroadcastsEditInput
"""What templates.edit takes after the id."""


TemplatesEditOutput = TemplatesCreateOutput
"""What templates.edit answers with."""


TemplatesPublishOutput = TemplatesCreateOutput
"""What templates.publish answers with."""


TemplatesTestInput = TypedDict(
    "TemplatesTestInput",
    {
        "to": Required[str | list[str]],
        "from": str,
        "variables": dict[str, str],
    },
    total=False,
)
"""What templates.test takes after the id.

`to`: Who gets the test: one address, or up to 50.

`from`: The sender of the test, on a verified domain. Without it, the one of the
template.

`variables`: A value for a variable, by name, for this test only. A variable with no
value and no default stays in the message as `{{NAME}}`.
"""


TemplatesTestOutput = EmailsSendOutput
"""What templates.test answers with."""


class TemplatesRenderInputDesign(TypedDict, total=False):
    """The blocks to render, shaped like the `design` of a template."""

    preview: str
    """The line a mail app shows beside the subject before the message is opened.
    `{{NAME}}` marks a variable.
    """
    style: dict[str, str | float]
    """CSS for the whole message, by property name. A background colour fills the page,
    a `maxWidth` centres the content, and `fontFamily`, `fontSize` and `lineHeight`
    are what text gets unless a block sets its own.
    """
    dark: dict[str, str | float]
    """Colours for the whole message for a reader in dark mode, by property name:
    `backgroundColor` fills the page, and `color` and `borderColor` go to the
    content. It takes: color, backgroundColor, borderColor.
    """
    fonts: list[BroadcastsCreateInputDesignFonts]
    """Fonts the message loads from an address of your own, 4 at most. A block or the
    page uses one by naming its `family` in `fontFamily`, and gets its `fallback`
    added for the mail apps that load no web fonts.
    """
    css: str
    """CSS of your own for the whole message, up to 20000 characters. It goes into the
    head after the rules the design makes, and reaches a block by its `className`. A
    rule that has to beat the style a block carries needs `!important`. `</style`,
    `@import`, `expression(`, `javascript:`, `behavior:`, `-moz-binding` are refused.
    """
    body: Required[list[BroadcastsCreateInputDesignBody]]
    """The blocks of the message, from top to bottom. A design holds 500 blocks at most,
    counting the ones inside others, and they sit 8 deep at most.
    """


class TemplatesRenderInput(TypedDict, total=False):
    """What templates.render takes."""

    design: Required[TemplatesRenderInputDesign]
    """The blocks to render, shaped like the `design` of a template."""
    variables: dict[str, str]
    """A value for a variable, by name. A variable with no value stays in the result as
    `{{NAME}}`.
    """
    marks: bool
    """`true` to mark every block in the HTML with `data-block` and its id, every
    variable in text with `data-variable` and its name, and the wrapper of custom
    code with `data-raw`, so an editor can find them. Leave it out for the HTML a
    template stores and sends.
    """


class TemplatesRenderOutput(TypedDict):
    """What templates.render answers with."""

    html: str
    """The HTML the design makes, as a whole document."""
    text: str
    """The same message as plain text."""


TemplatesDuplicateInput = BroadcastsDuplicateInput
"""What templates.duplicate takes after the id."""


TemplatesDuplicateOutput = TemplatesCreateOutput
"""What templates.duplicate answers with."""


class TemplatesVersionsInput(TypedDict, total=False):
    """What templates.versions takes after the id."""

    limit: int
    """How many items to return, from 1 to 100. Without it you get 25."""
    offset: int
    """How many items to skip. Use it with `limit` to read the next page."""


class TemplatesVersionsOutputData(TypedDict):
    object: Literal["template_version"]
    templateId: str
    """The id of the template it is a version of."""
    version: int
    """The number of the version. The first publish is 1."""
    subject: str
    """The subject line of that version."""
    publishedAt: str
    """When that version was published."""
    live: bool
    """`true` for the version emails are built from now."""


class TemplatesVersionsOutput(TypedDict):
    """What templates.versions answers with."""

    object: Literal["list"]
    data: list[TemplatesVersionsOutputData]
    """The items on this page."""
    total: int
    """How many items match in all, on every page together."""
    hasMore: bool
    """Whether more items follow this page."""


class TemplatesVersionInput(TypedDict):
    """What templates.version takes after the id."""

    version: int
    """The number of the version. The first publish is 1."""


TemplatesVersionOutput = TypedDict(
    "TemplatesVersionOutput",
    {
        "object": Literal["template_version"],
        "templateId": str,
        "version": int,
        "subject": str,
        "publishedAt": str,
        "live": bool,
        "html": str,
        "text": str | None,
        "from": str,
        "replyTo": str,
        "defaults": dict[str, str],
        "design": BroadcastsCreateOutputDesign | None,
    },
)
"""What templates.version answers with.

`templateId`: The id of the template it is a version of.

`version`: The number of the version. The first publish is 1.

`subject`: The subject line of that version.

`publishedAt`: When that version was published.

`live`: `true` for the version emails are built from now.

`html`: The HTML of that version.

`text`: The plain text of that version, or `null`.

`from`: The sender that version gives an email. Empty for none.

`replyTo`: The reply address of that version. Empty for none.

`defaults`: The default of each variable in that version, by name.

`design`: The blocks of that version, or `null` when it was written as HTML.
"""


TemplatesRestoreInput = TemplatesVersionInput
"""What templates.restore takes after the id."""


TemplatesRestoreOutput = TemplatesCreateOutput
"""What templates.restore answers with."""


TemplatesRemoveOutput = BroadcastsRemoveOutput
"""What templates.remove answers with."""


class TemplatesStartersInput(TypedDict, total=False):
    """What templates.starters takes."""

    limit: int
    """How many items to return, from 1 to 100. Without it you get 25."""
    offset: int
    """How many items to skip. Use it with `limit` to read the next page."""
    q: str
    """Text to search for. Only starters that have it in their name or their description
    are returned.
    """
    category: Literal["account", "commerce", "notify", "marketing", "events", "hospitality", "health", "education", "real-estate", "nonprofit", "travel", "recruiting", "community"]
    """Only starters of this kind: `account`, `commerce`, `notify`, `marketing`,
    `events`, `hospitality`, `health`, `education`, `real-estate`, `nonprofit`,
    `travel`, `recruiting` or `community`.
    """


class TemplatesStartersOutputData(TypedDict):
    object: Literal["template_starter"]
    id: str
    """The id of the starter. Pass it as `starter` to `templates.create` or
    `broadcasts.create`.
    """
    name: str
    """The name of the starter."""
    description: str
    """What the message is for and what it holds."""
    category: Literal["account", "commerce", "notify", "marketing", "events", "hospitality", "health", "education", "real-estate", "nonprofit", "travel", "recruiting", "community"]
    """The kind of mail it is, such as `account` or `commerce`."""
    subject: str
    """The subject line a template made from it starts with. `{{name}}` marks a
    variable.
    """
    styles: list[Literal["minimal", "modern", "bold", "classic", "dark", "soft"]]
    """The looks it can be drawn in."""
    defaultStyle: Literal["minimal", "modern", "bold", "classic", "dark", "soft"]
    """The look it is drawn in when you name none."""


class TemplatesStartersOutput(TypedDict):
    """What templates.starters answers with."""

    object: Literal["list"]
    data: list[TemplatesStartersOutputData]
    """The items on this page."""
    total: int
    """How many items match in all, on every page together."""
    hasMore: bool
    """Whether more items follow this page."""


class TemplatesStarterInput(TypedDict, total=False):
    """What templates.starter takes after the id."""

    style: Literal["minimal", "modern", "bold", "classic", "dark", "soft"]
    """The look to draw it in: `minimal`, `modern`, `bold`, `classic`, `dark` or `soft`.
    Without it, the default style of the starter.
    """


class TemplatesStarterOutputVariables(TypedDict):
    name: str
    """The name of the variable. It stands in the message as `{{name}}`."""
    label: str
    """What the variable holds, in a few words."""
    kind: Literal["text", "url", "image"]
    """What it takes: `text`, `url` for a full address or `image` for the address of a
    picture.
    """
    default: str | None
    """The value it gets when a send gives none. `null` when it has none: it then stays
    in the message as `{{name}}` until a send fills it.
    """


class TemplatesStarterOutputDesign(TypedDict, total=False):
    """The blocks of the message in that look, with their colours for dark mode, shaped
    like the `design` of a template.
    """

    preview: str
    """The line a mail app shows beside the subject before the message is opened.
    `{{NAME}}` marks a variable.
    """
    style: dict[str, str | float]
    """CSS for the whole message, by property name. A background colour fills the page,
    a `maxWidth` centres the content, and `fontFamily`, `fontSize` and `lineHeight`
    are what text gets unless a block sets its own.
    """
    dark: dict[str, str | float]
    """Colours for the whole message for a reader in dark mode, by property name:
    `backgroundColor` fills the page, and `color` and `borderColor` go to the
    content. It takes: color, backgroundColor, borderColor.
    """
    fonts: list[BroadcastsCreateInputDesignFonts]
    """Fonts the message loads from an address of your own, 4 at most. A block or the
    page uses one by naming its `family` in `fontFamily`, and gets its `fallback`
    added for the mail apps that load no web fonts.
    """
    css: str
    """CSS of your own for the whole message, up to 20000 characters. It goes into the
    head after the rules the design makes, and reaches a block by its `className`. A
    rule that has to beat the style a block carries needs `!important`. `</style`,
    `@import`, `expression(`, `javascript:`, `behavior:`, `-moz-binding` are refused.
    """
    body: Required[list[BroadcastsCreateOutputDesignBody]]
    """The blocks of the message, from top to bottom. A design holds 500 blocks at most,
    counting the ones inside others, and they sit 8 deep at most.
    """


class TemplatesStarterOutput(TypedDict):
    """What templates.starter answers with."""

    object: Literal["template_starter"]
    id: str
    """The id of the starter. Pass it as `starter` to `templates.create` or
    `broadcasts.create`.
    """
    name: str
    """The name of the starter."""
    description: str
    """What the message is for and what it holds."""
    category: Literal["account", "commerce", "notify", "marketing", "events", "hospitality", "health", "education", "real-estate", "nonprofit", "travel", "recruiting", "community"]
    """The kind of mail it is, such as `account` or `commerce`."""
    subject: str
    """The subject line a template made from it starts with. `{{name}}` marks a
    variable.
    """
    styles: list[Literal["minimal", "modern", "bold", "classic", "dark", "soft"]]
    """The looks it can be drawn in."""
    defaultStyle: Literal["minimal", "modern", "bold", "classic", "dark", "soft"]
    """The look it is drawn in when you name none."""
    variables: list[TemplatesStarterOutputVariables]
    """The variables of its subject and its message, each with its default."""
    style: Literal["minimal", "modern", "bold", "classic", "dark", "soft"]
    """The look it is drawn in here."""
    design: TemplatesStarterOutputDesign
    """The blocks of the message in that look, with their colours for dark mode, shaped
    like the `design` of a template.
    """
    defaults: dict[str, str]
    """The default of every variable that has one, by name. A template made from the
    starter gets them.
    """
    html: str
    """The HTML the design makes, with the defaults filled in. A variable with no
    default stays as `{{name}}`.
    """
    text: str
    """The same message as plain text."""


AutomationsCreateInputTriggerConditionsConditions = TypedDict(
    "AutomationsCreateInputTriggerConditionsConditions",
    {
        "kind": Required[Literal["data", "waited", "contact", "email", "event", "audience", "subscribed", "group"]],
        "field": str,
        "operator": Literal["equals", "not_equals", "greater_than", "greater_or_equal", "less_than", "less_or_equal", "contains", "not_contains", "starts_with", "ends_with", "exists", "is_empty"],
        "value": str | float | bool,
        "step": str,
        "status": Literal["delivered", "opened", "clicked", "bounced", "complained"],
        "event": str,
        "withinDays": int,
        "audienceId": str,
        "not": bool,
    },
    total=False,
)
"""`kind`: What is tested: `data` (a value in what started the run), `waited` (a value
in an event a wait step received), `contact` (a field or a property of the contact),
`email` (what happened to an email this run sent), `event` (whether the person sent
an event), `audience` (whether they are in an audience), `subscribed` (whether the
contact is subscribed) or `group` (several tests as one).

`field`: For `data`, `waited` and `contact`: the name of the value, such as `plan` or
`order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its
properties.

`operator`: For `data`, `waited` and `contact`: how the value is compared. `exists`
and `is_empty` take no `value`.

`value`: What the value is compared with. Text can hold `{{name}}` slots, filled from
the data of the run, what its waits received and the contact.

`step`: For `email`: the id of the step that sent it.

`status`: For `email`: what has to have happened to it: `delivered`, `opened`,
`clicked`, `bounced` or `complained`.

`event`: For `event` and `waited`: the name of the event. `event` sees only events
sent with `events.send` or a `send_event` step, not the built-in ones.

`withinDays`: For `event`: how many days back to look. Without it, since the run
started.

`audienceId`: For `audience`: the id of the audience.

`not`: `true` turns the test around.
"""


AutomationsCreateInputTriggerConditions = TypedDict(
    "AutomationsCreateInputTriggerConditions",
    {
        "kind": Required[Literal["data", "waited", "contact", "email", "event", "audience", "subscribed", "group"]],
        "field": str,
        "operator": Literal["equals", "not_equals", "greater_than", "greater_or_equal", "less_than", "less_or_equal", "contains", "not_contains", "starts_with", "ends_with", "exists", "is_empty"],
        "value": str | float | bool,
        "step": str,
        "status": Literal["delivered", "opened", "clicked", "bounced", "complained"],
        "event": str,
        "withinDays": int,
        "audienceId": str,
        "not": bool,
        "match": Literal["all", "any"],
        "conditions": list[AutomationsCreateInputTriggerConditionsConditions],
    },
    total=False,
)
"""`kind`: What is tested: `data` (a value in what started the run), `waited` (a value
in an event a wait step received), `contact` (a field or a property of the contact),
`email` (what happened to an email this run sent), `event` (whether the person sent
an event), `audience` (whether they are in an audience), `subscribed` (whether the
contact is subscribed) or `group` (several tests as one).

`field`: For `data`, `waited` and `contact`: the name of the value, such as `plan` or
`order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its
properties.

`operator`: For `data`, `waited` and `contact`: how the value is compared. `exists`
and `is_empty` take no `value`.

`value`: What the value is compared with. Text can hold `{{name}}` slots, filled from
the data of the run, what its waits received and the contact.

`step`: For `email`: the id of the step that sent it.

`status`: For `email`: what has to have happened to it: `delivered`, `opened`,
`clicked`, `bounced` or `complained`.

`event`: For `event` and `waited`: the name of the event. `event` sees only events
sent with `events.send` or a `send_event` step, not the built-in ones.

`withinDays`: For `event`: how many days back to look. Without it, since the run
started.

`audienceId`: For `audience`: the id of the audience.

`not`: `true` turns the test around.

`match`: For `group`: `all` when every test inside has to hold, `any` when one is
enough.

`conditions`: For `group`: the tests inside it.
"""


class AutomationsCreateInputTrigger(TypedDict, total=False):
    """What starts a run. Without it the automation waits for an event you name later.
    """

    kind: Required[Literal["event", "schedule", "date", "manual"]]
    """What starts a run: `event` (an event you send, or a built-in one), `schedule` (a
    time that repeats, for everyone in an audience), `date` (a date on each contact)
    or `manual` (only when you enrol someone).
    """
    event: str
    """For `event`: the name of the event, such as `order.paid`. The built-in names are
    `contact.created`, `contact.updated`, `contact.subscribed`,
    `contact.unsubscribed`, `contact.joined`, `contact.left`, `email.delivered`,
    `email.opened`, `email.clicked`, `email.bounced`, `email.complained` and
    `email.received`.
    """
    audienceId: str
    """The audience the automation is for. Needed for `schedule` and `date`. For `event`
    it limits the automation to contacts of that audience.
    """
    match: Literal["all", "any"]
    """`all` when every condition has to hold, `any` when one is enough. Without it,
    all.
    """
    conditions: list[AutomationsCreateInputTriggerConditions]
    """For `event`: tests the event and the person have to pass to start a run. Only
    `data`, `contact`, `audience`, `subscribed` and `group` tests can be used here.
    """
    every: Literal["day", "week", "month"]
    """For `schedule`: how often it repeats: `day`, `week` or `month`."""
    time: str
    """For `schedule` and `date`: the time of day it starts, as `HH:MM` in the time zone
    of the automation.
    """
    days: list[Literal["sun", "mon", "tue", "wed", "thu", "fri", "sat"]]
    """For a weekly `schedule`: the days it runs on, such as `["mon", "thu"]`."""
    dayOfMonth: int
    """For a monthly `schedule`: the day of the month, from 1 to 28."""
    property: str
    """For `date`: the contact property that holds the date, such as `trial_ends_at`."""
    offsetDays: int
    """For `date`: how many days after the date to start. A negative number starts
    before it.
    """
    yearly: bool
    """For `date`: `true` to start every year on that day, as for a birthday."""


class AutomationsCreateInputStepsDesign(TypedDict, total=False):
    """For `send_email`: the message built from blocks, as a template takes it. The
    `html` and `text` of the step are made from it each time the flow is saved, so
    what you send in them is replaced. Not with `template`.
    """

    preview: str
    """The line a mail app shows beside the subject before the message is opened.
    `{{NAME}}` marks a variable.
    """
    style: dict[str, str | float]
    """CSS for the whole message, by property name. A background colour fills the page,
    a `maxWidth` centres the content, and `fontFamily`, `fontSize` and `lineHeight`
    are what text gets unless a block sets its own.
    """
    dark: dict[str, str | float]
    """Colours for the whole message for a reader in dark mode, by property name:
    `backgroundColor` fills the page, and `color` and `borderColor` go to the
    content. It takes: color, backgroundColor, borderColor.
    """
    fonts: list[BroadcastsCreateInputDesignFonts]
    """Fonts the message loads from an address of your own, 4 at most. A block or the
    page uses one by naming its `family` in `fontFamily`, and gets its `fallback`
    added for the mail apps that load no web fonts.
    """
    css: str
    """CSS of your own for the whole message, up to 20000 characters. It goes into the
    head after the rules the design makes, and reaches a block by its `className`. A
    rule that has to beat the style a block carries needs `!important`. `</style`,
    `@import`, `expression(`, `javascript:`, `behavior:`, `-moz-binding` are refused.
    """
    body: Required[list[BroadcastsCreateInputDesignBody]]
    """The blocks of the message, from top to bottom. A design holds 500 blocks at most,
    counting the ones inside others, and they sit 8 deep at most.
    """


class AutomationsCreateInputStepsBranches(TypedDict, total=False):
    name: Required[str]
    """What the path is called. It shows on the canvas and in the run."""
    match: Literal["all", "any"]
    """`all` when every condition has to hold, `any` when one is enough. Without it,
    all.
    """
    conditions: list[AutomationsCreateInputTriggerConditions]
    """The tests a run has to pass to take this path, as on a `condition` step."""
    to: str | None
    """The id of the step that follows when this path is taken. `null` ends the run."""


class AutomationsCreateInputStepsShares(TypedDict):
    name: str
    """What the share is called. It shows on the canvas and in the run."""
    percent: int
    """The part of the people who take this share, in percent. The shares add up to 100.
    """
    to: NotRequired[str | None]
    """The id of the step that follows for this share. `null` ends the run."""


AutomationsCreateInputSteps = TypedDict(
    "AutomationsCreateInputSteps",
    {
        "id": Required[str],
        "kind": Required[Literal["send_email", "delay", "wait_until", "wait_for_event", "condition", "branch", "split", "update_contact", "delete_contact", "add_to_audience", "remove_from_audience", "webhook", "send_event", "ask_ai", "loop", "exit"]],
        "name": str,
        "next": str | None,
        "yes": str | None,
        "no": str | None,
        "from": str,
        "to": str,
        "replyTo": str,
        "subject": str,
        "html": str,
        "text": str,
        "template": str,
        "design": AutomationsCreateInputStepsDesign,
        "variables": dict[str, str],
        "topicId": str,
        "amount": int,
        "unit": Literal["minutes", "hours", "days", "weeks"],
        "time": str,
        "date": str,
        "before": bool,
        "days": list[Literal["sun", "mon", "tue", "wed", "thu", "fri", "sat"]],
        "event": str,
        "match": Literal["all", "any"],
        "conditions": list[AutomationsCreateInputTriggerConditions],
        "branches": list[AutomationsCreateInputStepsBranches],
        "percent": int,
        "shares": list[AutomationsCreateInputStepsShares],
        "back": str,
        "times": int,
        "prompt": str,
        "save": str,
        "choices": list[str],
        "model": Literal["standard", "fast"],
        "firstName": str,
        "lastName": str,
        "properties": dict[str, str | float | bool | None],
        "subscription": Literal["subscribed", "unsubscribed"],
        "audienceId": str,
        "webhookId": str,
        "data": dict[str, str | float | bool],
    },
    total=False,
)
"""`id`: An id for the step, unique in the flow: letters, digits and underscores,
starting with a letter.

`kind`: What the step does: `send_email`, `delay`, `wait_until`, `wait_for_event`,
`condition`, `branch`, `split`, `update_contact`, `delete_contact`,
`add_to_audience`, `remove_from_audience`, `webhook`, `send_event`, `ask_ai`, `loop`
or `exit`.

`name`: A name of your own for the step.

`next`: The id of the step that follows, or `null` to end the run here. Without it
the step after this one in the list follows. For `loop`: the step that follows once
the run has gone back `times` times. `exit` and `delete_contact` always end the run.

`yes`: For `condition`, `split` with `percent` and `wait_for_event`: the step that
follows when the condition holds, the person lands in the first share, or the event
arrives. `null` ends the run.

`no`: For `condition`, `split` with `percent` and `wait_for_event`: the step that
follows otherwise. For `branch`: the step that follows when no path holds. `null`
ends the run.

`from`: For `send_email`: the sender, on a verified domain, such as `Acme
<hello@mail.example.com>`. With a template that has a sender it can be left out.

`to`: For `send_email`: another recipient than the person of the run, such as a team
address.

`replyTo`: For `send_email`: the address replies go to. Without it, the one of the
template when it has one, then the default of the workspace.

`subject`: For `send_email`: the subject line. `{{name}}` slots are filled in.

`html`: For `send_email`: the message as HTML. `{{name}}` slots are filled in.

`text`: For `send_email`: the message as plain text. With a template it replaces the
plain text of the template.

`template`: For `send_email`: the id or the alias of a published template, in place
of `html`. A `subject` or `text` on the step replaces the one of the template. Not
with `design`.

`design`: For `send_email`: the message built from blocks, as a template takes it.
The `html` and `text` of the step are made from it each time the flow is saved, so
what you send in them is replaced. Not with `template`.

`variables`: For `send_email`: values for `{{name}}` slots, by name. A value can hold
slots of its own. A slot that nothing fills takes the default of the template, then
the fallback of the contact property of that name. A slot still empty after that
fails the run with `missing_variable`.

`topicId`: For `send_email`: the id of a topic to send the email on. A person who
does not get the topic is skipped at this step and the run goes on, an address that
is no contact follows the default of the topic, and the unsubscribe link takes the
reader out of that topic only. It is not applied when the step has `to`, or in a test
run.

`amount`: For `delay`: how long to wait. For `wait_for_event`: how long to wait for
the event before the `no` path is taken, 365 days without it. For `wait_until` with a
`date`: how long before or after the date to go on. It can be at most 365 days.

`unit`: The unit of `amount`: `minutes`, `hours`, `days` or `weeks`.

`time`: For `wait_until`: the time of day to go on at, as `HH:MM` in the time zone of
the automation. With a `date` that has no time, the time on that day.

`date`: For `wait_until`: a date to wait for, in place of a time of day. An ISO 8601
date or time such as `2026-12-24` or `2026-12-24T18:00:00Z`, a Unix time, or a slot
that holds one, such as `{{starts_at}}`. A date that has passed lets the run go on at
once. A date more than 365 days away, or one that cannot be read, fails the run.

`before`: For `wait_until` with a `date` and an `amount`: `true` to go on that long
before the date, such as a day before. Without it, that long after.

`days`: For `wait_until`: the days of the week it may go on, such as `["mon",
"tue"]`. Without it, any day.

`event`: For `wait_for_event`: the name of the event to wait for. For `send_event`:
the name of the event to send, one of your own.

`match`: `all` when every condition has to hold, `any` when one is enough. Without
it, all.

`conditions`: For `condition`: the tests. For `wait_for_event`: tests the event has
to pass, where `data` reads the event that arrives.

`branches`: For `branch`: two to eight paths, tested in order. A run takes the first
one whose conditions hold, and the `no` path when none does.

`percent`: For `split` into two: the share of people, in percent, who take the `yes`
path. The rest take `no`. Leave it out with `shares`.

`shares`: For `split` into more than two: two to eight shares, each with a name, a
percent and the step it leads to, adding up to 100. A run that comes back to the
split takes the same share, and a new run draws again. In place of `percent`, `yes`
and `no`.

`back`: For `loop`: the id of an earlier step to go back to. Every way from it back
to the loop has to pass a wait (`delay`, `wait_for_event`, or `wait_until` with a
time of day).

`times`: For `loop`: how many times a run goes back, from 1 to 100. After that it
goes on to `next`, and the count starts again the next time the run reaches the loop.

`prompt`: For `ask_ai`: what to ask the model. `{{name}}` slots are filled from the
run, as in an email. The model sees this text and nothing else. A workspace asks the
model at most 500 times a day, 20 on the free plan, tests included, and after that
the step waits until midnight UTC, or fails in a test.

`save`: For `ask_ai`: the name the answer is saved under in the data of the run, such
as `opening_line`. Later steps use it as `{{opening_line}}`, and a condition reads it
as data.

`choices`: For `ask_ai`: two to eight answers the model has to choose from, such as
`["billing", "support", "sales"]`. The choice is saved as written here, or as an
empty value when the model picks none of them, so a `branch` after it can follow it.

`model`: For `ask_ai`: which model answers. `standard` is the model of the assistant,
`fast` a smaller one that answers sooner, for short answers and choices. Without it,
`standard`.

`firstName`: For `update_contact`: a new first name.

`lastName`: For `update_contact`: a new last name.

`properties`: For `update_contact`: properties to set, by name. `null` removes one.
Text can hold `{{name}}` slots.

`subscription`: For `update_contact`: `subscribed` or `unsubscribed`.

`audienceId`: For `add_to_audience` and `remove_from_audience`: the id of the
audience.

`webhookId`: For `webhook`: the id of the webhook that gets an `automation.step`
event.

`data`: For `send_event`: values that go with the event, by name. Text can hold
`{{name}}` slots.
"""


AutomationsCreateInputSettingsWindow = TypedDict(
    "AutomationsCreateInputSettingsWindow",
    {
        "days": list[Literal["sun", "mon", "tue", "wed", "thu", "fri", "sat"]],
        "from": str,
        "to": str,
    },
)
"""`days`: The days emails may go out on, such as `["mon", "fri"]`.

`from`: When the sending hours open, as `HH:MM`.

`to`: When they close, as `HH:MM`.
"""


class AutomationsCreateInputSettingsFrequencyCap(TypedDict):
    emails: int
    """How many emails a person may get in the stretch of time, from 1 to 50."""
    within: int
    """How long the stretch of time is, in `unit`s, up to 365 days."""
    unit: Literal["minutes", "hours", "days", "weeks"]
    """The unit of `within`: `minutes`, `hours`, `days` or `weeks`."""
    scope: Literal["automation", "workspace", "all"]
    """Which emails count: `automation` for the ones this automation sent the person,
    `workspace` for the ones every automation of the workspace sent them, `all` for
    every email the workspace sent them, broadcasts and single emails included.
    """
    action: Literal["skip", "wait"]
    """What an email over the cap does: `skip` leaves it out and the run goes on, `wait`
    holds the run until the person is under the cap again.
    """


class AutomationsCreateInputSettings(TypedDict, total=False):
    """The rules of the automation. What you leave out keeps its default: `timezone`
    `UTC`, `reentry` `after_exit` with `reentryAfterDays` 0, `respectUnsubscribes`
    `true`, no `exitOn` events, and `null` for `window`, `frequencyCap` and
    `timezoneProperty`.
    """

    timezone: str
    """The time zone its times are read in, such as `Europe/London`."""
    reentry: Literal["once", "after_exit", "always"]
    """Whether a person can go through it again: `once` (never), `after_exit` (when they
    are not in it any more) or `always` (every time, even while they are in it).
    """
    reentryAfterDays: int
    """With `after_exit`: how many days have to pass after a run ends. 0 for none."""
    window: AutomationsCreateInputSettingsWindow | None
    """The sending hours. An email that is due outside them waits until they open.
    `null` sends at any time.
    """
    exitOn: list[str]
    """Events that take a person out of the automation when they arrive."""
    respectUnsubscribes: bool
    """`true` for marketing: triggers do not enter an unsubscribed contact
    (`automations.enroll` does), a run ends at its next email to the contact once the
    contact has unsubscribed, and emails to contacts carry the unsubscribe link.
    `false` for mail that always has to arrive, such as receipts.
    """
    frequencyCap: AutomationsCreateInputSettingsFrequencyCap | None
    """How many emails one person may get in a stretch of time before an email step of
    this automation holds back. `null` for no cap.
    """
    timezoneProperty: str | None
    """The contact property that holds each person's own time zone, such as `timezone`
    with `Europe/Paris` in it. When it is set, the sending hours, the times and dates
    of `wait_until` and the time of a schedule or date trigger are read in that zone,
    or in `timezone` for a person whose zone is missing or unknown. `null` reads
    every time in `timezone`.
    """


class AutomationsCreateInput(TypedDict, total=False):
    """What automations.create takes."""

    name: Required[str]
    """A name for the automation."""
    description: str
    """A sentence about what it is for."""
    trigger: AutomationsCreateInputTrigger
    """What starts a run. Without it the automation waits for an event you name later.
    """
    steps: list[AutomationsCreateInputSteps]
    """The steps of the flow. The first one is where a run starts."""
    settings: AutomationsCreateInputSettings
    """The rules of the automation. What you leave out keeps its default: `timezone`
    `UTC`, `reentry` `after_exit` with `reentryAfterDays` 0, `respectUnsubscribes`
    `true`, no `exitOn` events, and `null` for `window`, `frequencyCap` and
    `timezoneProperty`.
    """


class AutomationsCreateOutputTrigger(TypedDict, total=False):
    """What starts a run, in the copy you edit."""

    kind: Required[Literal["event", "schedule", "date", "manual"]]
    """What starts a run: `event` (an event you send, or a built-in one), `schedule` (a
    time that repeats, for everyone in an audience), `date` (a date on each contact)
    or `manual` (only when you enrol someone).
    """
    event: str
    """For `event`: the name of the event, such as `order.paid`. The built-in names are
    `contact.created`, `contact.updated`, `contact.subscribed`,
    `contact.unsubscribed`, `contact.joined`, `contact.left`, `email.delivered`,
    `email.opened`, `email.clicked`, `email.bounced`, `email.complained` and
    `email.received`.
    """
    audienceId: str
    """The audience the automation is for. Needed for `schedule` and `date`. For `event`
    it limits the automation to contacts of that audience.
    """
    match: Literal["all", "any"]
    """`all` when every condition has to hold, `any` when one is enough. Without it,
    all.
    """
    conditions: list[AutomationsCreateInputTriggerConditions]
    """For `event`: tests the event and the person have to pass to start a run. Only
    `data`, `contact`, `audience`, `subscribed` and `group` tests can be used here.
    """
    every: Literal["day", "week", "month"]
    """For `schedule`: how often it repeats: `day`, `week` or `month`."""
    time: str
    """For `schedule` and `date`: the time of day it starts, as `HH:MM` in the time zone
    of the automation.
    """
    days: list[Literal["sun", "mon", "tue", "wed", "thu", "fri", "sat"]]
    """For a weekly `schedule`: the days it runs on, such as `["mon", "thu"]`."""
    dayOfMonth: int
    """For a monthly `schedule`: the day of the month, from 1 to 28."""
    property: str
    """For `date`: the contact property that holds the date, such as `trial_ends_at`."""
    offsetDays: int
    """For `date`: how many days after the date to start. A negative number starts
    before it.
    """
    yearly: bool
    """For `date`: `true` to start every year on that day, as for a birthday."""


class AutomationsCreateOutputSettings(TypedDict):
    """The rules of the automation, in the copy you edit."""

    timezone: str
    """The time zone its times are read in, such as `Europe/London`."""
    reentry: Literal["once", "after_exit", "always"]
    """Whether a person can go through it again: `once` (never), `after_exit` (when they
    are not in it any more) or `always` (every time, even while they are in it).
    """
    reentryAfterDays: int
    """With `after_exit`: how many days have to pass after a run ends. 0 for none."""
    window: AutomationsCreateInputSettingsWindow | None
    """The sending hours. An email that is due outside them waits until they open.
    `null` sends at any time.
    """
    exitOn: list[str]
    """Events that take a person out of the automation when they arrive."""
    respectUnsubscribes: bool
    """`true` for marketing: triggers do not enter an unsubscribed contact
    (`automations.enroll` does), a run ends at its next email to the contact once the
    contact has unsubscribed, and emails to contacts carry the unsubscribe link.
    `false` for mail that always has to arrive, such as receipts.
    """
    frequencyCap: AutomationsCreateInputSettingsFrequencyCap | None
    """How many emails one person may get in a stretch of time before an email step of
    this automation holds back. `null` for no cap.
    """
    timezoneProperty: str | None
    """The contact property that holds each person's own time zone, such as `timezone`
    with `Europe/Paris` in it. When it is set, the sending hours, the times and dates
    of `wait_until` and the time of a schedule or date trigger are read in that zone,
    or in `timezone` for a person whose zone is missing or unknown. `null` reads
    every time in `timezone`.
    """


class AutomationsCreateOutputStats(TypedDict):
    """What its runs have done so far."""

    entered: int
    """How many runs have started."""
    active: int
    """How many runs are going on now."""
    completed: int
    """How many runs reached the end of their path."""
    exited: int
    """How many runs left early."""
    failed: int
    """How many runs ended on a step that failed."""
    canceled: int
    """How many runs were cancelled."""
    sent: int
    """How many emails its runs sent."""
    lastRunAt: str | None
    """When a run last started, or `null`."""


class AutomationsCreateOutputStepsDesign(TypedDict, total=False):
    """For `send_email`: the message built from blocks, when the step has one."""

    preview: str
    """The line a mail app shows beside the subject before the message is opened.
    `{{NAME}}` marks a variable.
    """
    style: dict[str, str | float]
    """CSS for the whole message, by property name. A background colour fills the page,
    a `maxWidth` centres the content, and `fontFamily`, `fontSize` and `lineHeight`
    are what text gets unless a block sets its own.
    """
    dark: dict[str, str | float]
    """Colours for the whole message for a reader in dark mode, by property name:
    `backgroundColor` fills the page, and `color` and `borderColor` go to the
    content. It takes: color, backgroundColor, borderColor.
    """
    fonts: list[BroadcastsCreateInputDesignFonts]
    """Fonts the message loads from an address of your own, 4 at most. A block or the
    page uses one by naming its `family` in `fontFamily`, and gets its `fallback`
    added for the mail apps that load no web fonts.
    """
    css: str
    """CSS of your own for the whole message, up to 20000 characters. It goes into the
    head after the rules the design makes, and reaches a block by its `className`. A
    rule that has to beat the style a block carries needs `!important`. `</style`,
    `@import`, `expression(`, `javascript:`, `behavior:`, `-moz-binding` are refused.
    """
    body: Required[list[BroadcastsCreateOutputDesignBody]]
    """The blocks of the message, from top to bottom. A design holds 500 blocks at most,
    counting the ones inside others, and they sit 8 deep at most.
    """


AutomationsCreateOutputSteps = TypedDict(
    "AutomationsCreateOutputSteps",
    {
        "id": Required[str],
        "kind": Required[Literal["send_email", "delay", "wait_until", "wait_for_event", "condition", "branch", "split", "update_contact", "delete_contact", "add_to_audience", "remove_from_audience", "webhook", "send_event", "ask_ai", "loop", "exit"]],
        "name": str,
        "next": str | None,
        "yes": str | None,
        "no": str | None,
        "from": str,
        "to": str,
        "replyTo": str,
        "subject": str,
        "html": str,
        "text": str,
        "template": str,
        "design": AutomationsCreateOutputStepsDesign,
        "variables": dict[str, str],
        "topicId": str,
        "amount": int,
        "unit": Literal["minutes", "hours", "days", "weeks"],
        "time": str,
        "date": str,
        "before": bool,
        "days": list[Literal["sun", "mon", "tue", "wed", "thu", "fri", "sat"]],
        "event": str,
        "match": Literal["all", "any"],
        "conditions": list[AutomationsCreateInputTriggerConditions],
        "branches": list[AutomationsCreateInputStepsBranches],
        "percent": int,
        "shares": list[AutomationsCreateInputStepsShares],
        "back": str,
        "times": int,
        "prompt": str,
        "save": str,
        "choices": list[str],
        "model": Literal["standard", "fast"],
        "firstName": str,
        "lastName": str,
        "properties": dict[str, str | float | bool | None],
        "subscription": Literal["subscribed", "unsubscribed"],
        "audienceId": str,
        "webhookId": str,
        "data": dict[str, str | float | bool],
    },
    total=False,
)
"""`id`: An id for the step, unique in the flow: letters, digits and underscores,
starting with a letter.

`kind`: What the step does: `send_email`, `delay`, `wait_until`, `wait_for_event`,
`condition`, `branch`, `split`, `update_contact`, `delete_contact`,
`add_to_audience`, `remove_from_audience`, `webhook`, `send_event`, `ask_ai`, `loop`
or `exit`.

`name`: A name of your own for the step.

`next`: The id of the step that follows, or `null` to end the run here. Without it
the step after this one in the list follows. For `loop`: the step that follows once
the run has gone back `times` times. `exit` and `delete_contact` always end the run.

`yes`: For `condition`, `split` with `percent` and `wait_for_event`: the step that
follows when the condition holds, the person lands in the first share, or the event
arrives. `null` ends the run.

`no`: For `condition`, `split` with `percent` and `wait_for_event`: the step that
follows otherwise. For `branch`: the step that follows when no path holds. `null`
ends the run.

`from`: For `send_email`: the sender, on a verified domain, such as `Acme
<hello@mail.example.com>`. With a template that has a sender it can be left out.

`to`: For `send_email`: another recipient than the person of the run, such as a team
address.

`replyTo`: For `send_email`: the address replies go to. Without it, the one of the
template when it has one, then the default of the workspace.

`subject`: For `send_email`: the subject line. `{{name}}` slots are filled in.

`html`: For `send_email`: the message as HTML. `{{name}}` slots are filled in.

`text`: For `send_email`: the message as plain text. With a template it replaces the
plain text of the template.

`template`: For `send_email`: the id or the alias of a published template, in place
of `html`. A `subject` or `text` on the step replaces the one of the template. Not
with `design`.

`design`: For `send_email`: the message built from blocks, when the step has one.

`variables`: For `send_email`: values for `{{name}}` slots, by name. A value can hold
slots of its own. A slot that nothing fills takes the default of the template, then
the fallback of the contact property of that name. A slot still empty after that
fails the run with `missing_variable`.

`topicId`: For `send_email`: the id of a topic to send the email on. A person who
does not get the topic is skipped at this step and the run goes on, an address that
is no contact follows the default of the topic, and the unsubscribe link takes the
reader out of that topic only. It is not applied when the step has `to`, or in a test
run.

`amount`: For `delay`: how long to wait. For `wait_for_event`: how long to wait for
the event before the `no` path is taken, 365 days without it. For `wait_until` with a
`date`: how long before or after the date to go on. It can be at most 365 days.

`unit`: The unit of `amount`: `minutes`, `hours`, `days` or `weeks`.

`time`: For `wait_until`: the time of day to go on at, as `HH:MM` in the time zone of
the automation. With a `date` that has no time, the time on that day.

`date`: For `wait_until`: a date to wait for, in place of a time of day. An ISO 8601
date or time such as `2026-12-24` or `2026-12-24T18:00:00Z`, a Unix time, or a slot
that holds one, such as `{{starts_at}}`. A date that has passed lets the run go on at
once. A date more than 365 days away, or one that cannot be read, fails the run.

`before`: For `wait_until` with a `date` and an `amount`: `true` to go on that long
before the date, such as a day before. Without it, that long after.

`days`: For `wait_until`: the days of the week it may go on, such as `["mon",
"tue"]`. Without it, any day.

`event`: For `wait_for_event`: the name of the event to wait for. For `send_event`:
the name of the event to send, one of your own.

`match`: `all` when every condition has to hold, `any` when one is enough. Without
it, all.

`conditions`: For `condition`: the tests. For `wait_for_event`: tests the event has
to pass, where `data` reads the event that arrives.

`branches`: For `branch`: two to eight paths, tested in order. A run takes the first
one whose conditions hold, and the `no` path when none does.

`percent`: For `split` into two: the share of people, in percent, who take the `yes`
path. The rest take `no`. Leave it out with `shares`.

`shares`: For `split` into more than two: two to eight shares, each with a name, a
percent and the step it leads to, adding up to 100. A run that comes back to the
split takes the same share, and a new run draws again. In place of `percent`, `yes`
and `no`.

`back`: For `loop`: the id of an earlier step to go back to. Every way from it back
to the loop has to pass a wait (`delay`, `wait_for_event`, or `wait_until` with a
time of day).

`times`: For `loop`: how many times a run goes back, from 1 to 100. After that it
goes on to `next`, and the count starts again the next time the run reaches the loop.

`prompt`: For `ask_ai`: what to ask the model. `{{name}}` slots are filled from the
run, as in an email. The model sees this text and nothing else. A workspace asks the
model at most 500 times a day, 20 on the free plan, tests included, and after that
the step waits until midnight UTC, or fails in a test.

`save`: For `ask_ai`: the name the answer is saved under in the data of the run, such
as `opening_line`. Later steps use it as `{{opening_line}}`, and a condition reads it
as data.

`choices`: For `ask_ai`: two to eight answers the model has to choose from, such as
`["billing", "support", "sales"]`. The choice is saved as written here, or as an
empty value when the model picks none of them, so a `branch` after it can follow it.

`model`: For `ask_ai`: which model answers. `standard` is the model of the assistant,
`fast` a smaller one that answers sooner, for short answers and choices. Without it,
`standard`.

`firstName`: For `update_contact`: a new first name.

`lastName`: For `update_contact`: a new last name.

`properties`: For `update_contact`: properties to set, by name. `null` removes one.
Text can hold `{{name}}` slots.

`subscription`: For `update_contact`: `subscribed` or `unsubscribed`.

`audienceId`: For `add_to_audience` and `remove_from_audience`: the id of the
audience.

`webhookId`: For `webhook`: the id of the webhook that gets an `automation.step`
event.

`data`: For `send_event`: values that go with the event, by name. Text can hold
`{{name}}` slots.
"""


class AutomationsCreateOutputProblems(TypedDict):
    code: Literal["missing", "invalid", "unknown_step", "unreachable", "loop", "empty"]
    """What kind of problem it is: `missing`, `invalid`, `unknown_step`, `unreachable`,
    `loop` or `empty`.
    """
    step: str | None
    """The id of the step it is about, or `null` for the trigger and the settings."""
    field: str
    """The field it is about, such as `subject` or `trigger.event`."""
    message: str
    """The problem in words."""
    blocking: bool
    """`true` when it has to be fixed before the automation can be published."""


class AutomationsCreateOutputStepStats(TypedDict):
    id: str
    """The id of the step."""
    entered: int
    """How many runs got to this step."""
    here: int
    """How many runs are waiting at this step now."""
    done: int
    """How many runs went past it."""
    failed: int
    """How many runs failed on it."""
    skipped: int
    """How many runs skipped it."""
    sent: int
    """How many emails it sent."""
    delivered: int
    """How many of those were delivered."""
    opened: int
    """How many were opened."""
    clicked: int
    """How many had a link clicked."""
    bounced: int
    """How many bounced."""
    complained: int
    """How many were marked as spam."""
    yes: int
    """How many runs took its `yes` path."""
    no: int
    """How many runs took its `no` path."""


class AutomationsCreateOutputBackfill(TypedDict):
    status: Literal["running", "done"]
    """`running` while contacts are still being looked at, `done` once all of them were.
    """
    checked: int
    """How many contacts were looked at so far."""
    entered: int
    """How many of them entered the automation."""
    total: int
    """How many contacts there are to look at, as last counted."""
    startedAt: str
    """When it started."""
    finishedAt: str | None
    """When it ended, or `null` while it runs."""


class AutomationsCreateOutput(TypedDict):
    """What automations.create answers with."""

    object: Literal["automation"]
    id: str
    """The id of the automation."""
    name: str
    """The name of the automation."""
    description: str
    """A sentence about what it is for. Empty when none was given."""
    status: Literal["draft", "active", "paused"]
    """`draft` until it is published, `active` while people can enter, `paused` when it
    is held.
    """
    pausedReason: Literal["manual", "sender", "template", "audience", "webhook", "limit", "model"] | None
    """Why it is paused: `manual` when a person paused it, what stopped working
    (`sender`, `template`, `audience`, `webhook`, or `model` when no model is
    connected for an AI step), or `limit` when the plan has no emails left this
    month, which ends by itself once the month has turned, the plan is larger or an
    open invoice for extra emails is paid. `null` while it is not paused.
    """
    pausedDetail: str
    """More about why it is paused. Empty when a person paused it."""
    trigger: AutomationsCreateOutputTrigger
    """What starts a run, in the copy you edit."""
    settings: AutomationsCreateOutputSettings
    """The rules of the automation, in the copy you edit."""
    stepCount: int
    """How many steps the copy you edit has."""
    version: int
    """The number of the published version. 0 when it was never published."""
    publishedAt: str | None
    """When it was last published, or `null`."""
    changed: bool
    """`true` when the copy you edit differs from the published one."""
    stats: AutomationsCreateOutputStats
    """What its runs have done so far."""
    createdAt: str
    """When the automation was made."""
    updatedAt: str
    """When it was last changed."""
    steps: list[AutomationsCreateOutputSteps]
    """The steps of the copy you edit. The first one is where a run starts."""
    problems: list[AutomationsCreateOutputProblems]
    """What is missing or wrong in the copy you edit. Senders, templates, webhooks,
    audiences and the model of `ask_ai` steps are checked only when you publish or
    test, so a copy with no problems listed can still be refused.
    """
    stepStats: list[AutomationsCreateOutputStepStats]
    """What happened at each step, by step id."""
    backfill: AutomationsCreateOutputBackfill | None
    """How far `automations.backfill` got the last time it entered the people who
    already qualified, or `null` when it never did.
    """


class AutomationsUpdateInputTrigger(TypedDict, total=False):
    """What starts a run, as it should be saved."""

    kind: Required[Literal["event", "schedule", "date", "manual"]]
    """What starts a run: `event` (an event you send, or a built-in one), `schedule` (a
    time that repeats, for everyone in an audience), `date` (a date on each contact)
    or `manual` (only when you enrol someone).
    """
    event: str
    """For `event`: the name of the event, such as `order.paid`. The built-in names are
    `contact.created`, `contact.updated`, `contact.subscribed`,
    `contact.unsubscribed`, `contact.joined`, `contact.left`, `email.delivered`,
    `email.opened`, `email.clicked`, `email.bounced`, `email.complained` and
    `email.received`.
    """
    audienceId: str
    """The audience the automation is for. Needed for `schedule` and `date`. For `event`
    it limits the automation to contacts of that audience.
    """
    match: Literal["all", "any"]
    """`all` when every condition has to hold, `any` when one is enough. Without it,
    all.
    """
    conditions: list[AutomationsCreateInputTriggerConditions]
    """For `event`: tests the event and the person have to pass to start a run. Only
    `data`, `contact`, `audience`, `subscribed` and `group` tests can be used here.
    """
    every: Literal["day", "week", "month"]
    """For `schedule`: how often it repeats: `day`, `week` or `month`."""
    time: str
    """For `schedule` and `date`: the time of day it starts, as `HH:MM` in the time zone
    of the automation.
    """
    days: list[Literal["sun", "mon", "tue", "wed", "thu", "fri", "sat"]]
    """For a weekly `schedule`: the days it runs on, such as `["mon", "thu"]`."""
    dayOfMonth: int
    """For a monthly `schedule`: the day of the month, from 1 to 28."""
    property: str
    """For `date`: the contact property that holds the date, such as `trial_ends_at`."""
    offsetDays: int
    """For `date`: how many days after the date to start. A negative number starts
    before it.
    """
    yearly: bool
    """For `date`: `true` to start every year on that day, as for a birthday."""


class AutomationsUpdateInputSettings(TypedDict, total=False):
    """The rules to change. What you leave out stays as it is."""

    timezone: str
    """The time zone its times are read in, such as `Europe/London`."""
    reentry: Literal["once", "after_exit", "always"]
    """Whether a person can go through it again: `once` (never), `after_exit` (when they
    are not in it any more) or `always` (every time, even while they are in it).
    """
    reentryAfterDays: int
    """With `after_exit`: how many days have to pass after a run ends. 0 for none."""
    window: AutomationsCreateInputSettingsWindow | None
    """The sending hours. An email that is due outside them waits until they open.
    `null` sends at any time.
    """
    exitOn: list[str]
    """Events that take a person out of the automation when they arrive."""
    respectUnsubscribes: bool
    """`true` for marketing: triggers do not enter an unsubscribed contact
    (`automations.enroll` does), a run ends at its next email to the contact once the
    contact has unsubscribed, and emails to contacts carry the unsubscribe link.
    `false` for mail that always has to arrive, such as receipts.
    """
    frequencyCap: AutomationsCreateInputSettingsFrequencyCap | None
    """How many emails one person may get in a stretch of time before an email step of
    this automation holds back. `null` for no cap.
    """
    timezoneProperty: str | None
    """The contact property that holds each person's own time zone, such as `timezone`
    with `Europe/Paris` in it. When it is set, the sending hours, the times and dates
    of `wait_until` and the time of a schedule or date trigger are read in that zone,
    or in `timezone` for a person whose zone is missing or unknown. `null` reads
    every time in `timezone`.
    """


class AutomationsUpdateInput(TypedDict, total=False):
    """What automations.update takes after the id."""

    name: str
    """A new name."""
    description: str
    """A new sentence about what it is for."""
    trigger: AutomationsUpdateInputTrigger
    """What starts a run, as it should be saved."""
    steps: list[AutomationsCreateInputSteps]
    """Every step of the flow, as it should be saved. The first one is where a run
    starts.
    """
    settings: AutomationsUpdateInputSettings
    """The rules to change. What you leave out stays as it is."""


AutomationsUpdateOutput = AutomationsCreateOutput
"""What automations.update answers with."""


AutomationsPublishOutput = AutomationsCreateOutput
"""What automations.publish answers with."""


class AutomationsPauseInput(TypedDict, total=False):
    """What automations.pause takes after the id."""

    runs: Literal["hold", "finish", "cancel"]
    """What happens to the people already in it: `hold` keeps them where they are until
    you resume, `finish` lets them go on to the end, `cancel` ends each run at its
    next step, so a waiting run ends when its wait is over. Without it they are held.
    """


AutomationsPauseOutput = AutomationsCreateOutput
"""What automations.pause answers with."""


AutomationsResumeOutput = AutomationsCreateOutput
"""What automations.resume answers with."""


class AutomationsTestInput(TypedDict):
    """What automations.test takes after the id."""

    email: str
    """The address the test runs for, as the person of the run. Its emails go there,
    except those of a step with `to`.
    """
    data: NotRequired[dict[str, Any]]
    """Data to run it with, as an event would carry."""


class AutomationsTestOutputSteps(TypedDict):
    id: str
    """The id of the step."""
    kind: Literal["send_email", "delay", "wait_until", "wait_for_event", "condition", "branch", "split", "update_contact", "delete_contact", "add_to_audience", "remove_from_audience", "webhook", "send_event", "ask_ai", "loop", "exit"]
    """What the step does."""
    name: str
    """The name of the step."""
    outcome: Literal["sent", "done", "waiting", "waited", "yes", "no", "skipped", "failed"]
    """What happened: `sent`, `done`, `waiting`, `waited`, `yes`, `no`, `skipped` or
    `failed`.
    """
    detail: str
    """More about it, such as why it failed. Often empty."""
    emailId: str | None
    """The id of the email it sent, or `null`."""
    at: str
    """When it happened."""


class AutomationsTestOutput(TypedDict):
    """What automations.test answers with."""

    object: Literal["automation_run"]
    id: str
    """The id of the run."""
    automationId: str
    """The id of the automation."""
    version: int
    """The version of the automation the run follows. A test run follows the copy you
    edit, and this is the version published when it ran, 0 when there was none.
    """
    email: str
    """The address of the person."""
    contactId: str | None
    """The id of their contact, or `null` for a bare address."""
    status: Literal["running", "waiting", "completed", "exited", "failed", "canceled"]
    """Where the run stands: `running`, `waiting`, `completed`, `exited`, `failed` or
    `canceled`.
    """
    stepId: str | None
    """The id of the step it is at, or `null` once it has ended."""
    source: str
    """What started it: the name of the event, or `schedule`, `date`, `manual`, `test`,
    or `backfill` for a person who already fit the trigger when
    `automations.backfill` took them in.
    """
    test: bool
    """`true` for a test run."""
    reason: Literal["exit_step", "goal", "unsubscribed", "contact_deleted", "automation_deleted", "automation_stopped", "missing_variable", "send_refused", "step_failed", "canceled"] | None
    """Why it ended before the end of its path, or `null`."""
    detail: str
    """More about how it ended. Empty while it is going on."""
    wakeAt: str | None
    """When a waiting run goes on, or `null`."""
    startedAt: str
    """When the run started."""
    finishedAt: str | None
    """When it ended, or `null`."""
    data: dict[str, Any]
    """The data of what started it, with the answers its `ask_ai` steps saved."""
    steps: list[AutomationsTestOutputSteps]
    """What each step did, oldest first."""


class AutomationsEnrollInput(TypedDict, total=False):
    """What automations.enroll takes after the id."""

    email: str
    """The address of the person. Give this or `contactId`."""
    contactId: str
    """The id of a contact. Give this or `email`."""
    data: dict[str, Any]
    """Data for the run, as an event would carry. Its values fill `{{name}}` slots."""


AutomationsEnrollOutput = AutomationsTestOutput
"""What automations.enroll answers with."""


AutomationsDuplicateInput = BroadcastsDuplicateInput
"""What automations.duplicate takes after the id."""


AutomationsDuplicateOutput = AutomationsCreateOutput
"""What automations.duplicate answers with."""


AutomationsGetOutput = AutomationsCreateOutput
"""What automations.get answers with."""


class AutomationsListInput(TypedDict, total=False):
    """What automations.list takes."""

    q: str
    """Text to search for. Only items that contain it are returned."""
    limit: int
    """How many items to return, from 1 to 100. Without it you get 25."""
    offset: int
    """How many items to skip. Use it with `limit` to read the next page."""
    after: str
    """The id of the last item you have. The answer starts with the item that follows
    it, which reads a long list without skipping or repeating when it changes
    meanwhile.
    """
    before: str
    """The id of the first item you have. The answer ends with the item just before it.
    Give this or `after`, not both.
    """
    status: Literal["draft", "active", "paused"]
    """Only automations in this state: `draft`, `active` or `paused`."""


class AutomationsListOutputData(TypedDict):
    object: Literal["automation"]
    id: str
    """The id of the automation."""
    name: str
    """The name of the automation."""
    description: str
    """A sentence about what it is for. Empty when none was given."""
    status: Literal["draft", "active", "paused"]
    """`draft` until it is published, `active` while people can enter, `paused` when it
    is held.
    """
    pausedReason: Literal["manual", "sender", "template", "audience", "webhook", "limit", "model"] | None
    """Why it is paused: `manual` when a person paused it, what stopped working
    (`sender`, `template`, `audience`, `webhook`, or `model` when no model is
    connected for an AI step), or `limit` when the plan has no emails left this
    month, which ends by itself once the month has turned, the plan is larger or an
    open invoice for extra emails is paid. `null` while it is not paused.
    """
    pausedDetail: str
    """More about why it is paused. Empty when a person paused it."""
    trigger: AutomationsCreateOutputTrigger
    """What starts a run, in the copy you edit."""
    settings: AutomationsCreateOutputSettings
    """The rules of the automation, in the copy you edit."""
    stepCount: int
    """How many steps the copy you edit has."""
    version: int
    """The number of the published version. 0 when it was never published."""
    publishedAt: str | None
    """When it was last published, or `null`."""
    changed: bool
    """`true` when the copy you edit differs from the published one."""
    stats: AutomationsCreateOutputStats
    """What its runs have done so far."""
    createdAt: str
    """When the automation was made."""
    updatedAt: str
    """When it was last changed."""


class AutomationsListOutput(TypedDict):
    """What automations.list answers with."""

    object: Literal["list"]
    data: list[AutomationsListOutputData]
    """The items on this page."""
    total: int
    """How many items match in all, on every page together."""
    hasMore: bool
    """Whether more items follow this page."""


AutomationsRemoveOutput = BroadcastsRemoveOutput
"""What automations.remove answers with."""


class AutomationsVersionsInput(TypedDict, total=False):
    """What automations.versions takes after the id."""

    limit: int
    """How many versions to return, from 1 to 100, as every list takes. A page holds 20
    at most, since a flow can be a megabyte, and `hasMore` says when there are more.
    Without it you get 10.
    """
    offset: int
    """How many versions to skip. Use it with `limit` to read the next page."""


class AutomationsVersionsOutputDataTrigger(TypedDict, total=False):
    kind: Required[Literal["event", "schedule", "date", "manual"]]
    """What starts a run: `event` (an event you send, or a built-in one), `schedule` (a
    time that repeats, for everyone in an audience), `date` (a date on each contact)
    or `manual` (only when you enrol someone).
    """
    event: str
    """For `event`: the name of the event, such as `order.paid`. The built-in names are
    `contact.created`, `contact.updated`, `contact.subscribed`,
    `contact.unsubscribed`, `contact.joined`, `contact.left`, `email.delivered`,
    `email.opened`, `email.clicked`, `email.bounced`, `email.complained` and
    `email.received`.
    """
    audienceId: str
    """The audience the automation is for. Needed for `schedule` and `date`. For `event`
    it limits the automation to contacts of that audience.
    """
    match: Literal["all", "any"]
    """`all` when every condition has to hold, `any` when one is enough. Without it,
    all.
    """
    conditions: list[AutomationsCreateInputTriggerConditions]
    """For `event`: tests the event and the person have to pass to start a run. Only
    `data`, `contact`, `audience`, `subscribed` and `group` tests can be used here.
    """
    every: Literal["day", "week", "month"]
    """For `schedule`: how often it repeats: `day`, `week` or `month`."""
    time: str
    """For `schedule` and `date`: the time of day it starts, as `HH:MM` in the time zone
    of the automation.
    """
    days: list[Literal["sun", "mon", "tue", "wed", "thu", "fri", "sat"]]
    """For a weekly `schedule`: the days it runs on, such as `["mon", "thu"]`."""
    dayOfMonth: int
    """For a monthly `schedule`: the day of the month, from 1 to 28."""
    property: str
    """For `date`: the contact property that holds the date, such as `trial_ends_at`."""
    offsetDays: int
    """For `date`: how many days after the date to start. A negative number starts
    before it.
    """
    yearly: bool
    """For `date`: `true` to start every year on that day, as for a birthday."""


class AutomationsVersionsOutputDataSettings(TypedDict):
    timezone: str
    """The time zone its times are read in, such as `Europe/London`."""
    reentry: Literal["once", "after_exit", "always"]
    """Whether a person can go through it again: `once` (never), `after_exit` (when they
    are not in it any more) or `always` (every time, even while they are in it).
    """
    reentryAfterDays: int
    """With `after_exit`: how many days have to pass after a run ends. 0 for none."""
    window: AutomationsCreateInputSettingsWindow | None
    """The sending hours. An email that is due outside them waits until they open.
    `null` sends at any time.
    """
    exitOn: list[str]
    """Events that take a person out of the automation when they arrive."""
    respectUnsubscribes: bool
    """`true` for marketing: triggers do not enter an unsubscribed contact
    (`automations.enroll` does), a run ends at its next email to the contact once the
    contact has unsubscribed, and emails to contacts carry the unsubscribe link.
    `false` for mail that always has to arrive, such as receipts.
    """
    frequencyCap: AutomationsCreateInputSettingsFrequencyCap | None
    """How many emails one person may get in a stretch of time before an email step of
    this automation holds back. `null` for no cap.
    """
    timezoneProperty: str | None
    """The contact property that holds each person's own time zone, such as `timezone`
    with `Europe/Paris` in it. When it is set, the sending hours, the times and dates
    of `wait_until` and the time of a schedule or date trigger are read in that zone,
    or in `timezone` for a person whose zone is missing or unknown. `null` reads
    every time in `timezone`.
    """


class AutomationsVersionsOutputData(TypedDict):
    object: Literal["automation_version"]
    automationId: str
    """The id of the automation it is a version of."""
    version: int
    """The number of the version. The first publish is 1."""
    stepCount: int
    """How many steps it has."""
    trigger: AutomationsVersionsOutputDataTrigger | None
    """What starts a run in this version. `null` for a version published before versions
    kept their trigger and rules.
    """
    settings: AutomationsVersionsOutputDataSettings | None
    """The rules of this version. `null` for a version published before versions kept
    their trigger and rules.
    """
    live: bool
    """`true` for the version that runs now."""
    publishedAt: str | None
    """When it was published, or `null` when that was not kept."""


class AutomationsVersionsOutput(TypedDict):
    """What automations.versions answers with."""

    object: Literal["list"]
    data: list[AutomationsVersionsOutputData]
    """The items on this page."""
    total: int
    """How many items match in all, on every page together."""
    hasMore: bool
    """Whether more items follow this page."""


AutomationsVersionInput = TemplatesVersionInput
"""What automations.version takes after the id."""


class AutomationsVersionOutput(TypedDict):
    """What automations.version answers with."""

    object: Literal["automation_version"]
    automationId: str
    """The id of the automation it is a version of."""
    version: int
    """The number of the version. The first publish is 1."""
    stepCount: int
    """How many steps it has."""
    trigger: AutomationsVersionsOutputDataTrigger | None
    """What starts a run in this version. `null` for a version published before versions
    kept their trigger and rules.
    """
    settings: AutomationsVersionsOutputDataSettings | None
    """The rules of this version. `null` for a version published before versions kept
    their trigger and rules.
    """
    live: bool
    """`true` for the version that runs now."""
    publishedAt: str | None
    """When it was published, or `null` when that was not kept."""
    steps: list[AutomationsCreateOutputSteps]
    """The steps of this version. The first one is where a run starts."""


AutomationsRestoreInput = TemplatesVersionInput
"""What automations.restore takes after the id."""


AutomationsRestoreOutput = AutomationsCreateOutput
"""What automations.restore answers with."""


AutomationsBackfillOutput = AutomationsCreateOutput
"""What automations.backfill answers with."""


class RunsListInput(TypedDict, total=False):
    """What runs.list takes."""

    q: str
    """Text to search for. Only items that contain it are returned."""
    limit: int
    """How many items to return, from 1 to 100. Without it you get 25."""
    offset: int
    """How many items to skip. Use it with `limit` to read the next page."""
    after: str
    """The id of the last item you have. The answer starts with the item that follows
    it, which reads a long list without skipping or repeating when it changes
    meanwhile.
    """
    before: str
    """The id of the first item you have. The answer ends with the item just before it.
    Give this or `after`, not both.
    """
    automationId: Required[str]
    """The id of the automation."""
    status: Literal["running", "waiting", "completed", "exited", "failed", "canceled"]
    """Only runs in this state: `running`, `waiting`, `completed`, `exited`, `failed` or
    `canceled`.
    """


class RunsListOutputData(TypedDict):
    object: Literal["automation_run"]
    id: str
    """The id of the run."""
    automationId: str
    """The id of the automation."""
    version: int
    """The version of the automation the run follows. A test run follows the copy you
    edit, and this is the version published when it ran, 0 when there was none.
    """
    email: str
    """The address of the person."""
    contactId: str | None
    """The id of their contact, or `null` for a bare address."""
    status: Literal["running", "waiting", "completed", "exited", "failed", "canceled"]
    """Where the run stands: `running`, `waiting`, `completed`, `exited`, `failed` or
    `canceled`.
    """
    stepId: str | None
    """The id of the step it is at, or `null` once it has ended."""
    source: str
    """What started it: the name of the event, or `schedule`, `date`, `manual`, `test`,
    or `backfill` for a person who already fit the trigger when
    `automations.backfill` took them in.
    """
    test: bool
    """`true` for a test run."""
    reason: Literal["exit_step", "goal", "unsubscribed", "contact_deleted", "automation_deleted", "automation_stopped", "missing_variable", "send_refused", "step_failed", "canceled"] | None
    """Why it ended before the end of its path, or `null`."""
    detail: str
    """More about how it ended. Empty while it is going on."""
    wakeAt: str | None
    """When a waiting run goes on, or `null`."""
    startedAt: str
    """When the run started."""
    finishedAt: str | None
    """When it ended, or `null`."""


class RunsListOutput(TypedDict):
    """What runs.list answers with."""

    object: Literal["list"]
    data: list[RunsListOutputData]
    """The items on this page."""
    total: int
    """How many items match in all, on every page together."""
    hasMore: bool
    """Whether more items follow this page."""


class RunsGetInput(TypedDict):
    """What runs.get takes after the id."""

    automationId: str
    """The id of the automation."""


RunsGetOutput = AutomationsTestOutput
"""What runs.get answers with."""


RunsCancelInput = RunsGetInput
"""What runs.cancel takes after the id."""


RunsCancelOutput = AutomationsTestOutput
"""What runs.cancel answers with."""


RunsRetryInput = RunsGetInput
"""What runs.retry takes after the id."""


RunsRetryOutput = AutomationsTestOutput
"""What runs.retry answers with."""


class EventsSendInput(TypedDict, total=False):
    """What events.send takes."""

    name: Required[str]
    """The name of the event, such as `order.paid`. A new name is defined as it is sent.
    Names that start with `contact.`, `email.` or `automation.` belong to the
    built-in events and are refused.
    """
    email: str
    """The address of the person it is about. Give this or `contactId`."""
    contactId: str
    """The id of the contact it is about. Give this or `email`."""
    data: dict[str, Any]
    """Values that come with the event, up to 10 KB. They fill `{{name}}` slots in
    emails and can be tested by conditions.
    """
    idempotencyKey: str
    """A key of your own that makes a repeat of this request answer with the first
    result and start nothing. The `Idempotency-Key` header does the same.
    """


class EventsSendOutput(TypedDict):
    """What events.send answers with."""

    object: Literal["event_receipt"]
    id: str
    """The id of this one event that was sent."""
    name: str
    """The name of the event."""
    email: str
    """The address of the person it was about."""
    contactId: str | None
    """The id of their contact, or `null`."""
    data: dict[str, Any]
    """The data that came with it."""
    started: int
    """How many runs it started."""
    resumed: int
    """How many waiting runs it let go on."""
    exited: int
    """How many runs it ended."""
    createdAt: str
    """When it was received."""


class EventsCreateInput(TypedDict):
    """What events.create takes."""

    name: str
    """A name for the event, such as `order.paid`: up to 64 letters, digits, dots,
    dashes, colons and underscores, starting with a letter or a digit. Names that
    start with `contact.`, `email.` or `automation.` belong to the built-in events
    and are refused.
    """
    schema: NotRequired[dict[str, Literal["string", "number", "boolean", "date"]]]
    """The type each value of its data has to have when it is given, by name: `string`,
    `number`, `boolean` or `date`. A value that reads as its type, such as `"49"` for
    a number, is turned into it. Without it the event takes any data.
    """


class EventsCreateOutput(TypedDict):
    """What events.create answers with."""

    object: Literal["event"]
    id: str
    """The id of the event."""
    name: str
    """The name of the event, such as `order.paid`."""
    schema: dict[str, Literal["string", "number", "boolean", "date"]] | None
    """The type each value of its data has to have when it is given: `string`, `number`,
    `boolean` or `date`. `null` takes any data.
    """
    received: int
    """How many times it has been sent."""
    lastReceivedAt: str | None
    """When it was last sent, or `null`."""
    createdAt: str
    """When the event was first defined or sent."""


class EventsListInput(TypedDict, total=False):
    """What events.list takes."""

    q: str
    """Text to search for. Only items that contain it are returned."""
    limit: int
    """How many items to return, from 1 to 100. Without it you get 25."""
    offset: int
    """How many items to skip. Use it with `limit` to read the next page."""
    after: str
    """The id of the last item you have. The answer starts with the item that follows
    it, which reads a long list without skipping or repeating when it changes
    meanwhile.
    """
    before: str
    """The id of the first item you have. The answer ends with the item just before it.
    Give this or `after`, not both.
    """


class EventsListOutput(TypedDict):
    """What events.list answers with."""

    object: Literal["list"]
    data: list[EventsCreateOutput]
    """The items on this page."""
    total: int
    """How many items match in all, on every page together."""
    hasMore: bool
    """Whether more items follow this page."""


class EventsGetOutput(TypedDict):
    """What events.get answers with."""

    object: Literal["event"]
    id: str
    """The id of the event."""
    name: str
    """The name of the event, such as `order.paid`."""
    schema: dict[str, Literal["string", "number", "boolean", "date"]] | None
    """The type each value of its data has to have when it is given: `string`, `number`,
    `boolean` or `date`. `null` takes any data.
    """
    received: int
    """How many times it has been sent."""
    lastReceivedAt: str | None
    """When it was last sent, or `null`."""
    createdAt: str
    """When the event was first defined or sent."""
    recent: list[EventsSendOutput]
    """The latest times it was sent, newest first, with what each one set off."""


class EventsUpdateInput(TypedDict):
    """What events.update takes after the id."""

    schema: dict[str, Literal["string", "number", "boolean", "date"]] | None
    """The type each value of its data has to have when it is given, by name, or `null`
    to take any data.
    """


EventsUpdateOutput = EventsCreateOutput
"""What events.update answers with."""


EventsRemoveOutput = BroadcastsRemoveOutput
"""What events.remove answers with."""


MetricsGetInput = TypedDict(
    "MetricsGetInput",
    {
        "range": Literal["today", "week", "month", "year", "all", "custom"],
        "from": str,
        "to": str,
        "domain": str,
    },
    total=False,
)
"""What metrics.get takes.

`range`: The period to count: `today`, `week`, `month`, `year`, `all` or `custom`,
which holds 3,660 days at most. Without it you get the last month.

`from`: The first day of a `custom` period, as a date such as `2026-11-01`.

`to`: The last day of a `custom` period, as a date such as `2026-11-30`.

`domain`: Only mail sent from this domain.
"""


class MetricsGetOutputTotals(TypedDict):
    """The counts for the whole period."""

    sent: int
    """How many recipients were sent to, counting every address in `to`, `cc` and `bcc`.
    """
    delivered: int
    """How many were delivered."""
    opened: int
    """How many were opened. Always zero where `server.inspect` says that `tracking` is
    off.
    """
    clicked: int
    """How many had a link clicked. Always zero where opens are not counted."""
    bounced: int
    """How many bounced."""
    complained: int
    """How many were marked as spam by the recipient."""


class MetricsGetOutputRates(TypedDict):
    """The same counts as fractions, from 0 to 1."""

    delivered: float
    """Delivered, as a fraction of what was sent."""
    opened: float
    """Opened, as a fraction of what was delivered."""
    clicked: float
    """Clicked, as a fraction of what was delivered."""
    bounced: float
    """Bounced, as a fraction of what was sent."""
    complained: float
    """Complaints, as a fraction of what was sent."""


class MetricsGetOutputDays(TypedDict):
    sent: int
    """How many recipients were sent to, counting every address in `to`, `cc` and `bcc`.
    """
    delivered: int
    """How many were delivered."""
    opened: int
    """How many were opened. Always zero where `server.inspect` says that `tracking` is
    off.
    """
    clicked: int
    """How many had a link clicked. Always zero where opens are not counted."""
    bounced: int
    """How many bounced."""
    complained: int
    """How many were marked as spam by the recipient."""
    day: str
    """The day, as `YYYY-MM-DD` in UTC."""


class MetricsGetOutputDomains(TypedDict):
    sent: int
    """How many recipients were sent to, counting every address in `to`, `cc` and `bcc`.
    """
    delivered: int
    """How many were delivered."""
    opened: int
    """How many were opened. Always zero where `server.inspect` says that `tracking` is
    off.
    """
    clicked: int
    """How many had a link clicked. Always zero where opens are not counted."""
    bounced: int
    """How many bounced."""
    complained: int
    """How many were marked as spam by the recipient."""
    domain: str
    """The sending domain."""


MetricsGetOutput = TypedDict(
    "MetricsGetOutput",
    {
        "object": Literal["metrics"],
        "from": str | None,
        "to": str,
        "totals": MetricsGetOutputTotals,
        "rates": MetricsGetOutputRates,
        "days": list[MetricsGetOutputDays],
        "domains": list[MetricsGetOutputDomains],
    },
)
"""What metrics.get answers with.

`from`: The start of the period, or `null` when it has no start.

`to`: The end of the period.

`totals`: The counts for the whole period.

`rates`: The same counts as fractions, from 0 to 1.

`days`: One entry for each day of the period, oldest first, with zeros for a day on
which nothing was counted. A period longer than 366 days, `all` included, starts at
the first day something was counted.

`domains`: One entry for each sending domain, every one of them even when `domain` is
given.
"""


MetricsInspectInput = TypedDict(
    "MetricsInspectInput",
    {
        "range": Literal["today", "week", "month", "year", "all", "custom"],
        "from": str,
        "to": str,
        "timezone": str,
        "grain": Literal["minute", "hour", "day"],
        "sender": str,
        "recipient": str,
        "tag": str,
    },
    total=False,
)
"""What metrics.inspect takes.

`range`: The period to look at: `today`, `week`, `month`, `year`, `all` or `custom`,
in whole days, in UTC or in `timezone`. Without it you get the last month. `all` is
the last year, the longest period the platform answers.

`from`: The first day of a `custom` period, as a date such as `2026-11-01`.

`to`: The last day of a `custom` period, as a date such as `2026-11-30`.

`timezone`: The time zone the days are cut in, such as `Europe/Berlin`: each day then
runs from midnight to midnight there, summer time included. Without it the days are
in UTC.

`grain`: How long each point of the series is: `minute`, `hour` or `day`. Without it
you get `day`. `minute` takes a period of one day, and `hour` one of 60 days at most.

`sender`: Only the emails sent from this address.

`recipient`: Only the emails sent to this address, and of their recipients only this
one.

`tag`: Only the emails that carry this tag: its name, such as `campaign`, or its name
and value, such as `campaign:welcome`. Several tags separated by commas, up to 10,
keep the emails that carry every one.
"""


class MetricsInspectOutputTotals(TypedDict):
    """What was counted over the whole period. Each recipient is counted once, by where
    it stands now.
    """

    sent: int
    """How many emails the sending platform accepted in the period. Test emails never
    reach it, so none of them is here.
    """
    recipients: int
    """How many recipients those emails had, counting every address in `to`, `cc` and
    `bcc`. One the platform held back because it was on the suppression list is
    counted here and in nothing below.
    """
    delivered: int
    """How many recipients the receiving mail server took."""
    bounced: int
    """How many recipients the receiving mail server refused for good."""
    complained: int
    """How many recipients marked the email as spam."""
    failed: int
    """How many recipients the platform could not send to at all."""
    uncertain: int
    """How many recipients the platform cannot say were reached, because the sending
    stopped part of the way.
    """
    pending: int
    """How many recipients have no answer yet, the ones of scheduled emails included."""


class MetricsInspectOutputSeries(TypedDict):
    start: str
    """When this minute, hour or day starts."""
    sent: int
    """How many emails the platform accepted in it."""
    delivered: int
    """How many recipients of those emails were delivered to."""
    bounced: int
    """How many recipients of those emails bounced."""
    complained: int
    """How many recipients of those emails marked them as spam."""
    failed: int
    """How many recipients of those emails could not be sent to at all."""


class MetricsInspectOutputKinds(TypedDict):
    kind: Literal["transactional", "marketing"]
    """The kind of email: `marketing` for broadcasts and the automation emails that
    count as marketing, `transactional` for the rest.
    """
    sent: int
    """How many emails of this kind the platform accepted."""


class MetricsInspectOutputSenders(TypedDict):
    address: str
    """The address the emails were sent from."""
    sent: int
    """How many emails were sent from it."""


class MetricsInspectOutputSuppressed(TypedDict):
    reason: Literal["bounce", "complaint", "manual"]
    """Why the addresses are on the list: `bounce`, `complaint` or `manual`."""
    addresses: int
    """How many addresses are on the list for this reason."""


MetricsInspectOutput = TypedDict(
    "MetricsInspectOutput",
    {
        "object": Literal["statistics"],
        "connected": bool,
        "from": str,
        "to": str,
        "grain": Literal["minute", "hour", "day"],
        "timezone": str | None,
        "totals": MetricsInspectOutputTotals,
        "series": list[MetricsInspectOutputSeries],
        "kinds": list[MetricsInspectOutputKinds],
        "senders": list[MetricsInspectOutputSenders],
        "suppressed": list[MetricsInspectOutputSuppressed],
    },
)
"""What metrics.inspect answers with.

`connected`: Whether there are statistics for this workspace. It is `false` while
sending is not connected, and then every figure is zero and every list is empty.

`from`: The start of the period: midnight of its first day, in UTC or in `timezone`.

`to`: The end of the period: midnight after its last day, in UTC or in `timezone`.

`grain`: How long each point of `series` is: `minute`, `hour` or `day`.

`timezone`: The time zone the days of `series` are cut in, or `null` for UTC. A
platform that cannot cut days in a time zone answers in UTC, and this says so.

`totals`: What was counted over the whole period. Each recipient is counted once, by
where it stands now.

`series`: One point for each minute, hour or day of the period, oldest first, the
empty ones included. A point counts the emails accepted in it and what has become of
their recipients since.

`kinds`: The emails of each kind, the most first.

`senders`: The addresses that sent the most emails, the most first.

`suppressed`: The addresses on the suppression list now, by reason, whatever the
period. Empty while `sender`, `recipient` or `tag` is given, because the list is not
kept by those. A server that counts for itself reads 20,000 addresses at most, and
leaves this empty when the list takes too long to read.
"""


class DomainsCreateInput(TypedDict, total=False):
    """What domains.create takes."""

    name: Required[str]
    """The domain to send from, such as `mail.example.com`. A subdomain keeps your main
    domain apart from your sending.
    """
    region: Literal["us-east-1", "eu-west-1", "ap-northeast-1"]
    """The region kept on the domain: `us-east-1`, `eu-west-1` or `ap-northeast-1`. It
    does not change how mail is sent. Without it, `us-east-1`.
    """
    openTracking: bool
    """Whether to count opens for mail from this domain. Without it, yes."""
    clickTracking: bool
    """Whether to count clicks for mail from this domain. Without it, no."""


class DomainsCreateOutputRecords(TypedDict):
    id: str
    """The id of the record."""
    type: Literal["MX", "TXT", "CNAME"]
    """The type of DNS record: `MX`, `TXT` or `CNAME`."""
    host: str
    """The name to publish the record under."""
    value: str
    """What the record has to hold."""
    priority: int | None
    """The priority of an `MX` record, and `null` for the other types."""
    ttl: str
    """How long resolvers may keep the record, as your DNS provider writes it."""
    status: Literal["pending", "verified", "failed"]
    """Whether the record was found: `pending`, `verified` or `failed`."""


class DomainsCreateOutputEvents(TypedDict):
    id: str
    """The id of the event."""
    title: str
    """What happened, in a few words."""
    at: str
    """When it happened."""
    status: Literal["pending", "verified", "failed"]
    """Where verification stood after it."""
    detail: str
    """More about what happened."""


class DomainsCreateOutput(TypedDict):
    """What domains.create answers with."""

    object: Literal["domain"]
    id: str
    """The id of the domain."""
    name: str
    """The domain name, such as `mail.example.com`."""
    status: Literal["pending", "verified", "failed"]
    """Where verification stands: `pending` until the records for sending are found,
    `verified` once the domain can send, `failed` when the platform refused it.
    """
    region: Literal["us-east-1", "eu-west-1", "ap-northeast-1"]
    """The region kept on the domain. It does not change how mail is sent."""
    openTracking: bool
    """Whether opens are counted for mail from this domain."""
    clickTracking: bool
    """Whether clicks are counted for mail from this domain."""
    records: list[DomainsCreateOutputRecords]
    """The DNS records to publish, each with whether it was found."""
    events: list[DomainsCreateOutputEvents]
    """What has happened to the domain since it was added."""
    createdAt: str
    """When the domain was added."""


DomainsVerifyOutput = DomainsCreateOutput
"""What domains.verify answers with."""


class DomainsConnectionsOutputData(TypedDict):
    object: Literal["dns_connection"]
    id: str
    """The id of the connection."""
    provider: str
    """The DNS provider it reaches, such as `cloudflare`."""
    account: str
    """Who allowed it at the DNS provider: the address they signed in with there."""
    accounts: list[str]
    """The accounts at the DNS provider whose zones it can write, by name."""
    status: Literal["active", "needs_reauth", "revoked", "error"]
    """`active` while it works, `needs_reauth` when the provider wants it allowed again,
    `revoked` once it was taken back, `error` when the provider refused it.
    """
    domains: list[str]
    """The domains whose records it writes."""
    records: int
    """How many records it has written and still keeps."""
    error: str | None
    """What the provider last refused, or `null`."""
    createdAt: str
    """When it was made."""


class DomainsConnectionsOutput(TypedDict):
    """What domains.connections answers with."""

    object: Literal["list"]
    data: list[DomainsConnectionsOutputData]
    """The connections of the workspace, newest first."""
    connected: bool
    """Whether DNS connections are available here. Without them the list is empty and
    records are published by hand.
    """
    connectable: bool
    """Whether `domains.connect` can start a connection from here. `false` where the
    sending platform cannot finish a connection started here, which is when
    `domains.connect` answers `dns_connect_unavailable`.
    """


class DomainsConnectOutput(TypedDict):
    """What domains.connect answers with."""

    object: Literal["dns_connection_start"]
    url: str
    """The page where a person signs in to the DNS provider and allows the sending
    platform to write records. Open it in a browser, as a member of the workspace who
    is signed in to the dashboard: the provider sends them back to the dashboard,
    which finishes the connection for that workspace. It works once and runs out
    after 30 minutes.
    """


class DomainsDisconnectOutputLeft(TypedDict):
    name: str
    """The name the record is at."""
    type: str
    """The type of the record, such as `TXT` or `MX`."""
    value: str
    """What the record holds."""
    detail: str
    """Why it was left there, and what to do about it."""


class DomainsDisconnectOutput(TypedDict):
    """What domains.disconnect answers with."""

    object: Literal["dns_connection"]
    id: str
    """The id of the connection that was removed."""
    deleted: Literal[True]
    """Always `true`: it is gone for good."""
    removed: int
    """How many records it had written that were taken out of the zones."""
    restored: int
    """How many records it had replaced that were put back as they were."""
    left: list[DomainsDisconnectOutputLeft]
    """Records that could not be taken out, each with why. Remove them at the provider.
    """


DomainsGetOutput = DomainsCreateOutput
"""What domains.get answers with."""


class DomainsListInput(TypedDict, total=False):
    """What domains.list takes."""

    q: str
    """Text to search for. Only items that contain it are returned."""
    limit: int
    """How many items to return, from 1 to 100. Without it you get 25."""
    offset: int
    """How many items to skip. Use it with `limit` to read the next page."""
    after: str
    """The id of the last item you have. The answer starts with the item that follows
    it, which reads a long list without skipping or repeating when it changes
    meanwhile.
    """
    before: str
    """The id of the first item you have. The answer ends with the item just before it.
    Give this or `after`, not both.
    """
    status: Literal["pending", "verified", "failed"]
    """Only domains in this state: `pending`, `verified` or `failed`."""
    region: Literal["us-east-1", "eu-west-1", "ap-northeast-1"]
    """Only domains in this region."""


class DomainsListOutput(TypedDict):
    """What domains.list answers with."""

    object: Literal["list"]
    data: list[DomainsCreateOutput]
    """The items on this page."""
    total: int
    """How many items match in all, on every page together."""
    hasMore: bool
    """Whether more items follow this page."""


class DomainsUpdateInput(TypedDict, total=False):
    """What domains.update takes after the id."""

    openTracking: bool
    """Whether to count opens for mail from this domain."""
    clickTracking: bool
    """Whether to count clicks for mail from this domain."""


DomainsUpdateOutput = DomainsCreateOutput
"""What domains.update answers with."""


DomainsRemoveOutput = BroadcastsRemoveOutput
"""What domains.remove answers with."""


class DomainsDnsOutputCandidates(TypedDict):
    connectionId: str
    """The id of the connection."""
    account: str | None
    """The account at the DNS provider that holds the zone."""
    zoneName: str
    """The zone it would write, such as `example.com`."""


class DomainsDnsOutput(TypedDict):
    """What domains.dns answers with."""

    object: Literal["domain_dns"]
    domainId: str
    """The id of the domain."""
    connected: bool
    """Whether `domains.publish` has something to do here: it writes the records through
    a DNS connection, and on a server of your own that sends through Cloudflare Email
    or OpenEmail it turns receiving on. Without it nothing below is known.
    """
    zone: Literal["resolved", "ambiguous", "none", "unusable"] | None
    """`resolved` when one connection can write the zone of the domain, `ambiguous` when
    several can and one has to be chosen, `none` when none can, `unusable` when the
    one that could must be allowed again. `null` while it is not known, and with
    OpenEmail, which writes no records.
    """
    zoneName: str | None
    """The zone that holds the domain, or `null`."""
    connectionId: str | None
    """The connection that writes it, or `null` while none is chosen or where none is
    needed.
    """
    account: str | None
    """The account at the DNS provider that holds the zone."""
    candidates: list[DomainsDnsOutputCandidates]
    """The connections that could write the zone. Pass one as `connectionId` to
    `domains.publish` when there are several.
    """
    state: Literal["unmanaged", "ready", "awaiting_sync", "awaiting_signing", "conflict", "blocked"] | None
    """What the last publish left: `ready` when every record is in place,
    `awaiting_sync` when it should run again, `awaiting_signing` while the signing
    keys are made, `conflict` when a record stood in the way, `blocked` when the zone
    cannot be written, `unmanaged` before the first one. With OpenEmail it is `ready`
    once receiving is turned on and `unmanaged` until then. `null` while it is not
    known.
    """
    publishedAt: str | None
    """When the records were last published, or `null`."""
    error: str | None
    """What went wrong the last time, or `null`."""
    setupUrl: str | None
    """The page at the DNS provider where you approve the records for sending, with
    Amazon SES, or `null`.
    """


class DomainsPublishInput(TypedDict, total=False):
    """What domains.publish takes after the id."""

    replace: bool
    """Whether to replace the records that stand where these go. Without it nothing is
    replaced: the answer lists them as `conflicts` and nothing is written, so you can
    choose.
    """
    connectionId: str
    """The connection to publish through, when more than one can write the zone.
    `domains.dns` lists them as `candidates`.
    """


class DomainsPublishOutputWritten(TypedDict):
    name: str
    """The name the record was written at."""
    type: str
    """The type of the record, such as `TXT` or `MX`."""
    purpose: str
    """What it is for, such as `dkim`, `spf`, `mx`, `mail_from` or `dmarc`."""
    merged: bool
    """Whether it was added to a record that was there, as an SPF include is, rather
    than written on its own.
    """


class DomainsPublishOutputConflicts(TypedDict):
    name: str
    """The name where something is in the way."""
    type: str | None
    """The type of our record there, or `null` when it is not known."""
    purpose: str | None
    """What our record there is for, or `null`."""
    kind: str
    """What is in the way: `different_value` for a record the platform would replace, or
    what kept it from writing one: `name_taken`, `foreign_mx`,
    `email_routing_locked`, `spf_duplicate`, `spf_redirect`, `spf_lookup_limit`,
    `zone_not_active`, `delegated` or `cname_flattening`.
    """
    value: str | None
    """The value our record has to hold, or `null`."""
    found: list[str]
    """What is published there now."""
    detail: str
    """What it means and what to do about it."""
    replaceable: bool
    """Whether publishing again with `replace: true` replaces it. `false` means it has
    to be changed at the DNS provider.
    """


class DomainsPublishOutputFailures(TypedDict):
    name: str
    """The name of the record."""
    purpose: str
    """What it is for."""
    error: str
    """What the DNS provider answered."""


class DomainsPublishOutputDomain(TypedDict):
    """The domain, checked again only when the records were written."""

    object: Literal["domain"]
    id: str
    """The id of the domain."""
    name: str
    """The domain name, such as `mail.example.com`."""
    status: Literal["pending", "verified", "failed"]
    """Where verification stands: `pending` until the records for sending are found,
    `verified` once the domain can send, `failed` when the platform refused it.
    """
    region: Literal["us-east-1", "eu-west-1", "ap-northeast-1"]
    """The region kept on the domain. It does not change how mail is sent."""
    openTracking: bool
    """Whether opens are counted for mail from this domain."""
    clickTracking: bool
    """Whether clicks are counted for mail from this domain."""
    records: list[DomainsCreateOutputRecords]
    """The DNS records to publish, each with whether it was found."""
    events: list[DomainsCreateOutputEvents]
    """What has happened to the domain since it was added."""
    createdAt: str
    """When the domain was added."""


class DomainsPublishOutput(TypedDict):
    """What domains.publish answers with."""

    object: Literal["domain_publish"]
    domainId: str
    """The id of the domain."""
    outcome: Literal["published", "needs_choice"]
    """`published` when the records were written, `needs_choice` when records stand in
    the way and nothing was written: call again with `replace: true` to replace them.
    """
    zoneName: str | None
    """The zone the records went into, or `null`."""
    connectionId: str | None
    """The connection they went through, or `null` where none is needed."""
    written: list[DomainsPublishOutputWritten]
    """The records that were written."""
    kept: int
    """How many records were already right and were left as they were."""
    conflicts: list[DomainsPublishOutputConflicts]
    """What stood in the way. With `needs_choice` these are what `replace: true`
    replaces.
    """
    failures: list[DomainsPublishOutputFailures]
    """Records the DNS provider refused. Publish again, or add them yourself."""
    left: list[DomainsDisconnectOutputLeft]
    """Records from an earlier publish that were left in the zone, each with why."""
    domain: DomainsPublishOutputDomain
    """The domain, checked again only when the records were written."""


class ApiKeysCreateInput(TypedDict, total=False):
    """What api_keys.create takes."""

    name: Required[str]
    """A name to recognise the key by, such as the app that uses it."""
    access: Literal["full", "sending"]
    """What the key may do: `full` for everything, `sending` for sending email and
    nothing else. Without it the key gets `sending`.
    """
    domainId: str
    """The id of the one domain the key may send from. Only for a key with `sending`
    access.
    """
    mode: Literal["live", "test"]
    """`live` for a key that sends real email. `test` for a key of the sandbox: every
    email it sends is simulated, reaches nobody and needs no verified domain. A test
    key always has `sending` access, and it may also read test emails with
    `emails.get` and `emails.list`. Without it the key is `live`.
    """


class ApiKeysCreateOutput(TypedDict):
    """What api_keys.create answers with."""

    object: Literal["api_key"]
    id: str
    """The id of the key."""
    name: str
    """The name you gave the key."""
    access: Literal["full", "sending"]
    """What the key may do: `full` for everything, `sending` for sending email and
    nothing else.
    """
    mode: Literal["live", "test"]
    """`live` for a key that sends real email, `test` for a key whose emails are
    simulated and reach nobody.
    """
    preview: str
    """The prefix and the last four characters of the key."""
    domainId: str | None
    """The id of the one domain a sending key may send from, or `null` when it may send
    from any.
    """
    domain: str | None
    """The name of that domain, or `null`."""
    lastUsedAt: str | None
    """When the key last made a request, or `null` if it never has."""
    createdAt: str
    """When the key was made."""
    token: str
    """The key itself. It is shown this once and cannot be read again."""


class ApiKeysEnrollInput(TypedDict):
    """What api_keys.enroll takes."""

    name: str
    """A name to recognise the key by, such as the app that holds it."""
    token: str
    """The key itself, as Resend gave it. It starts with `re_`. It is checked with
    Resend, kept as a hash and never shown again.
    """
    access: NotRequired[Literal["full", "sending"]]
    """What the key may do here: `full` or `sending`. Without it the key keeps what it
    may do at Resend. A key that only sends there cannot be given `full`.
    """
    domainId: NotRequired[str]
    """The id of the one domain the key may send from. Only for a key with `sending`
    access.
    """


class ApiKeysEnrollOutput(TypedDict):
    """What api_keys.enroll answers with."""

    object: Literal["api_key"]
    id: str
    """The id of the key."""
    name: str
    """The name you gave the key."""
    access: Literal["full", "sending"]
    """What the key may do: `full` for everything, `sending` for sending email and
    nothing else.
    """
    mode: Literal["live", "test"]
    """`live` for a key that sends real email, `test` for a key whose emails are
    simulated and reach nobody.
    """
    preview: str
    """The prefix and the last four characters of the key."""
    domainId: str | None
    """The id of the one domain a sending key may send from, or `null` when it may send
    from any.
    """
    domain: str | None
    """The name of that domain, or `null`."""
    lastUsedAt: str | None
    """When the key last made a request, or `null` if it never has."""
    createdAt: str
    """When the key was made."""


class ApiKeysListInput(TypedDict, total=False):
    """What api_keys.list takes."""

    q: str
    """Text to search for. Only items that contain it are returned."""
    limit: int
    """How many items to return, from 1 to 100. Without it you get 25."""
    offset: int
    """How many items to skip. Use it with `limit` to read the next page."""
    after: str
    """The id of the last item you have. The answer starts with the item that follows
    it, which reads a long list without skipping or repeating when it changes
    meanwhile.
    """
    before: str
    """The id of the first item you have. The answer ends with the item just before it.
    Give this or `after`, not both.
    """
    access: Literal["full", "sending"]
    """Only keys with this access: `full` or `sending`."""
    mode: Literal["live", "test"]
    """Only keys in this mode: `live` or `test`."""


class ApiKeysListOutput(TypedDict):
    """What api_keys.list answers with."""

    object: Literal["list"]
    data: list[ApiKeysEnrollOutput]
    """The items on this page."""
    total: int
    """How many items match in all, on every page together."""
    hasMore: bool
    """Whether more items follow this page."""


ApiKeysRemoveOutput = BroadcastsRemoveOutput
"""What api_keys.remove answers with."""


class WebhooksCreateInput(TypedDict, total=False):
    """What webhooks.create takes."""

    url: Required[str]
    """A public `https://` address of yours that takes a POST."""
    events: list[Literal["email.sent", "email.delivered", "email.delayed", "email.bounced", "email.opened", "email.clicked", "email.complained", "email.failed", "email.received", "email.scheduled", "email.canceled", "automation.entered", "automation.finished", "automation.step", "contact.created", "contact.updated", "contact.deleted", "contact.topics.updated", "topic.created", "topic.updated", "topic.deleted", "domain.created", "domain.updated", "domain.deleted", "suppression.added", "suppression.removed", "inbox.created", "inbox.updated", "inbox.deleted", "inbox.thread.created", "inbox.thread.folder.updated", "inbox.thread.labels.updated", "inbox.thread.assigned", "inbox.thread.unassigned", "inbox.email.received", "inbox.email.sent", "inbox.draft.created", "inbox.draft.updated", "inbox.draft.deleted", "inbox.draft.sent"]]
    """The events to be told about. Without it the webhook gets every event."""
    format: Literal["native", "resend"]
    """How an event is written and signed. `resend` sends the `svix-id`,
    `svix-timestamp` and `svix-signature` headers and the body an endpoint built for
    Resend already reads. Without it, `native`.
    """
    secret: str
    """The signing secret the endpoint already checks with, as Resend gave it: `whsec_`
    and Base64. Only for the `resend` format. Without it a new secret is made.
    """


class WebhooksCreateOutput(TypedDict):
    """What webhooks.create answers with."""

    object: Literal["webhook"]
    id: str
    """The id of the webhook."""
    url: str
    """The address events are posted to."""
    events: list[Literal["email.sent", "email.delivered", "email.delayed", "email.bounced", "email.opened", "email.clicked", "email.complained", "email.failed", "email.received", "email.scheduled", "email.canceled", "automation.entered", "automation.finished", "automation.step", "contact.created", "contact.updated", "contact.deleted", "contact.topics.updated", "topic.created", "topic.updated", "topic.deleted", "domain.created", "domain.updated", "domain.deleted", "suppression.added", "suppression.removed", "inbox.created", "inbox.updated", "inbox.deleted", "inbox.thread.created", "inbox.thread.folder.updated", "inbox.thread.labels.updated", "inbox.thread.assigned", "inbox.thread.unassigned", "inbox.email.received", "inbox.email.sent", "inbox.draft.created", "inbox.draft.updated", "inbox.draft.deleted", "inbox.draft.sent"]]
    """The events it is told about."""
    status: Literal["enabled", "disabled"]
    """`enabled` while events are posted to it, `disabled` when it is switched off."""
    format: Literal["native", "resend"]
    """How an event is written and signed: `native` is this API, `resend` is the
    headers, signature and body an endpoint built for Resend expects.
    """
    lastDeliveryAt: str | None
    """When an event was last posted to it, or `null`."""
    lastStatus: int | None
    """The HTTP status your address answered with last time, 0 when it did not answer,
    or `null` before the first post.
    """
    createdAt: str
    """When the webhook was added."""
    secret: str
    """The secret to check signatures with. It is shown this once and cannot be read
    again.
    """


class WebhooksListInput(TypedDict, total=False):
    """What webhooks.list takes."""

    q: str
    """Text to search for. Only items that contain it are returned."""
    limit: int
    """How many items to return, from 1 to 100. Without it you get 25."""
    offset: int
    """How many items to skip. Use it with `limit` to read the next page."""
    after: str
    """The id of the last item you have. The answer starts with the item that follows
    it, which reads a long list without skipping or repeating when it changes
    meanwhile.
    """
    before: str
    """The id of the first item you have. The answer ends with the item just before it.
    Give this or `after`, not both.
    """
    status: Literal["enabled", "disabled"]
    """Only webhooks in this state: `enabled` or `disabled`."""


class WebhooksListOutputData(TypedDict):
    object: Literal["webhook"]
    id: str
    """The id of the webhook."""
    url: str
    """The address events are posted to."""
    events: list[Literal["email.sent", "email.delivered", "email.delayed", "email.bounced", "email.opened", "email.clicked", "email.complained", "email.failed", "email.received", "email.scheduled", "email.canceled", "automation.entered", "automation.finished", "automation.step", "contact.created", "contact.updated", "contact.deleted", "contact.topics.updated", "topic.created", "topic.updated", "topic.deleted", "domain.created", "domain.updated", "domain.deleted", "suppression.added", "suppression.removed", "inbox.created", "inbox.updated", "inbox.deleted", "inbox.thread.created", "inbox.thread.folder.updated", "inbox.thread.labels.updated", "inbox.thread.assigned", "inbox.thread.unassigned", "inbox.email.received", "inbox.email.sent", "inbox.draft.created", "inbox.draft.updated", "inbox.draft.deleted", "inbox.draft.sent"]]
    """The events it is told about."""
    status: Literal["enabled", "disabled"]
    """`enabled` while events are posted to it, `disabled` when it is switched off."""
    format: Literal["native", "resend"]
    """How an event is written and signed: `native` is this API, `resend` is the
    headers, signature and body an endpoint built for Resend expects.
    """
    lastDeliveryAt: str | None
    """When an event was last posted to it, or `null`."""
    lastStatus: int | None
    """The HTTP status your address answered with last time, 0 when it did not answer,
    or `null` before the first post.
    """
    createdAt: str
    """When the webhook was added."""


class WebhooksListOutput(TypedDict):
    """What webhooks.list answers with."""

    object: Literal["list"]
    data: list[WebhooksListOutputData]
    """The items on this page."""
    total: int
    """How many items match in all, on every page together."""
    hasMore: bool
    """Whether more items follow this page."""


class WebhooksUpdateInput(TypedDict, total=False):
    """What webhooks.update takes after the id."""

    url: str
    """A new address."""
    events: list[Literal["email.sent", "email.delivered", "email.delayed", "email.bounced", "email.opened", "email.clicked", "email.complained", "email.failed", "email.received", "email.scheduled", "email.canceled", "automation.entered", "automation.finished", "automation.step", "contact.created", "contact.updated", "contact.deleted", "contact.topics.updated", "topic.created", "topic.updated", "topic.deleted", "domain.created", "domain.updated", "domain.deleted", "suppression.added", "suppression.removed", "inbox.created", "inbox.updated", "inbox.deleted", "inbox.thread.created", "inbox.thread.folder.updated", "inbox.thread.labels.updated", "inbox.thread.assigned", "inbox.thread.unassigned", "inbox.email.received", "inbox.email.sent", "inbox.draft.created", "inbox.draft.updated", "inbox.draft.deleted", "inbox.draft.sent"]]
    """The events to be told about from now on."""
    status: Literal["enabled", "disabled"]
    """`enabled` to post events, `disabled` to stop."""
    format: Literal["native", "resend"]
    """`native` or `resend`: how events are written and signed from now on."""


WebhooksUpdateOutput = WebhooksListOutputData
"""What webhooks.update answers with."""


WebhooksRemoveOutput = BroadcastsRemoveOutput
"""What webhooks.remove answers with."""


class WebhooksTestOutput(TypedDict):
    """What webhooks.test answers with."""

    object: Literal["webhook_delivery"]
    id: str
    """The id of the delivery."""
    webhookId: str
    """The id of the webhook it was for."""
    type: Literal["email.sent", "email.delivered", "email.delayed", "email.bounced", "email.opened", "email.clicked", "email.complained", "email.failed", "email.received", "email.scheduled", "email.canceled", "automation.entered", "automation.finished", "automation.step", "contact.created", "contact.updated", "contact.deleted", "contact.topics.updated", "topic.created", "topic.updated", "topic.deleted", "domain.created", "domain.updated", "domain.deleted", "suppression.added", "suppression.removed", "inbox.created", "inbox.updated", "inbox.deleted", "inbox.thread.created", "inbox.thread.folder.updated", "inbox.thread.labels.updated", "inbox.thread.assigned", "inbox.thread.unassigned", "inbox.email.received", "inbox.email.sent", "inbox.draft.created", "inbox.draft.updated", "inbox.draft.deleted", "inbox.draft.sent"]
    """The event that was posted."""
    state: Literal["pending", "delivered", "failed"]
    """`pending` while it is still being tried, `delivered` once your address answered
    2xx, `failed` after the last try.
    """
    status: int
    """The HTTP status of the last answer, or 0 when there was none."""
    attempts: int
    """How many times it has been tried."""
    error: str
    """What went wrong on the last try. Empty when nothing did."""
    nextAttemptAt: str | None
    """When it is tried again, or `null`."""
    createdAt: str
    """When the event happened."""


WebhooksDeliveriesInput = EventsListInput
"""What webhooks.deliveries takes after the id."""


class WebhooksDeliveriesOutput(TypedDict):
    """What webhooks.deliveries answers with."""

    object: Literal["list"]
    data: list[WebhooksTestOutput]
    """The items on this page."""
    total: int
    """How many items match in all, on every page together."""
    hasMore: bool
    """Whether more items follow this page."""


class WebhooksRedeliverInput(TypedDict):
    """What webhooks.redeliver takes after the id."""

    deliveryId: str
    """The id of the delivery, as the list of deliveries gives it."""


WebhooksRedeliverOutput = WebhooksTestOutput
"""What webhooks.redeliver answers with."""


class ImportsInspectInput(TypedDict):
    """What imports.inspect takes."""

    source: NotRequired[Literal["resend"]]
    """The service to read the account from. Without it, `resend`."""
    apiKey: str
    """A key of the other account with full access. At Resend it starts with `re_`. It
    is used to read, never to send or to change anything there.
    """


class ImportsInspectOutputResources(TypedDict):
    resource: Literal["domains", "suppressions", "audiences", "contacts", "templates", "broadcasts", "webhooks", "api_keys", "topics", "contact_properties", "automations", "events", "inboxes"]
    """What was counted."""
    count: int
    """How many the first page holds, up to 100."""
    more: bool
    """Whether there are more than that."""
    importable: bool
    """Whether an import brings it over."""
    note: str
    """What to know before bringing it over: why it stays behind when it does, or how it
    arrives. Empty when there is nothing to add.
    """


class ImportsInspectOutput(TypedDict):
    """What imports.inspect answers with."""

    object: Literal["import_inventory"]
    source: Literal["resend"]
    """The service whose account was looked into: `resend`."""
    resources: list[ImportsInspectOutputResources]
    """Everything the key can read there, with how much of it there is."""


class ImportsCreateInput(TypedDict, total=False):
    """What imports.create takes."""

    source: Literal["resend"]
    """The service to read the account from. Without it, `resend`."""
    apiKey: Required[str]
    """A key of the other account with full access. At Resend it starts with `re_`. It
    is used to read, never to send or to change anything there.
    """
    resources: list[Literal["domains", "suppressions", "audiences", "contacts", "templates", "broadcasts", "webhooks", "api_keys", "topics", "contact_properties", "automations", "events", "inboxes"]]
    """What to bring over: any of `domains`, `inboxes`, `suppressions`, `audiences`,
    `contacts`, `contact_properties`, `topics`, `templates`, `broadcasts`,
    `webhooks`, `events`, `automations` and `api_keys`. Without it, all of them.
    """


class ImportsCreateOutputReportNotes(TypedDict):
    name: str
    """What the note is about: a domain, a template, an address."""
    reason: str
    """What happened to it, and what to do about it when there is something."""
    domainId: str | None
    """The id of a domain here whose records a DNS connection can publish: pass it to
    `domains.publish`. `null` for every other note.
    """


class ImportsCreateOutputReport(TypedDict):
    resource: Literal["domains", "suppressions", "audiences", "contacts", "templates", "broadcasts", "webhooks", "api_keys", "topics", "contact_properties", "automations", "events", "inboxes"]
    """What was read: `domains`, `inboxes`, `suppressions`, `audiences`, `contacts`,
    `contact_properties`, `topics`, `templates`, `broadcasts`, `webhooks`, `events`,
    `automations` or `api_keys`.
    """
    found: int
    """How many the other account has, as far as the import has read."""
    created: int
    """How many were made here."""
    reused: int
    """How many were here already, from an earlier import or under the same name."""
    skipped: int
    """How many were left out. The notes say why."""
    notes: list[ImportsCreateOutputReportNotes]
    """What was left out or changed on the way, each with its reason. The first 50 are
    kept.
    """


class ImportsCreateOutput(TypedDict):
    """What imports.create answers with."""

    object: Literal["import"]
    id: str
    """The id of the import."""
    source: Literal["resend"]
    """The service it reads the account from: `resend`."""
    status: Literal["queued", "running", "completed", "failed", "canceled"]
    """Where it stands: `queued` before it starts, `running` while it reads, then
    `completed`, `failed` or `canceled`.
    """
    resources: list[Literal["domains", "suppressions", "audiences", "contacts", "templates", "broadcasts", "webhooks", "api_keys", "topics", "contact_properties", "automations", "events", "inboxes"]]
    """What was asked for, in the order it is done."""
    step: Literal["domains", "suppressions", "audiences", "contacts", "templates", "broadcasts", "webhooks", "api_keys", "topics", "contact_properties", "automations", "events", "inboxes"] | None
    """What is being read right now, or `null`."""
    report: list[ImportsCreateOutputReport]
    """One entry for each thing that was asked for, with what came over and what did
    not.
    """
    error: str | None
    """Why it failed, or what it is waiting on before it tries again. `null` otherwise.
    """
    createdAt: str
    """When the import was started."""
    finishedAt: str | None
    """When it ended, or `null` while it runs."""


ImportsGetOutput = ImportsCreateOutput
"""What imports.get answers with."""


class ImportsListInput(TypedDict, total=False):
    """What imports.list takes."""

    q: str
    """Text to search for. Only items that contain it are returned."""
    limit: int
    """How many items to return, from 1 to 100. Without it you get 25."""
    offset: int
    """How many items to skip. Use it with `limit` to read the next page."""
    after: str
    """The id of the last item you have. The answer starts with the item that follows
    it, which reads a long list without skipping or repeating when it changes
    meanwhile.
    """
    before: str
    """The id of the first item you have. The answer ends with the item just before it.
    Give this or `after`, not both.
    """
    status: Literal["queued", "running", "completed", "failed", "canceled"]
    """Only imports in this state."""


class ImportsListOutput(TypedDict):
    """What imports.list answers with."""

    object: Literal["list"]
    data: list[ImportsCreateOutput]
    """The items on this page."""
    total: int
    """How many items match in all, on every page together."""
    hasMore: bool
    """Whether more items follow this page."""


ImportsCancelOutput = ImportsCreateOutput
"""What imports.cancel answers with."""


class ImagesAddInput(TypedDict):
    """What images.add takes."""

    url: str
    """The public `https://` address of the file: a PNG, JPEG, GIF or WebP image, or a
    WOFF2, WOFF, TrueType or OpenType font, of 5 MB at most.
    """


class ImagesAddOutput(TypedDict):
    """What images.add answers with."""

    object: Literal["image"]
    id: str
    """The id of the image or font."""
    kind: Literal["image", "font"]
    """What the file is: `image`, or `font` for a font an email loads. Once the file is
    copied it is what the file turned out to be; until then it comes from where the
    address was found, or from the end of the address.
    """
    url: str | None
    """The address the file is served at. Emails link it in place of `source` when the
    file was copied, and it is the address to write in an email when it was uploaded.
    `null` until the file is `ready`.
    """
    source: str
    """Where the file came from: the address it was copied from, as it is written in
    your emails, or the name of the file that was uploaded.
    """
    origin: Literal["address", "upload"]
    """How the image got here: `address` when it was copied from an address, `upload`
    when it was sent as a file.
    """
    status: Literal["pending", "ready", "failed"]
    """`pending` while it waits to be copied, `ready` once it is served, `failed` when
    it could not be copied. An uploaded image is `ready` at once.
    """
    type: Literal["image/png", "image/jpeg", "image/gif", "image/webp", "font/woff2", "font/woff", "font/ttf", "font/otf"] | None
    """The media type of the file: `image/png`, `image/jpeg`, `image/gif` or
    `image/webp` for an image, `font/woff2`, `font/woff`, `font/ttf` or `font/otf`
    for a font. `null` until it is `ready`.
    """
    size: int | None
    """The size of the file in bytes, or `null` until it is `ready`."""
    reason: str | None
    """Why the last try to copy it did not work, in words, or `null`."""
    createdAt: str
    """When the file was first seen."""
    updatedAt: str
    """When it was last copied or tried."""


class ImagesUploadInput(TypedDict):
    """What images.upload takes."""

    name: str
    """The name of the file, such as `logo.png` or `brand.woff2`. The file is listed and
    found by it. What kind of file it is, is read from the file itself, never from
    the name.
    """
    content: str
    """The file itself, encoded as Base64 with no `data:` prefix: a PNG, JPEG, GIF or
    WebP image, or a WOFF2, WOFF, TrueType or OpenType font, of 5 MB at most.
    """


ImagesUploadOutput = ImagesAddOutput
"""What images.upload answers with."""


class ImagesListInput(TypedDict, total=False):
    """What images.list takes."""

    q: str
    """Text to search for. Only items that contain it are returned."""
    limit: int
    """How many items to return, from 1 to 100. Without it you get 25."""
    offset: int
    """How many items to skip. Use it with `limit` to read the next page."""
    after: str
    """The id of the last item you have. The answer starts with the item that follows
    it, which reads a long list without skipping or repeating when it changes
    meanwhile.
    """
    before: str
    """The id of the first item you have. The answer ends with the item just before it.
    Give this or `after`, not both.
    """
    status: Literal["pending", "ready", "failed"]
    """Only files in this state: `pending`, `ready` or `failed`."""
    kind: Literal["image", "font"]
    """Only images, with `image`, or only fonts, with `font`."""


class ImagesListOutput(TypedDict):
    """What images.list answers with."""

    object: Literal["list"]
    data: list[ImagesAddOutput]
    """The items on this page."""
    total: int
    """How many items match in all, on every page together."""
    hasMore: bool
    """Whether more items follow this page."""


ImagesGetOutput = ImagesAddOutput
"""What images.get answers with."""


ImagesRemoveOutput = BroadcastsRemoveOutput
"""What images.remove answers with."""


class BillingPlansOutputData(TypedDict):
    object: Literal["plan"]
    id: Literal["free", "starter", "pro", "max"]
    """The id of the plan: `free`, `starter`, `pro` or `max`."""
    name: str
    """The name of the plan."""
    priceCents: int
    """What it costs a month, in cents of a US dollar."""
    yearlyPriceCents: int
    """What a year costs when it is paid by the year, in cents of a US dollar."""
    extraEmailCents: float | None
    """What every 1,000 emails past the limit cost, in cents of a US dollar, counted
    email by email. `null` when sending stops at the limit and nothing is charged
    past it.
    """
    limits: dict[str, float]
    """What the plan allows, by limit id: emails and requests in a month, the rest at
    any one time, with `storage` in bytes. An id the plan leaves out has no limit.
    """
    current: bool
    """Whether the workspace is on this plan now."""
    sold: bool
    """Whether this installation sells the plan by the month, so a checkout can be
    opened.
    """
    soldYearly: bool
    """Whether this installation sells the plan by the year."""


class BillingPlansOutput(TypedDict):
    """What billing.plans answers with."""

    object: Literal["list"]
    data: list[BillingPlansOutputData]
    """Every plan, cheapest first."""
    connected: bool
    """Whether a payment provider is connected. Without one no plan can be bought."""
    interval: Literal["month", "year"] | None
    """How the current plan is paid: by the `month` or by the `year`. `null` when nobody
    pays for it.
    """


class BillingCheckoutInput(TypedDict):
    """What billing.checkout takes."""

    planId: Literal["free", "starter", "pro", "max"]
    """The plan to buy: `starter`, `pro` or `max`."""
    interval: NotRequired[Literal["month", "year"]]
    """Pay by the `month` or by the `year`. By the month when left out."""


class BillingCheckoutOutput(TypedDict):
    """What billing.checkout answers with."""

    object: Literal["checkout"]
    url: str
    """The address of the page to send the person to: the checkout, or the billing page.
    """


BillingPortalOutput = BillingCheckoutOutput
"""What billing.portal answers with."""


class BillingInvoicesOutputData(TypedDict):
    object: Literal["invoice"]
    id: str
    """The id of the invoice."""
    number: str
    """The number printed on the invoice."""
    createdAt: str
    """When the invoice was issued."""
    amountCents: int
    """The amount, in cents."""
    currency: str
    """The currency of the amount."""
    paid: bool
    """Whether it has been paid."""
    product: str
    """What the invoice is for."""


class BillingInvoicesOutput(TypedDict):
    """What billing.invoices answers with."""

    object: Literal["list"]
    data: list[BillingInvoicesOutputData]
    """The invoices of the workspace, newest first."""


class ContactsCreateInput(TypedDict, total=False):
    """What contacts.create takes."""

    email: Required[str]
    """The address of the contact. A workspace holds an address once."""
    firstName: str
    """The first name, used for `{{first_name}}` in broadcasts."""
    lastName: str
    """The last name, used for `{{last_name}}` in broadcasts."""
    status: Literal["subscribed", "unsubscribed"]
    """`subscribed` or `unsubscribed`. Without it the contact is subscribed."""
    properties: dict[str, str | float | bool]
    """Values of your own, by name, such as `{ "plan": "pro" }`: text, numbers and true
    or false. Up to 50.
    """
    audienceIds: list[str]
    """The ids of the audiences to put the contact in. Without it, in none."""
    topics: dict[str, Literal["opt_in", "opt_out"]]
    """What the contact chose for a topic, by the id of the topic: `opt_in` or
    `opt_out`. A topic left out follows its own default.
    """


ContactsCreateOutput = AudiencesJoinOutput
"""What contacts.create answers with."""


class ContactsListInput(TypedDict, total=False):
    """What contacts.list takes."""

    q: str
    """Text to search for. Only items that contain it are returned."""
    limit: int
    """How many items to return, from 1 to 100. Without it you get 25."""
    offset: int
    """How many items to skip. Use it with `limit` to read the next page."""
    after: str
    """The id of the last item you have. The answer starts with the item that follows
    it, which reads a long list without skipping or repeating when it changes
    meanwhile.
    """
    before: str
    """The id of the first item you have. The answer ends with the item just before it.
    Give this or `after`, not both.
    """
    audienceId: str
    """Only the contacts in this audience. Without it, every contact of the workspace.
    """
    status: Literal["subscribed", "unsubscribed"]
    """Only contacts in this state: `subscribed` or `unsubscribed`."""


class ContactsListOutput(TypedDict):
    """What contacts.list answers with."""

    object: Literal["list"]
    data: list[AudiencesJoinOutput]
    """The items on this page."""
    total: int
    """How many items match in all, on every page together."""
    hasMore: bool
    """Whether more items follow this page."""


ContactsGetOutput = AudiencesJoinOutput
"""What contacts.get answers with."""


class ContactsUpdateInput(TypedDict, total=False):
    """What contacts.update takes after the id."""

    firstName: str
    """A new first name."""
    lastName: str
    """A new last name."""
    status: Literal["subscribed", "unsubscribed"]
    """`subscribed` or `unsubscribed`."""
    properties: dict[str, str | float | bool | None]
    """Properties to set, by name. `null` removes one. The others stay as they are. A
    contact holds up to 50, and a change that would leave it with more is refused.
    """
    topics: dict[str, Literal["opt_in", "opt_out"] | None]
    """Choices to set, by the id of the topic: `opt_in` or `opt_out`. `null` goes back
    to the default of the topic. The others stay as they are.
    """


ContactsUpdateOutput = AudiencesJoinOutput
"""What contacts.update answers with."""


ContactsRemoveOutput = BroadcastsRemoveOutput
"""What contacts.remove answers with."""


class ContactPropertiesCreateInput(TypedDict, total=False):
    """What contact_properties.create takes."""

    key: Required[str]
    """The name of the property, such as `plan`: letters, digits and underscores, not
    starting with a digit.
    """
    type: Literal["string", "number", "boolean"]
    """What its values are: `string`, `number` or `boolean`. Without it, `string`."""
    fallback: str | float | bool | None
    """What fills `{{key}}` for a contact with no value, of the same type as the
    property. Without it, nothing.
    """


class ContactPropertiesCreateOutput(TypedDict):
    """What contact_properties.create answers with."""

    object: Literal["contact_property"]
    id: str
    """The id of the property."""
    key: str
    """The name contacts hold a value under, and the name of its `{{slot}}`."""
    type: Literal["string", "number", "boolean"]
    """What its values are: `string`, `number` or `boolean`."""
    fallback: str | float | bool | None
    """What fills its slot for a contact with no value, or `null`."""
    createdAt: str
    """When the property was made."""


ContactPropertiesListInput = EventsListInput
"""What contact_properties.list takes."""


class ContactPropertiesListOutput(TypedDict):
    """What contact_properties.list answers with."""

    object: Literal["list"]
    data: list[ContactPropertiesCreateOutput]
    """The items on this page."""
    total: int
    """How many items match in all, on every page together."""
    hasMore: bool
    """Whether more items follow this page."""


ContactPropertiesGetOutput = ContactPropertiesCreateOutput
"""What contact_properties.get answers with."""


class ContactPropertiesUpdateInput(TypedDict):
    """What contact_properties.update takes after the id."""

    fallback: str | float | bool | None
    """The new fallback, of the same type as the property, or `null` for none."""


ContactPropertiesUpdateOutput = ContactPropertiesCreateOutput
"""What contact_properties.update answers with."""


ContactPropertiesRemoveOutput = BroadcastsRemoveOutput
"""What contact_properties.remove answers with."""


class TopicsCreateInput(TypedDict, total=False):
    """What topics.create takes."""

    name: Required[str]
    """A name for the topic, such as `Product news`."""
    description: str
    """A line about what the topic is, shown to readers."""
    defaultSubscription: Literal["opt_in", "opt_out"]
    """`opt_in` when contacts get the topic unless they say no, `opt_out` when they only
    get it after they say yes. Without it, `opt_in`. It cannot be changed later.
    """
    visibility: Literal["public", "private"]
    """`public` or `private`. Without it, `public`."""


class TopicsCreateOutput(TypedDict):
    """What topics.create answers with."""

    object: Literal["topic"]
    id: str
    """The id of the topic."""
    name: str
    """The name of the topic, as readers see it."""
    description: str
    """What the topic is about, as readers see it. Empty when not set."""
    defaultSubscription: Literal["opt_in", "opt_out"]
    """What holds for a contact who never chose: `opt_in`, they get it, or `opt_out`,
    they do not.
    """
    visibility: Literal["public", "private"]
    """`public` when every reader sees the topic on the page where they manage their
    mail, `private` when only those who made a choice on it, or opened the page from
    an email sent on it, do.
    """
    subscription: Literal["opt_in", "opt_out"] | None
    """What the contact you listed the topics for chose, or the default of the topic
    when they never chose: `opt_in` or `opt_out`. A contact who unsubscribed gets
    mail on no topic, whatever this says. `null` when you named no contact.
    """
    createdAt: str
    """When the topic was made."""
    updatedAt: str
    """When the topic last changed."""


class TopicsListInput(TypedDict, total=False):
    """What topics.list takes."""

    q: str
    """Text to search for. Only items that contain it are returned."""
    limit: int
    """How many items to return, from 1 to 100. Without it you get 25."""
    offset: int
    """How many items to skip. Use it with `limit` to read the next page."""
    after: str
    """The id of the last item you have. The answer starts with the item that follows
    it, which reads a long list without skipping or repeating when it changes
    meanwhile.
    """
    before: str
    """The id of the first item you have. The answer ends with the item just before it.
    Give this or `after`, not both.
    """
    contact: str
    """The id of a contact, or their address. Each topic then says in `subscription`
    what that contact chose, or its default.
    """


class TopicsListOutput(TypedDict):
    """What topics.list answers with."""

    object: Literal["list"]
    data: list[TopicsCreateOutput]
    """The items on this page."""
    total: int
    """How many items match in all, on every page together."""
    hasMore: bool
    """Whether more items follow this page."""


TopicsGetOutput = TopicsCreateOutput
"""What topics.get answers with."""


class TopicsUpdateInput(TypedDict, total=False):
    """What topics.update takes after the id."""

    name: str
    """A new name."""
    description: str
    """A new description."""
    visibility: Literal["public", "private"]
    """`public` or `private`."""


TopicsUpdateOutput = TopicsCreateOutput
"""What topics.update answers with."""


TopicsRemoveOutput = BroadcastsRemoveOutput
"""What topics.remove answers with."""


class SuppressionsCreateInput(TypedDict):
    """What suppressions.create takes."""

    email: str
    """The address to stop sending to."""


class SuppressionsCreateOutput(TypedDict):
    """What suppressions.create answers with."""

    object: Literal["suppression"]
    id: str
    """The id of the entry."""
    email: str
    """The address that is not sent to."""
    reason: Literal["bounce", "complaint", "manual"]
    """Why it is on the list: `bounce`, `complaint` or `manual` when you put it there.
    """
    detail: str | None
    """More about the reason, or `null`."""
    removable: bool
    """Whether the entry can be removed. One that complained cannot, unless the service
    a server of your own sends through allows it.
    """
    createdAt: str
    """When the address was put on the list."""


class SuppressionsListInput(TypedDict, total=False):
    """What suppressions.list takes."""

    q: str
    """Only addresses that contain this text."""
    reason: Literal["bounce", "complaint", "manual"]
    """Only entries with this reason: `bounce`, `complaint` or `manual`."""
    limit: int
    """How many entries to return, from 1 to 100. Without it you get 25."""
    cursor: str
    """The `next` value of the page before, to read the page after it."""


class SuppressionsListOutput(TypedDict):
    """What suppressions.list answers with."""

    object: Literal["list"]
    data: list[SuppressionsCreateOutput]
    """The entries on this page, newest first."""
    hasMore: bool
    """Whether more entries follow this page."""
    next: str | None
    """The value to send as `cursor` for the next page, or `null` at the end."""
    connected: bool
    """Whether sending is connected. Without it the list is empty."""


SuppressionsRemoveOutput = BroadcastsRemoveOutput
"""What suppressions.remove answers with."""


InboundListInput = TypedDict(
    "InboundListInput",
    {
        "q": str,
        "limit": int,
        "offset": int,
        "after": str,
        "before": str,
        "range": Literal["today", "week", "month", "year", "all", "custom"],
        "from": str,
        "to": str,
        "domain": str,
    },
    total=False,
)
"""What inbound.list takes.

`q`: Text to search for. Only items that contain it are returned.

`limit`: How many items to return, from 1 to 100. Without it you get 25.

`offset`: How many items to skip. Use it with `limit` to read the next page.

`after`: The id of the last item you have. The answer starts with the item that
follows it, which reads a long list without skipping or repeating when it changes
meanwhile.

`before`: The id of the first item you have. The answer ends with the item just
before it. Give this or `after`, not both.

`range`: The period to look at, up to now: `today` is this hour and the 23 before it,
and `week`, `month` and `year` are the last 7, 30 and 365 days in UTC, counting
today. `custom` runs from `from` to `to`, and `all` or no value has no limit in time.

`from`: The first day of a `custom` period, as a date such as `2026-11-01`.

`to`: The last day of a `custom` period, as a date such as `2026-11-30`.

`domain`: Only mail received on this domain.
"""


class InboundListOutputDataFiles(TypedDict):
    id: str
    """The id of the file."""
    filename: str
    """The name of the file."""
    mimeType: str
    """The media type of the file, as the message named it."""
    size: int
    """The size of the file in bytes."""
    state: Literal["pending", "stored", "too_large", "not_kept", "removed"]
    """Whether the file is kept: `stored` when it can be downloaded, `pending` while it
    waits to be copied, `too_large` when it is over the limit, `not_kept` when it was
    not copied (`reason` says why), `removed` once it was deleted.
    """
    reason: str | None
    """Why the file is not kept, in words, such as a full storage. `null` while it is
    `stored` or `pending`.
    """
    contentId: str | None
    """The `Content-ID` the message gave the file, without its angle brackets. The HTML
    of the message names the file as `cid:` and this id to show it in place. Read
    only from a message whose HTML does that, and `null` otherwise.
    """
    disposition: Literal["inline", "attachment"] | None
    """How the message meant the file: `inline` to be shown inside its HTML,
    `attachment` to be downloaded. Read like `contentId`, and `null` when the message
    said nothing.
    """


InboundListOutputData = TypedDict(
    "InboundListOutputData",
    {
        "object": Literal["inbound_email"],
        "id": str,
        "from": str,
        "fromName": str | None,
        "to": str,
        "subject": str,
        "domain": str,
        "spam": bool,
        "senderCheck": Literal["verified", "failed", "unknown"] | None,
        "size": int,
        "attachments": int,
        "files": list[InboundListOutputDataFiles],
        "createdAt": str,
    },
)
"""`id`: The id of the received email.

`from`: The address it came from.

`fromName`: The name of the sender, or `null` when the message gave none.

`to`: The address it was sent to, on one of your domains.

`subject`: The subject line.

`domain`: The domain of yours that received it.

`spam`: Whether it was judged to be spam.

`senderCheck`: Whether the address in `from` really sent it: `verified` when its
domain vouches for the email, `failed` when the email breaks the rules of that
domain, `unknown` when the domain says neither. `null` when nobody checked, and for
mail you sent.

`size`: The size of the whole message in bytes.

`attachments`: How many files were attached.

`files`: The attached files. `inbound.attachments` answers a link to download each
one.

`createdAt`: When it arrived.
"""


class InboundListOutput(TypedDict):
    """What inbound.list answers with."""

    object: Literal["list"]
    data: list[InboundListOutputData]
    """The items on this page."""
    total: int
    """How many items match in all, on every page together."""
    hasMore: bool
    """Whether more items follow this page."""


InboundGetOutput = TypedDict(
    "InboundGetOutput",
    {
        "object": Literal["inbound_email"],
        "id": str,
        "from": str,
        "fromName": str | None,
        "to": str,
        "subject": str,
        "domain": str,
        "spam": bool,
        "senderCheck": Literal["verified", "failed", "unknown"] | None,
        "size": int,
        "attachments": int,
        "files": list[InboundListOutputDataFiles],
        "createdAt": str,
        "text": str | None,
        "html": str | None,
        "truncated": bool,
        "bodyReason": str | None,
        "messageId": str,
        "threadId": str | None,
    },
)
"""What inbound.get answers with.

`id`: The id of the received email.

`from`: The address it came from.

`fromName`: The name of the sender, or `null` when the message gave none.

`to`: The address it was sent to, on one of your domains.

`subject`: The subject line.

`domain`: The domain of yours that received it.

`spam`: Whether it was judged to be spam.

`senderCheck`: Whether the address in `from` really sent it: `verified` when its
domain vouches for the email, `failed` when the email breaks the rules of that
domain, `unknown` when the domain says neither. `null` when nobody checked, and for
mail you sent.

`size`: The size of the whole message in bytes.

`attachments`: How many files were attached.

`files`: The attached files. `inbound.attachments` answers a link to download each
one.

`createdAt`: When it arrived.

`text`: The message as plain text, or `null`.

`html`: The message as HTML, or `null`.

`truncated`: Whether the message was too long to keep whole.

`bodyReason`: Why `text` and `html` are both `null`, in words. Either the storage of
the plan was full when it arrived, and the sender, the recipient, the subject and the
files are kept as always. Or it is an email from OpenSend with a secret in it, such
as a sign-in code: its subject is masked, and only the person it was sent to can read
it, signed in to the dashboard. `null` when the message was kept.

`messageId`: The `Message-ID` header of the message.

`threadId`: The id of the thread the email is in, or `null` when no inbox has it.
"""


class InboundAttachmentsOutputData(TypedDict):
    object: Literal["attachment"]
    id: str
    """The id of the file."""
    filename: str
    """The name of the file."""
    mimeType: str
    """The media type of the file, as the message named it."""
    size: int
    """The size of the file in bytes."""
    state: Literal["pending", "stored", "too_large", "not_kept", "removed"]
    """Whether the file is kept: `stored` when it can be downloaded, `pending` while it
    waits to be copied, `too_large` when it is over the limit, `not_kept` when it was
    not copied (`reason` says why), `removed` once it was deleted.
    """
    reason: str | None
    """Why the file is not kept, in words, such as a full storage. `null` while it is
    `stored` or `pending`.
    """
    contentId: str | None
    """The `Content-ID` the message gave the file, without its angle brackets. The HTML
    of the message names the file as `cid:` and this id to show it in place. Read
    only from a message whose HTML does that, and `null` otherwise.
    """
    disposition: Literal["inline", "attachment"] | None
    """How the message meant the file: `inline` to be shown inside its HTML,
    `attachment` to be downloaded. Read like `contentId`, and `null` when the message
    said nothing.
    """
    downloadUrl: str | None
    """A link that answers the file itself, as a download. It needs no key, so it can be
    handed on. `null` unless the file is `stored`.
    """
    inlineUrl: str | None
    """A link that answers the file as an image to show in place, where the HTML names
    it by `cid:`. Only for a stored PNG, JPEG, GIF or WebP file, and `null`
    otherwise.
    """
    expiresAt: str | None
    """When `downloadUrl` and `inlineUrl` stop working. `null` when there is no link."""


class InboundAttachmentsOutput(TypedDict):
    """What inbound.attachments answers with."""

    object: Literal["list"]
    data: list[InboundAttachmentsOutputData]
    """The items on this page."""
    total: int
    """How many items match in all, on every page together."""
    hasMore: bool
    """Whether more items follow this page."""


class InboundAttachmentInput(TypedDict):
    """What inbound.attachment takes after the id."""

    attachment: str
    """The id of one file of the email, such as `att_01_0`."""


InboundAttachmentOutput = InboundAttachmentsOutputData
"""What inbound.attachment answers with."""


class InboundUpdateInput(TypedDict):
    """What inbound.update takes after the id."""

    removeAttachments: list[str]
    """The ids of files to delete. Each stays in `files` with the state `removed`, so
    the email still lists what arrived.
    """


InboundUpdateOutput = TypedDict(
    "InboundUpdateOutput",
    {
        "object": Literal["inbound_email"],
        "id": str,
        "from": str,
        "fromName": str | None,
        "to": str,
        "subject": str,
        "domain": str,
        "spam": bool,
        "senderCheck": Literal["verified", "failed", "unknown"] | None,
        "size": int,
        "attachments": int,
        "files": list[InboundListOutputDataFiles],
        "createdAt": str,
        "text": str | None,
        "html": str | None,
        "truncated": bool,
        "bodyReason": str | None,
        "messageId": str,
    },
)
"""What inbound.update answers with.

`id`: The id of the received email.

`from`: The address it came from.

`fromName`: The name of the sender, or `null` when the message gave none.

`to`: The address it was sent to, on one of your domains.

`subject`: The subject line.

`domain`: The domain of yours that received it.

`spam`: Whether it was judged to be spam.

`senderCheck`: Whether the address in `from` really sent it: `verified` when its
domain vouches for the email, `failed` when the email breaks the rules of that
domain, `unknown` when the domain says neither. `null` when nobody checked, and for
mail you sent.

`size`: The size of the whole message in bytes.

`attachments`: How many files were attached.

`files`: The attached files. `inbound.attachments` answers a link to download each
one.

`createdAt`: When it arrived.

`text`: The message as plain text, or `null`.

`html`: The message as HTML, or `null`.

`truncated`: Whether the message was too long to keep whole.

`bodyReason`: Why `text` and `html` are both `null`, in words. Either the storage of
the plan was full when it arrived, and the sender, the recipient, the subject and the
files are kept as always. Or it is an email from OpenSend with a secret in it, such
as a sign-in code: its subject is masked, and only the person it was sent to can read
it, signed in to the dashboard. `null` when the message was kept.

`messageId`: The `Message-ID` header of the message.
"""


InboundRemoveOutput = BroadcastsRemoveOutput
"""What inbound.remove answers with."""


class InboxesCreateInput(TypedDict, total=False):
    """What inboxes.create takes."""

    address: Required[str]
    """The address, such as `support@example.com`, on a verified domain of the
    workspace.
    """
    name: str
    """What your team calls it, 64 characters at most. Without it, the address."""
    fromName: str
    """The name readers see beside the address, such as `Acme Support`."""
    forwarding: bool
    """Whether you forward its mail from a mailbox you already have, for a domain whose
    MX record stays with another provider. The inbox then gets an address to forward
    to, `receivingAddress`. Without it the domain has to receive here.
    """


class InboxesCreateOutputLabels(TypedDict):
    object: Literal["inbox_label"]
    id: str
    """The id of the label."""
    name: str
    """The name of the label."""
    color: str
    """Its colour, as a hex colour such as `#2563EB`."""
    createdAt: str
    """When the label was made."""


class InboxesCreateOutputAgent(TypedDict):
    """The agent of the inbox, which sorts new mail and drafts answers."""

    instructions: str | None
    """What the agent was told about handling the mail of this inbox, or `null`."""
    tone: Literal["concise_professional", "concise_casual", "expanded_professional", "expanded_casual"] | None
    """How its drafts sound, or `null` when that is left to it."""
    actions: list[Literal["draft_reply", "forward_thread", "add_labels", "assign_thread", "mark_as_spam", "archive", "move_to_trash"]]
    """What it may do. It works once it has instructions and at least one action."""
    pausedUntil: str | None
    """When it goes on, once it has looked at all the emails it may in a day for this
    workspace. `null` while it can work.
    """


class InboxesCreateOutput(TypedDict):
    """What inboxes.create answers with."""

    object: Literal["inbox"]
    id: str
    """The id of the inbox."""
    address: str
    """The address it receives at and answers from."""
    name: str
    """What your team calls it. The address, until you name it."""
    fromName: str | None
    """The name readers see beside the address on mail from it, or `null`."""
    unread: int
    """How many threads of its Inbox folder are unread."""
    lastReceivedAt: str | None
    """When mail that is not spam last arrived, or `null` if none has."""
    createdAt: str
    """When the inbox was made."""
    updatedAt: str
    """When its settings, its labels or its agent last changed."""
    domainId: str | None
    """The id of the domain its address is on, or `null` once that domain is gone."""
    receiving: bool
    """Whether its mail arrives here. The MX record of its domain decides, or, with
    forwarding, the first email that came through.
    """
    receivingAddress: str | None
    """The address to forward your mail to while forwarding is on, or `null`."""
    blocked: list[str]
    """The senders whose new mail goes to Spam: addresses, and domains as
    `@example.com`.
    """
    drafts: int
    """How many drafts wait to be sent."""
    labels: list[InboxesCreateOutputLabels]
    """The labels its threads can have, oldest first."""
    agent: InboxesCreateOutputAgent
    """The agent of the inbox, which sorts new mail and drafts answers."""


InboxesListInput = EventsListInput
"""What inboxes.list takes."""


class InboxesListOutputData(TypedDict):
    object: Literal["inbox"]
    id: str
    """The id of the inbox."""
    address: str
    """The address it receives at and answers from."""
    name: str
    """What your team calls it. The address, until you name it."""
    fromName: str | None
    """The name readers see beside the address on mail from it, or `null`."""
    unread: int
    """How many threads of its Inbox folder are unread."""
    lastReceivedAt: str | None
    """When mail that is not spam last arrived, or `null` if none has."""
    createdAt: str
    """When the inbox was made."""
    updatedAt: str
    """When its settings, its labels or its agent last changed."""


class InboxesListOutput(TypedDict):
    """What inboxes.list answers with."""

    object: Literal["list"]
    data: list[InboxesListOutputData]
    """The items on this page."""
    total: int
    """How many items match in all, on every page together."""
    hasMore: bool
    """Whether more items follow this page."""


InboxesGetOutput = InboxesCreateOutput
"""What inboxes.get answers with."""


class InboxesUpdateInputAgent(TypedDict, total=False):
    """The agent that sorts new mail and drafts answers, a language model reached
    through OpenRouter in the hosted service. It sends nothing. What you leave out
    stays as it is.
    """

    instructions: str | None
    """What to do with new mail, in your own words, 4,000 characters at most. `null`
    turns the agent off.
    """
    tone: Literal["concise_professional", "concise_casual", "expanded_professional", "expanded_casual"] | None
    """How its drafts sound. `null` leaves that to it."""
    actions: list[Literal["draft_reply", "forward_thread", "add_labels", "assign_thread", "mark_as_spam", "archive", "move_to_trash"]]
    """Everything it may do. It never sends: an answer or a forward waits as a draft. An
    empty list turns it off.
    """


class InboxesUpdateInput(TypedDict, total=False):
    """What inboxes.update takes after the id."""

    name: str
    """What your team calls it, 64 characters at most."""
    fromName: str | None
    """The name readers see beside the address. `null` leaves only the address."""
    agent: InboxesUpdateInputAgent
    """The agent that sorts new mail and drafts answers, a language model reached
    through OpenRouter in the hosted service. It sends nothing. What you leave out
    stays as it is.
    """
    forwarding: bool
    """`true` gives it an address to forward your mail to, `receivingAddress`. `false`
    closes that address, and `true` later makes a new one.
    """
    block: list[str]
    """Senders to block: addresses, or a whole domain with its subdomains, as
    `@example.com`. Their new mail goes to Spam.
    """
    unblock: list[str]
    """Senders to let in again, written as they are in `blocked`."""


InboxesUpdateOutput = InboxesCreateOutput
"""What inboxes.update answers with."""


InboxesRemoveOutput = BroadcastsRemoveOutput
"""What inboxes.remove answers with."""


class LabelsCreateInput(TypedDict):
    """What labels.create takes after the id."""

    name: str
    """The name of the label, 64 characters at most. No two labels share one."""
    color: NotRequired[str]
    """Its colour, as a hex colour such as `#2563EB`. Without it one is picked."""


LabelsCreateOutput = InboxesCreateOutputLabels
"""What labels.create answers with."""


class LabelsUpdateInput(TypedDict, total=False):
    """What labels.update takes after the id."""

    label: Required[str]
    """The id of the label."""
    name: str
    """The new name."""
    color: str
    """The new colour, as a hex colour such as `#2563EB`."""


LabelsUpdateOutput = InboxesCreateOutputLabels
"""What labels.update answers with."""


class LabelsRemoveInput(TypedDict):
    """What labels.remove takes after the id."""

    label: str
    """The id of the label."""


LabelsRemoveOutput = BroadcastsRemoveOutput
"""What labels.remove answers with."""


class ThreadsListInput(TypedDict, total=False):
    """What threads.list takes."""

    q: str
    """Words to look for in the emails of a thread. `"two words"` is a phrase and
    `-word` leaves out. Also `from:`, `to:`, `cc:`, `bcc:`, `label:`, `in:inbox`,
    `is:unread`, `has:attachment`, `after:2026-12-01` and `before:2026-12-31`.
    """
    limit: int
    """How many items to return, from 1 to 100. Without it you get 25."""
    offset: int
    """How many items to skip. Use it with `limit` to read the next page."""
    after: str
    """The id of the last item you have. The answer starts with the item that follows
    it, which reads a long list without skipping or repeating when it changes
    meanwhile.
    """
    before: str
    """The id of the first item you have. The answer ends with the item just before it.
    Give this or `after`, not both.
    """
    inbox: str
    """Only threads of this inbox, by its id or its address."""
    folder: Literal["inbox", "archive", "sent", "spam", "trash"]
    """Only this folder. `sent` has every thread you wrote in. Without it you get
    `inbox`, or `inbox`, `archive` and `sent` once you search or filter by label or
    assignee.
    """
    label: str
    """Only threads with this label, by its id or its name."""
    status: Literal["read", "unread"]
    """Only threads that are `read`, or that are `unread`."""
    assignee: str
    """Only threads this member takes care of, by their id or address. `none` for those
    nobody does.
    """


class ThreadsListOutputDataLabels(TypedDict):
    id: str
    """The id of the label."""
    name: str
    """The name of the label."""
    color: str
    """Its colour, as a hex colour such as `#2563EB`."""


class ThreadsListOutputDataAssignee(TypedDict):
    id: str
    """The id of the member."""
    name: str
    """Their name."""
    email: str
    """Their address."""


ThreadsListOutputData = TypedDict(
    "ThreadsListOutputData",
    {
        "object": Literal["thread"],
        "id": str,
        "inboxId": str,
        "subject": str,
        "folder": Literal["inbox", "archive", "sent", "spam", "trash"],
        "read": bool,
        "labels": list[ThreadsListOutputDataLabels],
        "assignee": ThreadsListOutputDataAssignee | None,
        "from": str,
        "to": list[str],
        "cc": list[str],
        "bcc": list[str],
        "people": list[str],
        "snippet": str,
        "emails": int,
        "drafts": int,
        "hasAttachments": bool,
        "deletesAt": str | None,
        "createdAt": str,
        "activeAt": str,
        "matchedEmailId": str | None,
    },
)
"""`id`: The id of the thread.

`inboxId`: The id of the inbox it is in.

`subject`: The subject of its first email.

`folder`: Where it is: `inbox`, `archive`, `sent`, `spam` or `trash`.

`read`: Whether every email in it was read.

`labels`: The labels it has.

`assignee`: The member who takes care of it, or `null`.

`from`: Who sent its newest email, with their name when they gave one.

`to`: Who its newest email was sent to.

`cc`: Who got a copy of its newest email.

`bcc`: Who got a hidden copy of its newest email, if you sent it.

`people`: Everyone who wrote or was written to in it, apart from the inbox itself.

`snippet`: How its newest email begins.

`emails`: How many emails it holds.

`drafts`: How many drafts wait in it.

`hasAttachments`: Whether its newest email has files.

`deletesAt`: When it is deleted for good, 30 days after it went to the trash. `null`
anywhere else.

`createdAt`: When its first email was sent or arrived.

`activeAt`: When its newest email was sent or arrived.

`matchedEmailId`: The id of the newest email in it that your search matches. `null`
when you did not search its emails.
"""


class ThreadsListOutput(TypedDict):
    """What threads.list answers with."""

    object: Literal["list"]
    data: list[ThreadsListOutputData]
    """The items on this page."""
    total: int
    """How many items match in all, on every page together."""
    hasMore: bool
    """Whether more items follow this page."""


class ThreadsGetOutputNotes(TypedDict):
    object: Literal["note"]
    id: str
    """The id of the note."""
    threadId: str
    """The id of the thread it is on."""
    text: str
    """What it says."""
    author: str
    """Who wrote it: a member, or the API key that did."""
    createdAt: str
    """When it was written."""


class ThreadsGetOutputOpenDraftsAttachments(TypedDict):
    id: str
    """The id of the file."""
    filename: str
    """The name of the file."""
    mimeType: str | None
    """Its media type, or `null` when it is not known."""
    size: int | None
    """Its size in bytes, or `null`."""
    contentId: str | None
    """The id the HTML names it by as `cid:`, or `null` when it is not shown in place.
    """
    downloadUrl: str | None
    """A link that answers the file with no key, for an hour. `null` when it is not
    kept.
    """
    inlineUrl: str | None
    """A link that shows a kept PNG, JPEG, GIF or WebP file in place. `null` otherwise.
    """
    reason: str | None
    """Why a file that arrived is not kept, in words, such as a virus. `null` otherwise.
    """


class ThreadsGetOutputOpenDrafts(TypedDict):
    object: Literal["draft"]
    id: str
    """The id of the draft."""
    inboxId: str
    """The id of the inbox it is sent from."""
    threadId: str | None
    """The id of the thread it answers or forwards, or `null` when it starts a new one.
    """
    emailId: str | None
    """The id of the email it answers or forwards, or `null`."""
    kind: Literal["new", "reply", "forward"]
    """`new` for an email of its own, `reply` or `forward` for one in a thread."""
    to: list[str]
    """Who it goes to. Empty until you say."""
    cc: list[str]
    """Who gets a copy."""
    bcc: list[str]
    """Who gets a hidden copy."""
    subject: str
    """Its subject line. Empty until you write one."""
    snippet: str
    """How it begins."""
    source: Literal["api", "dashboard", "agent", "system"]
    """What wrote it: a person in the `dashboard`, a program over the `api`, or the
    `agent`.
    """
    author: str | None
    """Who wrote it, or `null` for the agent."""
    sentId: str | None
    """The id of the email it became, or `null` while it is not sent."""
    attachments: list[ThreadsGetOutputOpenDraftsAttachments]
    """The files it carries, each with a link when it is kept."""
    withFiles: bool | None
    """Whether the files of the email it forwards go along. `null` for anything but a
    forward.
    """
    createdAt: str
    """When it was started."""
    updatedAt: str
    """When it last changed."""
    text: str | None
    """Its text, or `null`."""
    html: str | None
    """Its HTML, or `null`."""


ThreadsGetOutput = TypedDict(
    "ThreadsGetOutput",
    {
        "object": Literal["thread"],
        "id": str,
        "inboxId": str,
        "subject": str,
        "folder": Literal["inbox", "archive", "sent", "spam", "trash"],
        "read": bool,
        "labels": list[ThreadsListOutputDataLabels],
        "assignee": ThreadsListOutputDataAssignee | None,
        "from": str,
        "to": list[str],
        "cc": list[str],
        "bcc": list[str],
        "people": list[str],
        "snippet": str,
        "emails": int,
        "drafts": int,
        "hasAttachments": bool,
        "deletesAt": str | None,
        "createdAt": str,
        "activeAt": str,
        "notes": list[ThreadsGetOutputNotes],
        "openDrafts": list[ThreadsGetOutputOpenDrafts],
    },
)
"""What threads.get answers with.

`id`: The id of the thread.

`inboxId`: The id of the inbox it is in.

`subject`: The subject of its first email.

`folder`: Where it is: `inbox`, `archive`, `sent`, `spam` or `trash`.

`read`: Whether every email in it was read.

`labels`: The labels it has.

`assignee`: The member who takes care of it, or `null`.

`from`: Who sent its newest email, with their name when they gave one.

`to`: Who its newest email was sent to.

`cc`: Who got a copy of its newest email.

`bcc`: Who got a hidden copy of its newest email, if you sent it.

`people`: Everyone who wrote or was written to in it, apart from the inbox itself.

`snippet`: How its newest email begins.

`emails`: How many emails it holds.

`drafts`: How many drafts wait in it.

`hasAttachments`: Whether its newest email has files.

`deletesAt`: When it is deleted for good, 30 days after it went to the trash. `null`
anywhere else.

`createdAt`: When its first email was sent or arrived.

`activeAt`: When its newest email was sent or arrived.

`notes`: What your team wrote on it for each other, oldest first. No reader ever sees
it.

`openDrafts`: Up to ten drafts that wait in it, newest first. `drafts` counts all of
them.
"""


class ThreadsEmailsInput(TypedDict, total=False):
    """What threads.emails takes after the id."""

    limit: int
    """How many emails to return, from 1 to 50. Without it you get 25."""
    offset: int
    """How many items to skip. Use it with `limit` to read the next page."""
    after: str
    """The id of the last item you have. The answer starts with the item that follows
    it, which reads a long list without skipping or repeating when it changes
    meanwhile.
    """
    before: str
    """The id of the first item you have. The answer ends with the item just before it.
    Give this or `after`, not both.
    """


ThreadsEmailsOutputData = TypedDict(
    "ThreadsEmailsOutputData",
    {
        "object": Literal["thread_email"],
        "id": str,
        "threadId": str,
        "direction": Literal["inbound", "outbound"],
        "from": str,
        "to": list[str],
        "cc": list[str],
        "bcc": list[str],
        "replyTo": list[str],
        "senderCheck": Literal["verified", "failed", "unknown"] | None,
        "newcomer": bool,
        "subject": str,
        "messageId": str | None,
        "read": bool,
        "source": Literal["api", "dashboard", "agent", "system"],
        "author": str | None,
        "mode": Literal["live", "test"],
        "attachments": list[ThreadsGetOutputOpenDraftsAttachments],
        "createdAt": str,
        "text": str | None,
        "html": str | None,
        "bodyReason": str | None,
        "status": Literal["queued", "sent", "delivered", "delayed", "bounced", "opened", "clicked", "complained", "failed", "scheduled", "canceled"] | None,
    },
)
"""`id`: The id of the email, which `inbound.get` or `emails.get` also answers to.

`threadId`: The id of the thread it is in.

`direction`: `inbound` for mail that arrived, `outbound` for mail sent from the
inbox.

`from`: Who sent it, with their name when they gave one.

`to`: Who it was sent to.

`cc`: Who got a copy.

`bcc`: Who got a hidden copy. Always empty for mail that arrived.

`replyTo`: Where answers to it go, when it says so.

`senderCheck`: Whether the address in `from` really sent it: `verified` when its
domain vouches for the email, `failed` when the email breaks the rules of that
domain, `unknown` when the domain says neither. `null` when nobody checked, and for
mail you sent.

`newcomer`: Whether it joined a thread its sender was not part of before. Anybody who
got an email of a thread can write into it.

`subject`: Its subject line.

`messageId`: Its `Message-ID` header, or `null` for sent mail whose header is not
known.

`read`: Whether it was read. Mail you send is.

`source`: What put it here: `system` for mail that arrived, `dashboard` or `api` for
mail a person or a program sent.

`author`: Who sent it from the inbox: a member, or an API key. `null` for mail that
arrived.

`mode`: `live`, or `test` for one that went only to test addresses and so reached
nobody.

`attachments`: Its files, each with a link when it is kept.

`createdAt`: When it was sent or arrived.

`text`: Its text, or `null`.

`html`: Its HTML, or `null`.

`bodyReason`: Why there is neither text nor HTML here, in words, or `null`.

`status`: How far an email you sent has got, such as `delivered`. `null` for mail
that arrived.
"""


class ThreadsEmailsOutput(TypedDict):
    """What threads.emails answers with."""

    object: Literal["list"]
    data: list[ThreadsEmailsOutputData]
    """The items on this page."""
    total: int
    """How many items match in all, on every page together."""
    hasMore: bool
    """Whether more items follow this page."""


class ThreadsReplyInput(TypedDict, total=False):
    """What threads.reply takes after the id."""

    email: str
    """The id of the email of the thread it is about. Without it, the newest one you
    received, or the newest one while you received none.
    """
    replyAll: bool
    """Answers everyone on the email, not only who wrote it."""
    cc: str | list[str]
    """Who gets a copy: one address, or a list."""
    bcc: str | list[str]
    """Who gets a copy without the others seeing: one address, or a list."""
    html: str
    """What you write, as HTML."""
    text: str
    """What you write, as plain text. With `html`, or alone."""
    headers: dict[str, str]
    """Extra headers for the message, by name. Up to 20, and not the ones that keep it
    in its thread.
    """
    subject: str
    """The subject line. Without it, the one of the thread after `Re:`."""
    attachments: list[EmailsSendInputAttachments]
    """Files to attach. Up to 10, and 10 MB together."""
    idempotencyKey: str
    """A key of your own. A repeat with the same key within a day answers with the first
    result and sends nothing.
    """


class ThreadsReplyOutputAttachments(TypedDict):
    id: str
    """The id of the file."""
    filename: str
    """The name of the file."""
    mimeType: str | None
    """Its media type, or `null` when it is not known."""
    size: int | None
    """Its size in bytes, or `null`."""
    contentId: str | None
    """The id the HTML names it by as `cid:`, or `null` when it is not shown in place.
    """


ThreadsReplyOutput = TypedDict(
    "ThreadsReplyOutput",
    {
        "object": Literal["thread_email"],
        "id": str,
        "threadId": str,
        "direction": Literal["inbound", "outbound"],
        "from": str,
        "to": list[str],
        "cc": list[str],
        "bcc": list[str],
        "replyTo": list[str],
        "senderCheck": Literal["verified", "failed", "unknown"] | None,
        "newcomer": bool,
        "subject": str,
        "messageId": str | None,
        "read": bool,
        "source": Literal["api", "dashboard", "agent", "system"],
        "author": str | None,
        "mode": Literal["live", "test"],
        "attachments": list[ThreadsReplyOutputAttachments],
        "createdAt": str,
    },
)
"""What threads.reply answers with.

`id`: The id of the email, which `inbound.get` or `emails.get` also answers to.

`threadId`: The id of the thread it is in.

`direction`: `inbound` for mail that arrived, `outbound` for mail sent from the
inbox.

`from`: Who sent it, with their name when they gave one.

`to`: Who it was sent to.

`cc`: Who got a copy.

`bcc`: Who got a hidden copy. Always empty for mail that arrived.

`replyTo`: Where answers to it go, when it says so.

`senderCheck`: Whether the address in `from` really sent it: `verified` when its
domain vouches for the email, `failed` when the email breaks the rules of that
domain, `unknown` when the domain says neither. `null` when nobody checked, and for
mail you sent.

`newcomer`: Whether it joined a thread its sender was not part of before. Anybody who
got an email of a thread can write into it.

`subject`: Its subject line.

`messageId`: Its `Message-ID` header, or `null` for sent mail whose header is not
known.

`read`: Whether it was read. Mail you send is.

`source`: What put it here: `system` for mail that arrived, `dashboard` or `api` for
mail a person or a program sent.

`author`: Who sent it from the inbox: a member, or an API key. `null` for mail that
arrived.

`mode`: `live`, or `test` for one that went only to test addresses and so reached
nobody.

`attachments`: Its files.

`createdAt`: When it was sent or arrived.
"""


class ThreadsForwardInput(TypedDict, total=False):
    """What threads.forward takes after the id."""

    email: str
    """The id of the email of the thread it is about. Without it, the newest one you
    received, or the newest one while you received none.
    """
    to: Required[str | list[str]]
    """Who it goes to: one address, or a list."""
    cc: str | list[str]
    """Who gets a copy: one address, or a list."""
    bcc: str | list[str]
    """Who gets a copy without the others seeing: one address, or a list."""
    html: str
    """What you write, as HTML."""
    text: str
    """What you write, as plain text. With `html`, or alone."""
    headers: dict[str, str]
    """Extra headers for the message, by name. Up to 20, and not the ones that keep it
    in its thread.
    """
    subject: str
    """The subject line. Without it, the one of the thread after `Fwd:`."""
    withFiles: bool
    """Whether the files of the email go along. They do unless you say `false`."""
    attachments: list[EmailsSendInputAttachments]
    """Files to attach. Up to 10, and 10 MB together."""
    idempotencyKey: str
    """A key of your own. A repeat with the same key within a day answers with the first
    result and sends nothing.
    """


ThreadsForwardOutput = ThreadsReplyOutput
"""What threads.forward answers with."""


class ThreadsUpdateInput(TypedDict, total=False):
    """What threads.update takes after the id."""

    folder: Literal["inbox", "archive", "spam", "trash"]
    """Where to move it. What is in the trash is deleted after 30 days."""
    read: bool
    """Marks every email in it as read, or as unread."""
    labels: list[str]
    """The labels it should have in place of those it has, by id or name."""
    addLabels: list[str]
    """Labels to add, by id or name."""
    removeLabels: list[str]
    """Labels to take off, by id or name."""
    assignee: str | None
    """The member who takes care of it, by their id or address. `null` for nobody."""


ThreadsUpdateOutput = TypedDict(
    "ThreadsUpdateOutput",
    {
        "object": Literal["thread"],
        "id": str,
        "inboxId": str,
        "subject": str,
        "folder": Literal["inbox", "archive", "sent", "spam", "trash"],
        "read": bool,
        "labels": list[ThreadsListOutputDataLabels],
        "assignee": ThreadsListOutputDataAssignee | None,
        "from": str,
        "to": list[str],
        "cc": list[str],
        "bcc": list[str],
        "people": list[str],
        "snippet": str,
        "emails": int,
        "drafts": int,
        "hasAttachments": bool,
        "deletesAt": str | None,
        "createdAt": str,
        "activeAt": str,
    },
)
"""What threads.update answers with.

`id`: The id of the thread.

`inboxId`: The id of the inbox it is in.

`subject`: The subject of its first email.

`folder`: Where it is: `inbox`, `archive`, `sent`, `spam` or `trash`.

`read`: Whether every email in it was read.

`labels`: The labels it has.

`assignee`: The member who takes care of it, or `null`.

`from`: Who sent its newest email, with their name when they gave one.

`to`: Who its newest email was sent to.

`cc`: Who got a copy of its newest email.

`bcc`: Who got a hidden copy of its newest email, if you sent it.

`people`: Everyone who wrote or was written to in it, apart from the inbox itself.

`snippet`: How its newest email begins.

`emails`: How many emails it holds.

`drafts`: How many drafts wait in it.

`hasAttachments`: Whether its newest email has files.

`deletesAt`: When it is deleted for good, 30 days after it went to the trash. `null`
anywhere else.

`createdAt`: When its first email was sent or arrived.

`activeAt`: When its newest email was sent or arrived.
"""


ThreadsRemoveOutput = BroadcastsRemoveOutput
"""What threads.remove answers with."""


class NotesCreateInput(TypedDict):
    """What notes.create takes after the id."""

    text: str
    """What to note, 10,000 characters at most."""


NotesCreateOutput = ThreadsGetOutputNotes
"""What notes.create answers with."""


class NotesRemoveInput(TypedDict):
    """What notes.remove takes after the id."""

    note: str
    """The id of the note."""


NotesRemoveOutput = BroadcastsRemoveOutput
"""What notes.remove answers with."""


class DraftsCreateInput(TypedDict, total=False):
    """What drafts.create takes."""

    inbox: str
    """The inbox it is sent from, by id or address. Needed for a new email, and known
    from `email` otherwise.
    """
    email: str
    """The id of the email of a thread that it answers or forwards."""
    kind: Literal["new", "reply", "forward"]
    """`reply` or `forward` when you give `email`, and `new` when you do not."""
    replyAll: bool
    """Makes a reply go to everyone on the email, not only to who wrote it."""
    to: str | list[str]
    """Who it goes to. A reply without it goes to who wrote the email."""
    cc: str | list[str]
    """Who gets a copy."""
    bcc: str | list[str]
    """Who gets a copy without the others seeing."""
    subject: str
    """The subject line. A reply or a forward without it keeps the one of the thread."""
    html: str
    """The text as HTML."""
    text: str
    """The text as plain text."""
    attachments: list[EmailsSendInputAttachments]
    """Files to keep with it. Up to 10, and 10 MB together."""
    withFiles: bool
    """For a forward: whether the files of the email go along. They do unless you say
    `false`.
    """
    idempotencyKey: str
    """A key of your own. A repeat with the same key within a day answers with the first
    result.
    """


DraftsCreateOutput = ThreadsGetOutputOpenDrafts
"""What drafts.create answers with."""


class DraftsListInput(TypedDict, total=False):
    """What drafts.list takes."""

    q: str
    """Text to search for. Only items that contain it are returned."""
    limit: int
    """How many items to return, from 1 to 100. Without it you get 25."""
    offset: int
    """How many items to skip. Use it with `limit` to read the next page."""
    after: str
    """The id of the last item you have. The answer starts with the item that follows
    it, which reads a long list without skipping or repeating when it changes
    meanwhile.
    """
    before: str
    """The id of the first item you have. The answer ends with the item just before it.
    Give this or `after`, not both.
    """
    inbox: str
    """Only drafts of this inbox, by its id or its address."""


class DraftsListOutputData(TypedDict):
    object: Literal["draft"]
    id: str
    """The id of the draft."""
    inboxId: str
    """The id of the inbox it is sent from."""
    threadId: str | None
    """The id of the thread it answers or forwards, or `null` when it starts a new one.
    """
    emailId: str | None
    """The id of the email it answers or forwards, or `null`."""
    kind: Literal["new", "reply", "forward"]
    """`new` for an email of its own, `reply` or `forward` for one in a thread."""
    to: list[str]
    """Who it goes to. Empty until you say."""
    cc: list[str]
    """Who gets a copy."""
    bcc: list[str]
    """Who gets a hidden copy."""
    subject: str
    """Its subject line. Empty until you write one."""
    snippet: str
    """How it begins."""
    source: Literal["api", "dashboard", "agent", "system"]
    """What wrote it: a person in the `dashboard`, a program over the `api`, or the
    `agent`.
    """
    author: str | None
    """Who wrote it, or `null` for the agent."""
    sentId: str | None
    """The id of the email it became, or `null` while it is not sent."""
    attachments: list[ThreadsReplyOutputAttachments]
    """The files it carries."""
    withFiles: bool | None
    """Whether the files of the email it forwards go along. `null` for anything but a
    forward.
    """
    createdAt: str
    """When it was started."""
    updatedAt: str
    """When it last changed."""


class DraftsListOutput(TypedDict):
    """What drafts.list answers with."""

    object: Literal["list"]
    data: list[DraftsListOutputData]
    """The items on this page."""
    total: int
    """How many items match in all, on every page together."""
    hasMore: bool
    """Whether more items follow this page."""


DraftsGetOutput = ThreadsGetOutputOpenDrafts
"""What drafts.get answers with."""


class DraftsUpdateInputAttachments1(TypedDict):
    id: str
    """The id of a file it has."""


class DraftsUpdateInput(TypedDict, total=False):
    """What drafts.update takes after the id."""

    to: str | list[str]
    """Who it goes to, in place of who it went to."""
    cc: str | list[str]
    """Who gets a copy."""
    bcc: str | list[str]
    """Who gets a copy without the others seeing."""
    subject: str
    """The subject line."""
    html: str | None
    """The text as HTML. `html` and `text` replace each other: give both to keep both.
    """
    text: str | None
    """The text as plain text."""
    attachments: list[DraftsUpdateInputAttachments1 | EmailsSendInputAttachments]
    """All the files it should have: `{ "id": "file_01" }` keeps one it has, and a new
    one is given like any attachment.
    """
    withFiles: bool
    """For a forward: whether the files of the email go along. They do unless you say
    `false`.
    """
    updatedAt: str
    """The `updatedAt` of the draft as you read it. When somebody changed the draft
    since, nothing happens and you get `draft_changed`.
    """


DraftsUpdateOutput = ThreadsGetOutputOpenDrafts
"""What drafts.update answers with."""


DraftsRemoveOutput = BroadcastsRemoveOutput
"""What drafts.remove answers with."""


class DraftsSendInput(TypedDict, total=False):
    """What drafts.send takes after the id."""

    headers: dict[str, str]
    """Extra headers for the message, by name. Up to 20, and not the ones that keep it
    in its thread.
    """
    updatedAt: str
    """The `updatedAt` of the draft as you read it. When somebody changed the draft
    since, nothing happens and you get `draft_changed`.
    """
    idempotencyKey: str
    """A key of your own. A repeat with the same key within a day answers with the first
    result.
    """


DraftsSendOutput = ThreadsReplyOutput
"""What drafts.send answers with."""


LogsListInput = TypedDict(
    "LogsListInput",
    {
        "q": str,
        "limit": int,
        "offset": int,
        "after": str,
        "before": str,
        "range": Literal["today", "week", "month", "year", "all", "custom"],
        "from": str,
        "to": str,
        "method": Literal["GET", "POST", "PUT", "PATCH", "DELETE"],
        "outcome": Literal["success", "client_error", "server_error"],
        "keyId": str,
        "resourceId": str,
        "tool": str,
    },
    total=False,
)
"""What logs.list takes.

`q`: Text to search for. Only items that contain it are returned.

`limit`: How many items to return, from 1 to 100. Without it you get 25.

`offset`: How many items to skip. Use it with `limit` to read the next page.

`after`: The id of the last item you have. The answer starts with the item that
follows it, which reads a long list without skipping or repeating when it changes
meanwhile.

`before`: The id of the first item you have. The answer ends with the item just
before it. Give this or `after`, not both.

`range`: The period to look at, up to now: `today` is this hour and the 23 before it,
and `week`, `month` and `year` are the last 7, 30 and 365 days in UTC, counting
today. `custom` runs from `from` to `to`, and `all` or no value has no limit in time.

`from`: The first day of a `custom` period, as a date such as `2026-11-01`.

`to`: The last day of a `custom` period, as a date such as `2026-11-30`.

`method`: Only requests with this HTTP verb.

`outcome`: Only requests that ended this way: `success`, `client_error` or
`server_error`.

`keyId`: Only requests made with this API key.

`resourceId`: Only requests that made or changed the thing with this id, such as an
email.

`tool`: Only MCP requests that called this tool.
"""


class LogsListOutputDataError(TypedDict):
    type: str
    """The kind of error, as in the answer."""
    code: str
    """The code of the error, as in the answer."""
    message: str
    """What the answer said was wrong."""


class LogsListOutputDataResource(TypedDict):
    object: str
    """The kind of thing, such as `email` or `domain`."""
    id: str
    """Its id."""


class LogsListOutputData(TypedDict):
    object: Literal["log"]
    id: str
    """The id of the log entry."""
    method: Literal["GET", "POST", "PUT", "PATCH", "DELETE"]
    """The HTTP verb of the request."""
    path: str
    """The path that was asked for."""
    status: int
    """The HTTP status of the answer."""
    outcome: Literal["success", "client_error", "server_error"]
    """`success` for a 2xx answer, `client_error` for 4xx, `server_error` for 5xx."""
    durationMs: float
    """How long the request took, in milliseconds."""
    keyId: str | None
    """The id of the API key that made it, or `null`."""
    mode: Literal["live", "test"]
    """`test` when a test key made the request, otherwise `live`."""
    userAgent: str
    """What the client called itself."""
    requestId: str
    """The id the answer carried in its request id header. Empty on an older entry."""
    error: LogsListOutputDataError | None
    """Why the request failed, or `null` when it did not."""
    resource: LogsListOutputDataResource | None
    """What a request that changed something made or changed, or `null`."""
    tool: str | None
    """The tool an MCP request called, such as `emails_send`, or `null`."""
    createdAt: str
    """When the request was made."""


class LogsListOutput(TypedDict):
    """What logs.list answers with."""

    object: Literal["list"]
    data: list[LogsListOutputData]
    """The items on this page."""
    total: int
    """How many items match in all, on every page together."""
    hasMore: bool
    """Whether more items follow this page."""


LogsGetOutput = LogsListOutputData
"""What logs.get answers with."""


class WorkspaceGetOutputPlanNext(TypedDict):
    id: str
    """The id of the plan it moves to."""
    name: str
    """The name of that plan."""
    interval: Literal["month", "year"]
    """How that plan is paid: by the `month` or by the `year`."""
    startsAt: str
    """When that plan starts."""


class WorkspaceGetOutputPlanOnHold(TypedDict):
    id: str
    """The id of the plan on hold."""
    name: str
    """The name of that plan."""


class WorkspaceGetOutputPlan(TypedDict):
    """The plan the workspace is on."""

    id: str
    """The id of the plan: `free`, `starter`, `pro` or `max`, `self_hosted` on a server
    a team hosts itself, or `none` while a workspace that has to be paid for waits
    for its plan and can do nothing.
    """
    name: str
    """The name of the plan."""
    renewsAt: str
    """When the counts of the current month start again."""
    interval: Literal["month", "year"] | None
    """How the plan is paid: by the `month` or by the `year`. `null` when nobody pays
    for it.
    """
    paidUntil: str | None
    """Until when the plan is paid for, or `null`."""
    endsAt: str | None
    """When the plan ends, once it is cancelled. `null` while it renews by itself."""
    next: WorkspaceGetOutputPlanNext | None
    """The plan the workspace moves to when the paid period ends, after somebody chose a
    smaller one. `null` when no move is planned.
    """
    onHold: WorkspaceGetOutputPlanOnHold | None
    """The paid plan that is on hold, because a payment did not go through or the
    subscription is paused. It comes back once that is settled. `null` when nothing
    is on hold.
    """
    owes: bool
    """Whether an invoice for emails past the limit is unpaid. Until it is paid, sending
    stops at the limit and no plan can be bought.
    """
    extraEmailCents: float | None
    """What every 1,000 emails past the limit cost now, in cents of a US dollar, counted
    email by email. `null` when sending stops at the limit and nothing is charged
    past it. Where a ceiling is set, `extra.limit` says how many such emails a month
    may have.
    """
    stopsAtLimit: bool
    """Whether sending stops when the emails of the month are used up. When it does not,
    `extraEmailCents` says what the emails past the limit cost, and sending still
    stops once the month has as many of them as `extra.limit` allows, where a ceiling
    is set.
    """


class WorkspaceGetOutputLimits(TypedDict):
    id: str
    """Which limit this is, such as `domains` or `members`."""
    used: float
    """How much of it is used: emails and requests this month, everything else as it
    stands now.
    """
    limit: float
    """How much the plan allows."""


class WorkspaceGetOutputUsage(TypedDict):
    id: str
    """What is counted, such as `transactional` or `contacts`."""
    used: float
    """How much of it is used: emails and requests this month, everything else as it
    stands now.
    """


class WorkspaceGetOutputExtra(TypedDict):
    """What this month has used beyond the plan. Zero on a plan that stops at its
    limits.
    """

    emails: int
    """How many emails went past the limits of the plan this month."""
    cents: int
    """What they cost so far, in cents of a US dollar."""
    limit: int | None
    """The most emails past the limits of the plan that a calendar month may have, both
    kinds together, as a person set it under Billing in the dashboard. Sending stops
    there until the count starts again. `0` stops it at the limits of the plan, and
    `null` means that no ceiling is set. It holds while the workspace pays for a
    plan, and is kept when a plan ends.
    """


class WorkspaceGetOutputViewer(TypedDict):
    """Who is asking."""

    name: str
    """The name of the person, or of the API key."""
    email: str
    """The address of the person. Empty for an API key."""
    image: str | None
    """The address of their picture, or `null`."""
    kind: Literal["session", "key", "demo"]
    """How the request was signed: `session` for a signed-in person, `key` for an API
    key.
    """
    role: Literal["owner", "admin", "member", "viewer"] | None
    """Their role in the workspace, or `null` for an API key."""


class WorkspaceGetOutputServices(TypedDict):
    id: Literal["api", "sending", "receiving", "webhooks", "payments", "assistant", "images"]
    """The part: `api`, `sending`, `receiving`, `webhooks`, `payments`, `assistant` or
    `images`, the storage that keeps copies of your images.
    """
    state: Literal["ok", "off", "degraded", "down"]
    """`ok` when it works, `off` when it is not connected, `degraded` or `down` when it
    fails.
    """


class WorkspaceGetOutputUnsubscribePage(TypedDict):
    """How the unsubscribe page of the workspace looks."""

    title: str
    """The heading of the page a reader sees once they are unsubscribed."""
    message: str
    """The sentence under the heading. Empty for none."""
    button: str
    """The words on the button that subscribes the reader again, under the heading.
    Empty for no button.
    """
    accent: str
    """The colour of the buttons and of the reason a reader picks, as a hex colour such
    as `#111111`.
    """
    askReason: bool
    """Whether the page asks why the reader unsubscribed. Their answer is kept on the
    contact as `unsubscribeReason`.
    """
    showLogo: bool
    """Whether every page behind the link shows the picture and the name of the
    workspace at the top.
    """


class WorkspaceGetOutput(TypedDict):
    """What workspace.get answers with."""

    object: Literal["workspace"]
    id: str
    """The id of the workspace."""
    name: str
    """The name of the workspace."""
    slug: str
    """The name in lowercase letters, digits and dashes."""
    image: str | None
    """The address of the picture of the workspace, or `null` when it has none."""
    named: bool
    """`false` while the workspace still has the name it was given when its owner first
    signed in. The dashboard asks the owner for a name then. An update that sends a
    name makes it `true`.
    """
    plan: WorkspaceGetOutputPlan
    """The plan the workspace is on."""
    limits: list[WorkspaceGetOutputLimits]
    """Every limit of the plan, with how much of it is used."""
    usage: list[WorkspaceGetOutputUsage]
    """Everything that is counted, whether the plan limits it or not."""
    extra: WorkspaceGetOutputExtra
    """What this month has used beyond the plan. Zero on a plan that stops at its
    limits.
    """
    viewer: WorkspaceGetOutputViewer
    """Who is asking."""
    storage: Literal["memory", "d1"]
    """Where the data is kept: `d1` for the database, `memory` when nothing outlives a
    restart.
    """
    services: list[WorkspaceGetOutputServices]
    """What the API is connected to, and whether each part works."""
    unsubscribePage: WorkspaceGetOutputUnsubscribePage
    """How the unsubscribe page of the workspace looks."""
    billingEmail: str
    """Where invoices and billing notices are sent."""
    replyTo: str
    """The address replies go to when a message names none and its template has none.
    Empty for none.
    """
    hostImages: bool
    """Always `true`: a copy is kept of every image and font of your templates and
    broadcasts, and outgoing mail links only the copy. Copies are made while the
    `images` service is `ok`.
    """
    createdAt: str
    """When the workspace was made."""


class WorkspaceUpdateInputUnsubscribePage(TypedDict):
    """How the unsubscribe page should look. Send every field of it."""

    title: str
    """The heading of the page a reader sees once they are unsubscribed."""
    message: str
    """The sentence under the heading. Empty for none."""
    button: str
    """The words on the button that subscribes the reader again, under the heading.
    Empty for no button.
    """
    accent: str
    """The colour of the buttons and of the reason a reader picks, as a hex colour such
    as `#111111`.
    """
    askReason: bool
    """Whether the page asks why the reader unsubscribed. Their answer is kept on the
    contact as `unsubscribeReason`.
    """
    showLogo: bool
    """Whether every page behind the link shows the picture and the name of the
    workspace at the top.
    """


class WorkspaceUpdateInput(TypedDict, total=False):
    """What workspace.update takes."""

    name: str
    """A new name for the workspace."""
    image: str | None
    """A new picture for the workspace: the content of a square WebP file in base64, at
    most 256 by 256 pixels and 64 KB. `null` removes the picture.
    """
    unsubscribePage: WorkspaceUpdateInputUnsubscribePage
    """How the unsubscribe page should look. Send every field of it."""
    billingEmail: str
    """Where invoices and billing notices should go."""
    replyTo: Literal[""] | str
    """The address replies go to when a message names none and its template has none:
    every email, broadcast and automation step of the workspace. Empty to have none.
    """
    hostImages: bool
    """Kept so that programs written before 2026-12-12 still work, and it changes
    nothing: every image and font of your templates and broadcasts is copied, and
    mail links only the copy.
    """


WorkspaceUpdateOutput = WorkspaceGetOutput
"""What workspace.update answers with."""


class MembersInviteInput(TypedDict, total=False):
    """What members.invite takes."""

    email: Required[str]
    """The address to invite."""
    name: str
    """The name of the person, shown until they sign in."""
    role: Literal["admin", "member", "viewer"]
    """What they may do: `admin`, `member` or `viewer`. Without it they join as a
    member.
    """


class MembersInviteOutput(TypedDict):
    """What members.invite answers with."""

    object: Literal["member"]
    id: str
    """The id of the member."""
    name: str
    """The name of the person."""
    email: str
    """The address of the person."""
    role: Literal["owner", "admin", "member", "viewer"]
    """What the member may do: `owner`, `admin`, `member` or `viewer`."""
    status: Literal["active", "invited"]
    """`invited` until the person signs in within 7 days of the invitation, `active`
    after that.
    """
    invitedBy: str
    """The name of who invited them."""
    invitedAt: str | None
    """When the invitation was sent, or `null` for the person who made the workspace."""
    lastActiveAt: str | None
    """When the member last used the workspace, or `null`."""
    invitationUrl: str | None
    """A link that lets an invited person choose a password and join without an emailed
    code, or `null`. Only the owner of a server a team hosts itself is given it,
    signed in, while the invitation is waiting.
    """
    createdAt: str
    """When the member was added."""


class MembersListInput(TypedDict, total=False):
    """What members.list takes."""

    q: str
    """Text to search for. Only items that contain it are returned."""
    limit: int
    """How many items to return, from 1 to 100. Without it you get 25."""
    offset: int
    """How many items to skip. Use it with `limit` to read the next page."""
    after: str
    """The id of the last item you have. The answer starts with the item that follows
    it, which reads a long list without skipping or repeating when it changes
    meanwhile.
    """
    before: str
    """The id of the first item you have. The answer ends with the item just before it.
    Give this or `after`, not both.
    """
    role: Literal["owner", "admin", "member", "viewer"]
    """Only members with this role."""
    status: Literal["active", "invited"]
    """Only members in this state: `active` or `invited`."""


class MembersListOutput(TypedDict):
    """What members.list answers with."""

    object: Literal["list"]
    data: list[MembersInviteOutput]
    """The items on this page."""
    total: int
    """How many items match in all, on every page together."""
    hasMore: bool
    """Whether more items follow this page."""


class MembersUpdateInput(TypedDict, total=False):
    """What members.update takes after the id."""

    role: Literal["admin", "member", "viewer"]
    """A new role: `admin`, `member` or `viewer`."""
    resend: bool
    """Send the invitation again, which gives the person 7 days from now to join. Only
    for someone who has not joined yet.
    """


MembersUpdateOutput = MembersInviteOutput
"""What members.update answers with."""


MembersRemoveOutput = BroadcastsRemoveOutput
"""What members.remove answers with."""


class ServerGetOutputLimits(TypedDict):
    id: str
    """Which limit this is: `transactional`, `marketing`, `contacts`, `domains` or
    `members`.
    """
    limit: int | None
    """How much each workspace may use, or `null` where there is no limit."""


class ServerGetOutput(TypedDict):
    """What server.get answers with."""

    object: Literal["server"]
    selfHosted: bool
    """Whether a team hosts this server itself. `false` where the product is hosted for
    you, and nothing here can be changed there.
    """
    owner: bool
    """Whether the signed-in person asking owns the server. `false` for an API key."""
    signUps: Literal["open", "closed"]
    """`open` when anybody who reaches the address may make an account, `closed` when
    people come in by invitation only.
    """
    limits: list[ServerGetOutputLimits]
    """What each workspace on the server may use, one entry for every limit that can be
    set. Empty where the product is hosted for you: a workspace takes its limits from
    its plan there.
    """


class ServerInspectOutputSmtp(TypedDict):
    host: str
    """The name a program connects to for SMTP: the host of the server's address."""
    port: int | None
    """The port that speaks TLS from the first byte, or `null` when it is off."""
    plainHost: str | None
    """The address the port without TLS listens on, or `null` when it is off. It takes a
    sign-in only from this machine and from trusted proxies.
    """
    plainPort: int | None
    """The port without TLS, or `null` when it is off."""


class ServerInspectOutput(TypedDict):
    """What server.inspect answers with."""

    object: Literal["server_sending"]
    way: Literal["platform", "engine", "openemail", "cloudflare", "ses"] | None
    """What the owner chose in the dashboard: `platform` for Nextmail, `engine` for the
    engine on this server, `openemail` for OpenEmail, `cloudflare` for Cloudflare
    Email or `ses` for Amazon SES. `null` while nothing was chosen there, and the
    settings the server started with decide.
    """
    running: Literal["platform", "engine", "openemail", "cloudflare", "ses"] | None
    """How the server sends right now, or `null` while it cannot send. On our cloud it
    is `platform` while Nextmail is connected.
    """
    key: bool
    """Whether an API key of Nextmail is saved. The key is never returned."""
    openEmailKey: bool
    """Whether an account API key of OpenEmail is saved. The key is never returned."""
    cloudflareToken: bool
    """Whether an API token of Cloudflare is saved. The token is never returned."""
    amazonSesKey: bool
    """Whether an access key for Amazon SES is saved. The key is never returned."""
    amazonSesRegion: str | None
    """The AWS Region the server sends from through Amazon SES, or while it sends
    another way the Region of the access key that is saved. `null` when there is
    neither.
    """
    tracking: bool
    """Whether opens and clicks are counted. OpenEmail and Cloudflare Email count
    neither, so the server counts them itself, which takes an address anybody can
    open over https. It is `false` without one, and while the server cannot send.
    """
    engine: bool
    """Whether the engine is installed on this server, so that it can be chosen."""
    domains: int | None
    """How many domains the workspaces of this server have. A domain is registered with
    one way of sending, so the way can change only while this is 0. It counts every
    workspace, so only the owner of the server is told: anybody else, and every
    caller on our cloud, gets `null`.
    """
    smtp: ServerInspectOutputSmtp | None
    """Where the server takes email over SMTP, with an API key as the password, or
    `null` while SMTP is off. Only a server a team hosts itself has it.
    """


class AccountGetOutputUser(TypedDict):
    id: str
    """The id of the person."""
    name: str
    """The name of the person."""
    email: str
    """The address of the person."""
    image: str | None
    """The address of their picture, or `null`."""


class AccountGetOutputWorkspaces(TypedDict):
    id: str
    """The id of the workspace."""
    name: str
    """The name of the workspace."""
    image: str | None
    """The address of the picture of the workspace, or `null` when it has none."""
    plan: str
    """The id of the plan the workspace is on: `free`, `starter`, `pro` or `max`,
    `self_hosted` on a server a team hosts itself, or `none` while a workspace that
    has to be paid for waits for its plan.
    """
    role: Literal["owner", "admin", "member", "viewer"] | None
    """The role of the person there, or `null` for an API key."""
    current: bool
    """Whether this is the workspace the request acts in."""


class AccountGetOutput(TypedDict):
    """What account.get answers with."""

    object: Literal["account"]
    kind: Literal["session", "key", "demo"]
    """How the request was signed: `session` for a signed-in person, `key` for an API
    key.
    """
    user: AccountGetOutputUser | None
    """The signed-in person, or `null` when an API key is asking."""
    workspaces: list[AccountGetOutputWorkspaces]
    """The workspaces this credential can act in."""


class MethodsListInput(TypedDict, total=False):
    """What methods.list takes."""

    namespace: Literal["emails", "broadcasts", "audiences", "templates", "automations", "metrics", "domains", "apiKeys", "webhooks", "logs", "workspace", "members", "methods", "account", "inbound", "contacts", "billing", "ask", "suppressions", "runs", "events", "imports", "topics", "contactProperties", "images", "server", "inboxes", "labels", "threads", "drafts", "notes"]
    """Only the methods of this group."""


class MethodsListOutputDataHttp(TypedDict):
    """How to call it over HTTP."""

    method: Literal["GET", "POST", "PUT", "PATCH", "DELETE"]
    """The HTTP verb."""
    path: str
    """The path, with each value to fill in written in braces, such as `{id}` or
    `{automationId}`.
    """


class MethodsListOutputData(TypedDict):
    object: Literal["method"]
    name: str
    """The name of the method, such as `emails.send`."""
    namespace: Literal["emails", "broadcasts", "audiences", "templates", "automations", "metrics", "domains", "apiKeys", "webhooks", "logs", "workspace", "members", "methods", "account", "inbound", "contacts", "billing", "ask", "suppressions", "runs", "events", "imports", "topics", "contactProperties", "images", "server", "inboxes", "labels", "threads", "drafts", "notes"]
    """The group the method belongs to."""
    call: Literal["send", "create", "get", "list", "update", "remove", "verify", "publish", "pause", "resume", "invite", "test", "deliveries", "redeliver", "plans", "checkout", "portal", "close", "invoices", "batch", "cancel", "retry", "chats", "chat", "save", "forget", "duplicate", "enroll", "versions", "version", "starters", "starter", "restore", "backfill", "inspect", "render", "edit", "join", "leave", "add", "upload", "attachments", "attachment", "connections", "connect", "disconnect", "claim", "dns", "decline", "emails", "reply", "forward", "write"]
    """What the method does within its group."""
    kind: Literal["query", "mutation"]
    """`query` for a method that only reads and is called with GET, `mutation` for every
    other method.
    """
    title: str
    """The method in a few words."""
    description: str
    """What the method does."""
    ask: str
    """A sentence a person could say to the assistant to have it use this method. The
    assistant uses only the methods that have a `tool`.
    """
    effect: Literal["read", "write", "send", "destroy"]
    """What it does to your data: `read`, `write`, `send` or `destroy`."""
    scope: Literal["emails:send", "emails:read", "emails:write", "broadcasts:read", "broadcasts:write", "audiences:read", "audiences:write", "templates:read", "templates:write", "automations:read", "automations:write", "metrics:read", "domains:read", "domains:write", "api_keys:read", "api_keys:write", "webhooks:read", "webhooks:write", "logs:read", "workspace:read", "workspace:write", "methods:read", "account:read", "suppressions:read", "suppressions:write", "events:read", "events:write", "imports:read", "imports:write", "images:read", "images:write"]
    """The permission the caller needs. A method that answers a signed-in person only
    says so in its description, and no key can call it.
    """
    alsoNeeds: Literal["emails:send", "emails:read", "emails:write", "broadcasts:read", "broadcasts:write", "audiences:read", "audiences:write", "templates:read", "templates:write", "automations:read", "automations:write", "metrics:read", "domains:read", "domains:write", "api_keys:read", "api_keys:write", "webhooks:read", "webhooks:write", "logs:read", "workspace:read", "workspace:write", "methods:read", "account:read", "suppressions:read", "suppressions:write", "events:read", "events:write", "imports:read", "imports:write", "images:read", "images:write"] | None
    """A second permission the caller needs, or `null`."""
    http: MethodsListOutputDataHttp
    """How to call it over HTTP."""
    tool: str | None
    """The name of the same method as an MCP tool, or null for the few that are not
    tools.
    """
    sample: dict[str, Any]
    """An input that works, to start from."""


class MethodsListOutput(TypedDict):
    """What methods.list answers with."""

    object: Literal["list"]
    data: list[MethodsListOutputData]
    """The items on this page."""
    total: int
    """How many items match in all, on every page together."""
    hasMore: bool
    """Whether more items follow this page."""


class DraftsWriteInput(TypedDict, total=False):
    """What drafts.write takes."""

    inbox: str
    """The inbox a new email is sent from, by its id or its address."""
    email: str
    """The id of the email of a thread that it answers, in place of `inbox`."""
    prompt: Required[str]
    """What the email should say, in your own words, 2,000 characters at most."""
    text: str
    """What you have so far, to change or go on with. 10,000 characters at most."""


class DraftsWriteOutput(TypedDict):
    """What drafts.write answers with."""

    object: Literal["draft_text"]
    subject: str | None
    """A subject line for a new email. `null` for an answer, which keeps the one of its
    thread.
    """
    text: str
    """The text of the email, as plain text."""


class AskSendInputMessagesFiles(TypedDict):
    name: str
    """The name of the file, such as `contacts.csv`. The model is shown it."""
    type: NotRequired[str]
    """The media type of the file, such as `text/csv` or `image/png`. Without it, or
    when it is not a type the assistant reads, the type is taken from the end of the
    name.
    """
    content: str
    """The file, encoded as Base64."""


class AskSendInputMessages(TypedDict):
    role: Literal["user", "assistant"]
    """Who said it: `user` or `assistant`."""
    text: str
    """What was said."""
    files: NotRequired[list[AskSendInputMessagesFiles]]
    """Files that go with the question, on the last message only: text files in UTF-8
    (plain text, CSV, JSON, Markdown, HTML, `.eml`) of up to 1 MB, PNG, JPEG, WebP or
    GIF images of up to 3 MB, and PDFs with text and Excel spreadsheets (`.xlsx`) of
    up to 3 MB, read as their text, 6 MB together. They are read for this question
    and not kept.
    """


class AskSendInputRun(TypedDict, total=False):
    """A change the assistant proposed and the person confirmed. With it the change is
    made and no model is asked.
    """

    call: Required[str]
    """The name of the method to run, such as `domains.create`."""
    input: dict[str, Any]
    """The input for that method. Leave it out when you send `batch`."""
    batch: list[dict[str, Any]]
    """The inputs of a batch the assistant proposed, in its order, in place of `input`.
    The method is run once for each, and the answer says which were refused.
    """


class AskSendInput(TypedDict, total=False):
    """What ask.send takes."""

    messages: Required[list[AskSendInputMessages]]
    """The conversation so far, oldest first. The last message is the question."""
    page: str
    """The screen the person is on, so the answer can be about it."""
    run: AskSendInputRun
    """A change the assistant proposed and the person confirmed. With it the change is
    made and no model is asked.
    """


class AskSendOutputSteps(TypedDict):
    call: str
    """The method that was run."""
    title: str
    """The method in a few words."""
    ok: bool
    """Whether it worked."""


class AskSendOutputProposal(TypedDict):
    call: str
    """The method the assistant wants to run."""
    title: str
    """The method in a few words."""
    description: str
    """What running it would do."""
    effect: Literal["read", "write", "send", "destroy"]
    """What it does to your data: `write`, `send` or `destroy`."""
    input: dict[str, Any]
    """The input it would be run with."""
    shown: NotRequired[dict[str, Any]]
    """What the input alone does not say, for a change that sends or deletes by an id:
    who an email goes to, its subject and its text, or what would be deleted. Show it
    to the person beside `input` before they confirm.
    """
    batch: NotRequired[list[dict[str, Any]]]
    """Only in the answer to a question that carried files, when the assistant wants the
    same change for several rows of a file: every input, in order, up to 50. `input`
    is then the first. Confirm it by sending them back as `run.batch`.
    """


class AskSendOutput(TypedDict):
    """What ask.send answers with."""

    object: Literal["ask_answer"]
    text: str
    """The answer, as plain text."""
    steps: list[AskSendOutputSteps]
    """The methods that were run to find the answer."""
    proposal: AskSendOutputProposal | None
    """A change the assistant wants to make and is waiting for a yes on, or `null`."""
    result: dict[str, Any] | None
    """What a confirmed change returned, or `null`. For a batch, a list with what each
    input returned or why it was refused, and how many were done.
    """
