"""The resources of the API and the client that holds them.

Generated from the API's list of methods. Do not edit it by hand.
"""

from __future__ import annotations

from functools import cached_property
from typing import TYPE_CHECKING

from ._client import Client, Resource

if TYPE_CHECKING:
    from .types import (
        AccountGetOutput,
        ApiKeysCreateInput,
        ApiKeysCreateOutput,
        ApiKeysEnrollInput,
        ApiKeysEnrollOutput,
        ApiKeysListInput,
        ApiKeysListOutput,
        ApiKeysRemoveOutput,
        AskSendInput,
        AskSendOutput,
        AudiencesCreateInput,
        AudiencesCreateOutput,
        AudiencesGetOutput,
        AudiencesJoinInput,
        AudiencesJoinOutput,
        AudiencesLeaveInput,
        AudiencesLeaveOutput,
        AudiencesListInput,
        AudiencesListOutput,
        AudiencesRemoveOutput,
        AudiencesUpdateInput,
        AudiencesUpdateOutput,
        AutomationsBackfillOutput,
        AutomationsCreateInput,
        AutomationsCreateOutput,
        AutomationsDuplicateInput,
        AutomationsDuplicateOutput,
        AutomationsEnrollInput,
        AutomationsEnrollOutput,
        AutomationsGetOutput,
        AutomationsListInput,
        AutomationsListOutput,
        AutomationsPauseInput,
        AutomationsPauseOutput,
        AutomationsPublishOutput,
        AutomationsRemoveOutput,
        AutomationsRestoreInput,
        AutomationsRestoreOutput,
        AutomationsResumeOutput,
        AutomationsTestInput,
        AutomationsTestOutput,
        AutomationsUpdateInput,
        AutomationsUpdateOutput,
        AutomationsVersionInput,
        AutomationsVersionOutput,
        AutomationsVersionsInput,
        AutomationsVersionsOutput,
        BillingCheckoutInput,
        BillingCheckoutOutput,
        BillingInvoicesOutput,
        BillingPlansOutput,
        BillingPortalOutput,
        BroadcastsCreateInput,
        BroadcastsCreateOutput,
        BroadcastsDuplicateInput,
        BroadcastsDuplicateOutput,
        BroadcastsEditInput,
        BroadcastsEditOutput,
        BroadcastsGetOutput,
        BroadcastsListInput,
        BroadcastsListOutput,
        BroadcastsRemoveOutput,
        BroadcastsSendInput,
        BroadcastsSendOutput,
        BroadcastsTestInput,
        BroadcastsTestOutput,
        BroadcastsUpdateInput,
        BroadcastsUpdateOutput,
        ContactPropertiesCreateInput,
        ContactPropertiesCreateOutput,
        ContactPropertiesGetOutput,
        ContactPropertiesListInput,
        ContactPropertiesListOutput,
        ContactPropertiesRemoveOutput,
        ContactPropertiesUpdateInput,
        ContactPropertiesUpdateOutput,
        ContactsCreateInput,
        ContactsCreateOutput,
        ContactsGetOutput,
        ContactsListInput,
        ContactsListOutput,
        ContactsRemoveOutput,
        ContactsUpdateInput,
        ContactsUpdateOutput,
        DomainsConnectOutput,
        DomainsConnectionsOutput,
        DomainsCreateInput,
        DomainsCreateOutput,
        DomainsDisconnectOutput,
        DomainsDnsOutput,
        DomainsGetOutput,
        DomainsListInput,
        DomainsListOutput,
        DomainsPublishInput,
        DomainsPublishOutput,
        DomainsRemoveOutput,
        DomainsUpdateInput,
        DomainsUpdateOutput,
        DomainsVerifyOutput,
        DraftsCreateInput,
        DraftsCreateOutput,
        DraftsGetOutput,
        DraftsListInput,
        DraftsListOutput,
        DraftsRemoveOutput,
        DraftsSendInput,
        DraftsSendOutput,
        DraftsUpdateInput,
        DraftsUpdateOutput,
        DraftsWriteInput,
        DraftsWriteOutput,
        EmailsBatchInput,
        EmailsBatchOutput,
        EmailsCancelOutput,
        EmailsGetOutput,
        EmailsListInput,
        EmailsListOutput,
        EmailsSendInput,
        EmailsSendOutput,
        EmailsUpdateInput,
        EmailsUpdateOutput,
        EventsCreateInput,
        EventsCreateOutput,
        EventsGetOutput,
        EventsListInput,
        EventsListOutput,
        EventsRemoveOutput,
        EventsSendInput,
        EventsSendOutput,
        EventsUpdateInput,
        EventsUpdateOutput,
        ImagesAddInput,
        ImagesAddOutput,
        ImagesGetOutput,
        ImagesListInput,
        ImagesListOutput,
        ImagesRemoveOutput,
        ImagesUploadInput,
        ImagesUploadOutput,
        ImportsCancelOutput,
        ImportsCreateInput,
        ImportsCreateOutput,
        ImportsGetOutput,
        ImportsInspectInput,
        ImportsInspectOutput,
        ImportsListInput,
        ImportsListOutput,
        InboundAttachmentInput,
        InboundAttachmentOutput,
        InboundAttachmentsOutput,
        InboundGetOutput,
        InboundListInput,
        InboundListOutput,
        InboundRemoveOutput,
        InboundUpdateInput,
        InboundUpdateOutput,
        InboxesCreateInput,
        InboxesCreateOutput,
        InboxesGetOutput,
        InboxesListInput,
        InboxesListOutput,
        InboxesRemoveOutput,
        InboxesUpdateInput,
        InboxesUpdateOutput,
        LabelsCreateInput,
        LabelsCreateOutput,
        LabelsRemoveInput,
        LabelsRemoveOutput,
        LabelsUpdateInput,
        LabelsUpdateOutput,
        LogsGetOutput,
        LogsListInput,
        LogsListOutput,
        MembersInviteInput,
        MembersInviteOutput,
        MembersListInput,
        MembersListOutput,
        MembersRemoveOutput,
        MembersUpdateInput,
        MembersUpdateOutput,
        MethodsListInput,
        MethodsListOutput,
        MetricsGetInput,
        MetricsGetOutput,
        MetricsInspectInput,
        MetricsInspectOutput,
        NotesCreateInput,
        NotesCreateOutput,
        NotesRemoveInput,
        NotesRemoveOutput,
        RunsCancelInput,
        RunsCancelOutput,
        RunsGetInput,
        RunsGetOutput,
        RunsListInput,
        RunsListOutput,
        RunsRetryInput,
        RunsRetryOutput,
        ServerGetOutput,
        ServerInspectOutput,
        SuppressionsCreateInput,
        SuppressionsCreateOutput,
        SuppressionsListInput,
        SuppressionsListOutput,
        SuppressionsRemoveOutput,
        TemplatesCreateInput,
        TemplatesCreateOutput,
        TemplatesDuplicateInput,
        TemplatesDuplicateOutput,
        TemplatesEditInput,
        TemplatesEditOutput,
        TemplatesGetOutput,
        TemplatesListInput,
        TemplatesListOutput,
        TemplatesPublishOutput,
        TemplatesRemoveOutput,
        TemplatesRenderInput,
        TemplatesRenderOutput,
        TemplatesRestoreInput,
        TemplatesRestoreOutput,
        TemplatesStarterInput,
        TemplatesStarterOutput,
        TemplatesStartersInput,
        TemplatesStartersOutput,
        TemplatesTestInput,
        TemplatesTestOutput,
        TemplatesUpdateInput,
        TemplatesUpdateOutput,
        TemplatesVersionInput,
        TemplatesVersionOutput,
        TemplatesVersionsInput,
        TemplatesVersionsOutput,
        ThreadsEmailsInput,
        ThreadsEmailsOutput,
        ThreadsForwardInput,
        ThreadsForwardOutput,
        ThreadsGetOutput,
        ThreadsListInput,
        ThreadsListOutput,
        ThreadsRemoveOutput,
        ThreadsReplyInput,
        ThreadsReplyOutput,
        ThreadsUpdateInput,
        ThreadsUpdateOutput,
        TopicsCreateInput,
        TopicsCreateOutput,
        TopicsGetOutput,
        TopicsListInput,
        TopicsListOutput,
        TopicsRemoveOutput,
        TopicsUpdateInput,
        TopicsUpdateOutput,
        WebhooksCreateInput,
        WebhooksCreateOutput,
        WebhooksDeliveriesInput,
        WebhooksDeliveriesOutput,
        WebhooksListInput,
        WebhooksListOutput,
        WebhooksRedeliverInput,
        WebhooksRedeliverOutput,
        WebhooksRemoveOutput,
        WebhooksTestOutput,
        WebhooksUpdateInput,
        WebhooksUpdateOutput,
        WorkspaceGetOutput,
        WorkspaceUpdateInput,
        WorkspaceUpdateOutput,
    )


class Emails(Resource):
    """Emails: Send one email or a batch, schedule it for later, and read what happened
    to it.
    """

    def send(
        self,
        input: EmailsSendInput,
        /,
        *,
        idempotency_key: str | None = None,
    ) -> EmailsSendOutput:
        """Send email.

        Sends one email to up to fifty addresses, from an address on a verified
        domain of the workspace. Each address counts as one email of the month. Past
        the limit a paid plan charges for each, and any other refuses with
        `email_limit`. It takes cc, bcc, a reply address, headers, tags, attachments,
        a published template with its variables and a time to send at. With a topic
        it goes only to the addresses that get that topic, and is kept as `failed`
        when none does. With a time to send at as well, the topic is checked again
        then, and the email goes out up to a minute later. With an idempotency key
        (the field, or the Idempotency-Key header) a repeat within a day answers with
        the first email. Sent with a test key, or to test addresses only, the email
        belongs to the sandbox: its `mode` is `test`, it reaches nobody and what
        happens to it is simulated. With a live key, test addresses and real ones in
        one email are refused with `sandbox_mixed`.

        Calls `POST /v1/emails`.

        See https://opensend.sh/docs/sdk/emails/send
        """
        return self._call(
            "emails.send",
            "POST",
            "/v1/emails",
            None,
            input,
            idempotency_key,
        )

    def batch(
        self,
        input: EmailsBatchInput,
        /,
        *,
        idempotency_key: str | None = None,
    ) -> EmailsBatchOutput:
        """Send emails in a batch.

        Sends up to a hundred emails in one request. Every email is checked first and
        one that is refused refuses the whole batch, unless `validation` is
        `permissive`: then the rest are sent and the refused one is listed with its
        reason. Either way, a malformed field in any email refuses the whole batch,
        and so does a plan that stops at its limit and has no room for all of it,
        with `email_limit`. After that each email is accepted or refused by itself,
        and the answer says which. An email on a topic that none of its addresses
        gets refuses nothing: it is kept as `failed`, with the code `topic_opted_out`
        in its entry.

        Calls `POST /v1/emails/batch`.

        See https://opensend.sh/docs/sdk/emails/batch
        """
        return self._call(
            "emails.batch",
            "POST",
            "/v1/emails/batch",
            None,
            input,
            idempotency_key,
        )

    def update(self, id: str, input: EmailsUpdateInput, /) -> EmailsUpdateOutput:
        """Reschedule email.

        Moves an email that is still scheduled to another time, at most 30 days
        ahead.

        Calls `PATCH /v1/emails/{id}`.

        See https://opensend.sh/docs/sdk/emails/update
        """
        return self._call("emails.update", "PATCH", "/v1/emails/:id", id, input)

    def cancel(self, id: str, /) -> EmailsCancelOutput:
        """Cancel email.

        Cancels an email that is still scheduled, so it is never sent.

        Calls `POST /v1/emails/{id}/cancel`.

        See https://opensend.sh/docs/sdk/emails/cancel
        """
        return self._call("emails.cancel", "POST", "/v1/emails/:id/cancel", id, None)

    def get(self, id: str, /) -> EmailsGetOutput:
        """Retrieve email.

        One email with its body and every event that has happened to it.

        Calls `GET /v1/emails/{id}`.

        See https://opensend.sh/docs/sdk/emails/get
        """
        return self._call("emails.get", "GET", "/v1/emails/:id", id, None)

    def list(self, input: EmailsListInput | None = None, /) -> EmailsListOutput:
        """List emails.

        The emails the workspace has sent, newest first, by status, time and search.

        Calls `GET /v1/emails`.

        See https://opensend.sh/docs/sdk/emails/list
        """
        return self._call("emails.list", "GET", "/v1/emails", None, input)


class Broadcasts(Resource):
    """Broadcasts: One email for a whole audience, sent now or at a time you choose."""

    def create(self, input: BroadcastsCreateInput, /) -> BroadcastsCreateOutput:
        """Create broadcast.

        Creates a draft broadcast for one audience, written as `html`, built from
        blocks with `design`, or begun from a ready-made template with `starter`.
        Nothing is sent until you send it.

        Calls `POST /v1/broadcasts`.

        See https://opensend.sh/docs/sdk/broadcasts/create
        """
        return self._call("broadcasts.create", "POST", "/v1/broadcasts", None, input)

    def update(
        self,
        id: str,
        input: BroadcastsUpdateInput | None = None,
        /,
    ) -> BroadcastsUpdateOutput:
        """Update broadcast.

        Changes the name, audience, topic, subject, sender, reply address or message
        of a broadcast that has not started sending. A scheduled one keeps its time.

        Calls `PATCH /v1/broadcasts/{id}`.

        See https://opensend.sh/docs/sdk/broadcasts/update
        """
        return self._call("broadcasts.update", "PATCH", "/v1/broadcasts/:id", id, input)

    def edit(self, id: str, input: BroadcastsEditInput, /) -> BroadcastsEditOutput:
        """Edit broadcast design.

        Changes single blocks of a broadcast built from blocks, in place of sending
        its whole design, while it is a draft or scheduled: add a block, change its
        fields, its style, its phone style or its dark mode colours, move it, take it
        out or copy it, or change the style, the dark mode colours, the preview, the
        fonts or the CSS of the whole message. It takes the operations
        `templates.edit` takes. They run in order, and when one is refused nothing is
        saved. The HTML and the plain text are made from the design again, and the
        audience, the recipients and the schedule stay as they are.

        Calls `POST /v1/broadcasts/{id}/edit`.

        See https://opensend.sh/docs/sdk/broadcasts/edit
        """
        return self._call(
            "broadcasts.edit",
            "POST",
            "/v1/broadcasts/:id/edit",
            id,
            input,
        )

    def send(
        self,
        id: str,
        input: BroadcastsSendInput | None = None,
        /,
    ) -> BroadcastsSendOutput:
        """Send broadcast.

        Sends a broadcast now, or at `scheduledAt`, to everyone subscribed to its
        audience. It is refused without a subject or a message, with a sender not on
        a verified domain, when nobody is subscribed, or when the plan stops at its
        limit and has too few emails left this month. A paid plan charges for the
        ones past it. Sending a scheduled one again replaces its time, and deleting a
        broadcast is the only way to stop it.

        Calls `POST /v1/broadcasts/{id}/send`.

        See https://opensend.sh/docs/sdk/broadcasts/send
        """
        return self._call(
            "broadcasts.send",
            "POST",
            "/v1/broadcasts/:id/send",
            id,
            input,
        )

    def test(self, id: str, input: BroadcastsTestInput, /) -> BroadcastsTestOutput:
        """Send test of broadcast.

        Sends the broadcast as it is saved now to the addresses you give, with
        "[Test]" before the subject, and leaves the broadcast as it is. It needs a
        sender, a subject and a message, and it is a real email that counts as one.
        Only `{{first_name}}`, `{{last_name}}`, `{{email}}` and `{{unsubscribe_url}}`
        are filled in, and the names and the link are empty unless the first address
        is a contact of the audience and the key may read contacts, which one with
        sending access may not. A test key may send it to test addresses only, and
        the email is then simulated.

        Calls `POST /v1/broadcasts/{id}/test`.

        See https://opensend.sh/docs/sdk/broadcasts/test
        """
        return self._call(
            "broadcasts.test",
            "POST",
            "/v1/broadcasts/:id/test",
            id,
            input,
        )

    def duplicate(
        self,
        id: str,
        input: BroadcastsDuplicateInput | None = None,
        /,
    ) -> BroadcastsDuplicateOutput:
        """Duplicate broadcast.

        Copies a broadcast into a new draft: its audience, topic, sender, reply
        address, subject and message. It works on one that was already sent, and the
        copy is not scheduled.

        Calls `POST /v1/broadcasts/{id}/duplicate`.

        See https://opensend.sh/docs/sdk/broadcasts/duplicate
        """
        return self._call(
            "broadcasts.duplicate",
            "POST",
            "/v1/broadcasts/:id/duplicate",
            id,
            input,
        )

    def get(self, id: str, /) -> BroadcastsGetOutput:
        """Retrieve broadcast.

        One broadcast with its audience, its schedule and how many it reached.

        Calls `GET /v1/broadcasts/{id}`.

        See https://opensend.sh/docs/sdk/broadcasts/get
        """
        return self._call("broadcasts.get", "GET", "/v1/broadcasts/:id", id, None)

    def list(self, input: BroadcastsListInput | None = None, /) -> BroadcastsListOutput:
        """List broadcasts.

        The broadcasts of the workspace, newest first, by status and audience.

        Calls `GET /v1/broadcasts`.

        See https://opensend.sh/docs/sdk/broadcasts/list
        """
        return self._call("broadcasts.list", "GET", "/v1/broadcasts", None, input)

    def remove(self, id: str, /) -> BroadcastsRemoveOutput:
        """Delete broadcast.

        Deletes a broadcast. A scheduled one is never sent, and one that is sending
        stops. The emails it already sent are kept.

        Calls `DELETE /v1/broadcasts/{id}`.

        See https://opensend.sh/docs/sdk/broadcasts/remove
        """
        return self._call("broadcasts.remove", "DELETE", "/v1/broadcasts/:id", id, None)


class Audiences(Resource):
    """Audiences: The lists your broadcasts go to."""

    def create(self, input: AudiencesCreateInput, /) -> AudiencesCreateOutput:
        """Create audience.

        Creates an empty audience that contacts can join and broadcasts can be sent
        to.

        Calls `POST /v1/audiences`.

        See https://opensend.sh/docs/sdk/audiences/create
        """
        return self._call("audiences.create", "POST", "/v1/audiences", None, input)

    def list(self, input: AudiencesListInput | None = None, /) -> AudiencesListOutput:
        """List audiences.

        The audiences of the workspace with how many contacts each holds.

        Calls `GET /v1/audiences`.

        See https://opensend.sh/docs/sdk/audiences/list
        """
        return self._call("audiences.list", "GET", "/v1/audiences", None, input)

    def get(self, id: str, /) -> AudiencesGetOutput:
        """Retrieve audience.

        One audience with how many contacts it holds.

        Calls `GET /v1/audiences/{id}`.

        See https://opensend.sh/docs/sdk/audiences/get
        """
        return self._call("audiences.get", "GET", "/v1/audiences/:id", id, None)

    def update(self, id: str, input: AudiencesUpdateInput, /) -> AudiencesUpdateOutput:
        """Rename audience.

        Gives an audience another name. Its contacts and its broadcasts stay as they
        are.

        Calls `PATCH /v1/audiences/{id}`.

        See https://opensend.sh/docs/sdk/audiences/update
        """
        return self._call("audiences.update", "PATCH", "/v1/audiences/:id", id, input)

    def remove(self, id: str, /) -> AudiencesRemoveOutput:
        """Delete audience.

        Deletes an audience. Its contacts stay in the workspace and in their other
        audiences.

        Calls `DELETE /v1/audiences/{id}`.

        See https://opensend.sh/docs/sdk/audiences/remove
        """
        return self._call("audiences.remove", "DELETE", "/v1/audiences/:id", id, None)

    def join(self, id: str, input: AudiencesJoinInput, /) -> AudiencesJoinOutput:
        """Add contact to audience.

        Puts a contact of the workspace into an audience. A contact can be in 50
        audiences at most, and one that is already in it stays as it is.

        Calls `POST /v1/audiences/{id}/contacts/{contact}`.

        See https://opensend.sh/docs/sdk/audiences/join
        """
        return self._call(
            "audiences.join",
            "POST",
            "/v1/audiences/:id/contacts/:contact",
            id,
            input,
        )

    def leave(self, id: str, input: AudiencesLeaveInput, /) -> AudiencesLeaveOutput:
        """Remove contact from audience.

        Takes a contact out of one audience. The contact stays in the workspace and
        in their other audiences.

        Calls `DELETE /v1/audiences/{id}/contacts/{contact}`.

        See https://opensend.sh/docs/sdk/audiences/leave
        """
        return self._call(
            "audiences.leave",
            "DELETE",
            "/v1/audiences/:id/contacts/:contact",
            id,
            input,
        )


class Templates(Resource):
    """Templates: Emails you keep and reuse. A template has variables, and it is sent in
    the version you published.
    """

    def create(self, input: TemplatesCreateInput, /) -> TemplatesCreateOutput:
        """Create template.

        Creates a draft template: a subject and HTML, and when you want them a plain
        text version, a sender, a reply address and defaults for its variables. Give
        `design` to build it from blocks, or `starter` to begin with a ready-made
        one. Its alias is made from its name unless you give one, and a template
        whose alias is taken is refused with `alias_taken`.

        Calls `POST /v1/templates`.

        See https://opensend.sh/docs/sdk/templates/create
        """
        return self._call("templates.create", "POST", "/v1/templates", None, input)

    def get(self, id: str, /) -> TemplatesGetOutput:
        """Get template.

        One template with its subject, HTML, plain text, sender and defaults.

        Calls `GET /v1/templates/{id}`.

        See https://opensend.sh/docs/sdk/templates/get
        """
        return self._call("templates.get", "GET", "/v1/templates/:id", id, None)

    def list(self, input: TemplatesListInput | None = None, /) -> TemplatesListOutput:
        """List templates.

        The templates of the workspace, newest first, by status and search.

        Calls `GET /v1/templates`.

        See https://opensend.sh/docs/sdk/templates/list
        """
        return self._call("templates.list", "GET", "/v1/templates", None, input)

    def update(
        self,
        id: str,
        input: TemplatesUpdateInput | None = None,
        /,
    ) -> TemplatesUpdateOutput:
        """Update template.

        Changes a template: its name, alias, subject, HTML, plain text, design,
        sender, reply address or the defaults of its variables. What was published
        keeps being sent until the template is published again.

        Calls `PATCH /v1/templates/{id}`.

        See https://opensend.sh/docs/sdk/templates/update
        """
        return self._call("templates.update", "PATCH", "/v1/templates/:id", id, input)

    def edit(self, id: str, input: TemplatesEditInput, /) -> TemplatesEditOutput:
        """Edit template design.

        Changes single blocks of a template built from blocks, in place of sending
        its whole design: add a block, change its fields, its style, its phone style
        or its dark mode colours, move it, take it out or copy it, or change the
        style, the dark mode colours, the preview, the fonts or the CSS of the whole
        message. The operations run in order, and when one is refused nothing is
        saved. The HTML and the plain text are made from the design again.

        Calls `POST /v1/templates/{id}/edit`.

        See https://opensend.sh/docs/sdk/templates/edit
        """
        return self._call("templates.edit", "POST", "/v1/templates/:id/edit", id, input)

    def publish(self, id: str, /) -> TemplatesPublishOutput:
        """Publish template.

        Publishes a template as it is now, so emails can use it. Later edits are not
        sent until it is published again.

        Calls `POST /v1/templates/{id}/publish`.

        See https://opensend.sh/docs/sdk/templates/publish
        """
        return self._call(
            "templates.publish",
            "POST",
            "/v1/templates/:id/publish",
            id,
            None,
        )

    def test(self, id: str, input: TemplatesTestInput, /) -> TemplatesTestOutput:
        """Send test of template.

        Sends the template as it is saved now, published or not, to the addresses you
        give, with "[Test]" before the subject. It needs a subject, a message and a
        sender, given here or saved on the template. It is a real email and counts as
        one. A test key may send it to test addresses only, and the email is then
        simulated.

        Calls `POST /v1/templates/{id}/test`.

        See https://opensend.sh/docs/sdk/templates/test
        """
        return self._call("templates.test", "POST", "/v1/templates/:id/test", id, input)

    def render(self, input: TemplatesRenderInput, /) -> TemplatesRenderOutput:
        """Render template design.

        Turns a design, the blocks a template can be built from, into the HTML and
        the plain text an email gets from it. Nothing is saved and nothing is sent.
        Give values for variables to see the message filled in.

        Calls `POST /v1/templates/render`.

        See https://opensend.sh/docs/sdk/templates/render
        """
        return self._call(
            "templates.render",
            "POST",
            "/v1/templates/render",
            None,
            input,
        )

    def duplicate(
        self,
        id: str,
        input: TemplatesDuplicateInput | None = None,
        /,
    ) -> TemplatesDuplicateOutput:
        """Duplicate template.

        Copies a template as it is saved now into a new draft, with a free alias. The
        copy is not published.

        Calls `POST /v1/templates/{id}/duplicate`.

        See https://opensend.sh/docs/sdk/templates/duplicate
        """
        return self._call(
            "templates.duplicate",
            "POST",
            "/v1/templates/:id/duplicate",
            id,
            input,
        )

    def versions(
        self,
        id: str,
        input: TemplatesVersionsInput | None = None,
        /,
    ) -> TemplatesVersionsOutput:
        """List template versions.

        The versions of one template, newest first. Every publish that changes
        something makes one, and the last 50 are kept.

        Calls `GET /v1/templates/{id}/versions`.

        See https://opensend.sh/docs/sdk/templates/versions
        """
        return self._call(
            "templates.versions",
            "GET",
            "/v1/templates/:id/versions",
            id,
            input,
        )

    def version(
        self,
        id: str,
        input: TemplatesVersionInput,
        /,
    ) -> TemplatesVersionOutput:
        """Get template version.

        One version of a template with everything it holds: the subject, the HTML,
        the plain text, the sender, the reply address, the defaults and the design.

        Calls `GET /v1/templates/{id}/versions/{version}`.

        See https://opensend.sh/docs/sdk/templates/version
        """
        return self._call(
            "templates.version",
            "GET",
            "/v1/templates/:id/versions/:version",
            id,
            input,
        )

    def restore(
        self,
        id: str,
        input: TemplatesRestoreInput,
        /,
    ) -> TemplatesRestoreOutput:
        """Restore template version.

        Copies a version back into the template as the copy you edit. What is
        published keeps being sent until you publish again.

        Calls `POST /v1/templates/{id}/versions/{version}/restore`.

        See https://opensend.sh/docs/sdk/templates/restore
        """
        return self._call(
            "templates.restore",
            "POST",
            "/v1/templates/:id/versions/:version/restore",
            id,
            input,
        )

    def remove(self, id: str, /) -> TemplatesRemoveOutput:
        """Delete template.

        Deletes a template and its versions. Emails already sent with it keep their
        content. A send that names it is refused with `template_missing`, and an
        automation that sends it pauses when a run reaches that step.

        Calls `DELETE /v1/templates/{id}`.

        See https://opensend.sh/docs/sdk/templates/remove
        """
        return self._call("templates.remove", "DELETE", "/v1/templates/:id", id, None)

    def starters(
        self,
        input: TemplatesStartersInput | None = None,
        /,
    ) -> TemplatesStartersOutput:
        """List template starters.

        The ready-made templates a new template or broadcast can start from, by kind
        and search. Each has a name, what it is for, the subject it starts with and
        the looks it can be drawn in. Its variables and its message come with
        `templates.starter`.

        Calls `GET /v1/template-starters`.

        See https://opensend.sh/docs/sdk/templates/starters
        """
        return self._call(
            "templates.starters",
            "GET",
            "/v1/template-starters",
            None,
            input,
        )

    def starter(
        self,
        id: str,
        input: TemplatesStarterInput | None = None,
        /,
    ) -> TemplatesStarterOutput:
        """Get template starter.

        One ready-made template drawn in one of its looks: its blocks with their
        colours for dark mode, the defaults of its variables, and the HTML and the
        plain text it makes with those defaults filled in. Nothing is saved. To make
        a template from it, pass its id as `starter` to `templates.create`, or to
        `broadcasts.create` for a broadcast.

        Calls `GET /v1/template-starters/{id}`.

        See https://opensend.sh/docs/sdk/templates/starter
        """
        return self._call(
            "templates.starter",
            "GET",
            "/v1/template-starters/:id",
            id,
            input,
        )


class Automations(Resource):
    """Automations: Flows that start from a trigger and walk each person through emails,
    waits and conditions. You edit a copy, and publishing makes it the one that runs.
    """

    def create(self, input: AutomationsCreateInput, /) -> AutomationsCreateOutput:
        """Create automation.

        Creates a draft automation: what starts it, its steps and its rules. Nothing
        runs until it is published.

        Calls `POST /v1/automations`.

        See https://opensend.sh/docs/sdk/automations/create
        """
        return self._call("automations.create", "POST", "/v1/automations", None, input)

    def update(
        self,
        id: str,
        input: AutomationsUpdateInput | None = None,
        /,
    ) -> AutomationsUpdateOutput:
        """Update automation.

        Changes the copy you edit: the name, what starts it, its steps or its rules.
        What is running stays as it was until you publish.

        Calls `PATCH /v1/automations/{id}`.

        See https://opensend.sh/docs/sdk/automations/update
        """
        return self._call(
            "automations.update",
            "PATCH",
            "/v1/automations/:id",
            id,
            input,
        )

    def publish(self, id: str, /) -> AutomationsPublishOutput:
        """Publish automation.

        Makes the copy you edit the one that runs, as a new version. A draft becomes
        active, and a paused automation stays paused until you resume it. People
        already in it go on with the steps of the version they entered on, under the
        rules just published. It is refused while something is missing, and the
        answer says what.

        Calls `POST /v1/automations/{id}/publish`.

        See https://opensend.sh/docs/sdk/automations/publish
        """
        return self._call(
            "automations.publish",
            "POST",
            "/v1/automations/:id/publish",
            id,
            None,
        )

    def pause(
        self,
        id: str,
        input: AutomationsPauseInput | None = None,
        /,
    ) -> AutomationsPauseOutput:
        """Pause automation.

        Pauses an active automation, so nobody new enters. The people already in it
        are held where they are, finish, or are taken out, as you choose. One that
        waits because the plan has no emails left can be paused too, and then it does
        not go on by itself.

        Calls `POST /v1/automations/{id}/pause`.

        See https://opensend.sh/docs/sdk/automations/pause
        """
        return self._call(
            "automations.pause",
            "POST",
            "/v1/automations/:id/pause",
            id,
            input,
        )

    def resume(self, id: str, /) -> AutomationsResumeOutput:
        """Resume automation.

        Starts a paused automation again. The people who were held go on from where
        they stopped.

        Calls `POST /v1/automations/{id}/resume`.

        See https://opensend.sh/docs/sdk/automations/resume
        """
        return self._call(
            "automations.resume",
            "POST",
            "/v1/automations/:id/resume",
            id,
            None,
        )

    def test(self, id: str, input: AutomationsTestInput, /) -> AutomationsTestOutput:
        """Test automation.

        Walks the copy you edit once, now, for one address, and is refused while
        something a publish needs is missing. Its emails are really sent, with
        "[Test]" before the subject, and count toward the transactional emails of the
        plan and show in the metrics. Waits are skipped, a wait for an event takes
        its `no` path, and steps that change contacts, call webhooks or send events
        are skipped. The run stays out of the statistics of the automation, and its
        frequency cap and rule for entering again do not apply.

        Calls `POST /v1/automations/{id}/test`.

        See https://opensend.sh/docs/sdk/automations/test
        """
        return self._call(
            "automations.test",
            "POST",
            "/v1/automations/:id/test",
            id,
            input,
        )

    def enroll(
        self,
        id: str,
        input: AutomationsEnrollInput | None = None,
        /,
    ) -> AutomationsEnrollOutput:
        """Enrol in automation.

        Starts a run of an active automation for one person, whatever its trigger is.
        The rule for entering again still holds.

        Calls `POST /v1/automations/{id}/enroll`.

        See https://opensend.sh/docs/sdk/automations/enroll
        """
        return self._call(
            "automations.enroll",
            "POST",
            "/v1/automations/:id/enroll",
            id,
            input,
        )

    def duplicate(
        self,
        id: str,
        input: AutomationsDuplicateInput | None = None,
        /,
    ) -> AutomationsDuplicateOutput:
        """Duplicate automation.

        Copies the automation you edit into a new draft, with its trigger, steps and
        rules.

        Calls `POST /v1/automations/{id}/duplicate`.

        See https://opensend.sh/docs/sdk/automations/duplicate
        """
        return self._call(
            "automations.duplicate",
            "POST",
            "/v1/automations/:id/duplicate",
            id,
            input,
        )

    def get(self, id: str, /) -> AutomationsGetOutput:
        """Retrieve automation.

        One automation: the copy you edit with what is missing in it, and what
        happened at each step.

        Calls `GET /v1/automations/{id}`.

        See https://opensend.sh/docs/sdk/automations/get
        """
        return self._call("automations.get", "GET", "/v1/automations/:id", id, None)

    def list(
        self,
        input: AutomationsListInput | None = None,
        /,
    ) -> AutomationsListOutput:
        """List automations.

        The automations of the workspace, newest first, by status and search, each
        with what its runs have done.

        Calls `GET /v1/automations`.

        See https://opensend.sh/docs/sdk/automations/list
        """
        return self._call("automations.list", "GET", "/v1/automations", None, input)

    def remove(self, id: str, /) -> AutomationsRemoveOutput:
        """Delete automation.

        Deletes an automation with its versions. The runs still going end at their
        next step.

        Calls `DELETE /v1/automations/{id}`.

        See https://opensend.sh/docs/sdk/automations/remove
        """
        return self._call(
            "automations.remove",
            "DELETE",
            "/v1/automations/:id",
            id,
            None,
        )

    def versions(
        self,
        id: str,
        input: AutomationsVersionsInput | None = None,
        /,
    ) -> AutomationsVersionsOutput:
        """List automation versions.

        The published versions of one automation, newest first, each with what starts
        a run in it and its rules. Every publish makes one, and all of them are kept,
        because a run follows the version it entered on.

        Calls `GET /v1/automations/{id}/versions`.

        See https://opensend.sh/docs/sdk/automations/versions
        """
        return self._call(
            "automations.versions",
            "GET",
            "/v1/automations/:id/versions",
            id,
            input,
        )

    def version(
        self,
        id: str,
        input: AutomationsVersionInput,
        /,
    ) -> AutomationsVersionOutput:
        """Get automation version.

        One published version of an automation with everything it holds: its steps,
        what starts a run in it and its rules.

        Calls `GET /v1/automations/{id}/versions/{version}`.

        See https://opensend.sh/docs/sdk/automations/version
        """
        return self._call(
            "automations.version",
            "GET",
            "/v1/automations/:id/versions/:version",
            id,
            input,
        )

    def restore(
        self,
        id: str,
        input: AutomationsRestoreInput,
        /,
    ) -> AutomationsRestoreOutput:
        """Restore automation version.

        Copies a published version back into the copy you edit: its steps, and its
        trigger and rules when the version kept them. What runs stays as it is until
        you publish again.

        Calls `POST /v1/automations/{id}/versions/{version}/restore`.

        See https://opensend.sh/docs/sdk/automations/restore
        """
        return self._call(
            "automations.restore",
            "POST",
            "/v1/automations/:id/versions/:version/restore",
            id,
            input,
        )

    def backfill(self, id: str, /) -> AutomationsBackfillOutput:
        """Enter the people who already qualify.

        Puts everyone who already fits the trigger of an active automation through
        it, as if the trigger had just fired for each of them: the members of its
        audience for `contact.joined`, every contact for `contact.created` and
        `contact.updated`, the subscribed ones for `contact.subscribed` and the
        unsubscribed ones for `contact.unsubscribed`. Each goes through the
        conditions of the trigger and the rule for entering again. It runs in the
        background, 50 contacts a minute, and `backfill` on the answer says how far
        it got. Calling it again while it runs changes nothing.

        Calls `POST /v1/automations/{id}/backfill`.

        See https://opensend.sh/docs/sdk/automations/backfill
        """
        return self._call(
            "automations.backfill",
            "POST",
            "/v1/automations/:id/backfill",
            id,
            None,
        )


class Runs(Resource):
    """Runs: One run for each time a person goes through an automation: where they are,
    and what every step did.
    """

    def list(self, input: RunsListInput, /) -> RunsListOutput:
        """List runs.

        The runs of one automation, newest first: one for each time a person went
        through it, by status and address.

        Calls `GET /v1/automations/{automationId}/runs`.

        See https://opensend.sh/docs/sdk/runs/list
        """
        return self._call(
            "runs.list",
            "GET",
            "/v1/automations/:automationId/runs",
            None,
            input,
        )

    def get(self, id: str, input: RunsGetInput, /) -> RunsGetOutput:
        """Retrieve run.

        One run with the data that started it and what each step did.

        Calls `GET /v1/automations/{automationId}/runs/{id}`.

        See https://opensend.sh/docs/sdk/runs/get
        """
        return self._call(
            "runs.get",
            "GET",
            "/v1/automations/:automationId/runs/:id",
            id,
            input,
        )

    def cancel(self, id: str, input: RunsCancelInput, /) -> RunsCancelOutput:
        """Cancel run.

        Takes one person out of an automation. Emails already sent are not recalled.

        Calls `POST /v1/automations/{automationId}/runs/{id}/cancel`.

        See https://opensend.sh/docs/sdk/runs/cancel
        """
        return self._call(
            "runs.cancel",
            "POST",
            "/v1/automations/:automationId/runs/:id/cancel",
            id,
            input,
        )

    def retry(self, id: str, input: RunsRetryInput, /) -> RunsRetryOutput:
        """Retry run.

        Lets a run that failed go on from the step it failed at, on the version it
        entered with. An email it failed to send is really sent this time. It is
        refused for a test run, and for a run that did not fail at one of its steps.

        Calls `POST /v1/automations/{automationId}/runs/{id}/retry`.

        See https://opensend.sh/docs/sdk/runs/retry
        """
        return self._call(
            "runs.retry",
            "POST",
            "/v1/automations/:automationId/runs/:id/retry",
            id,
            input,
        )


class Events(Resource):
    """Events: What your app tells the workspace about a person. An event starts
    automations, lets waiting runs go on, and can end them.
    """

    def send(
        self,
        input: EventsSendInput,
        /,
        *,
        idempotency_key: str | None = None,
    ) -> EventsSendOutput:
        """Send event.

        Tells the workspace that something happened to one person. Every active
        automation that listens for the event starts a run, runs that wait for it go
        on, and runs it is an exit for end. The answer says how many of each.

        Calls `POST /v1/events/send`.

        See https://opensend.sh/docs/sdk/events/send
        """
        return self._call(
            "events.send",
            "POST",
            "/v1/events/send",
            None,
            input,
            idempotency_key,
        )

    def create(self, input: EventsCreateInput, /) -> EventsCreateOutput:
        """Define event.

        Defines an event before it is sent, with the types its data has to carry. An
        event that is sent without being defined defines itself, with no types, and
        `events.update` gives it types later. A name the workspace already has is
        refused.

        Calls `POST /v1/events`.

        See https://opensend.sh/docs/sdk/events/create
        """
        return self._call("events.create", "POST", "/v1/events", None, input)

    def list(self, input: EventsListInput | None = None, /) -> EventsListOutput:
        """List events.

        The events the workspace knows, newest first, each with how often it was sent
        and when last.

        Calls `GET /v1/events`.

        See https://opensend.sh/docs/sdk/events/list
        """
        return self._call("events.list", "GET", "/v1/events", None, input)

    def get(self, id: str, /) -> EventsGetOutput:
        """Retrieve event.

        One event by its id or its name, with the latest times it was sent and what
        each one set off.

        Calls `GET /v1/events/{id}`.

        See https://opensend.sh/docs/sdk/events/get
        """
        return self._call("events.get", "GET", "/v1/events/:id", id, None)

    def update(self, id: str, input: EventsUpdateInput, /) -> EventsUpdateOutput:
        """Update event.

        Changes the types the data of an event has to carry, or clears them.

        Calls `PATCH /v1/events/{id}`.

        See https://opensend.sh/docs/sdk/events/update
        """
        return self._call("events.update", "PATCH", "/v1/events/:id", id, input)

    def remove(self, id: str, /) -> EventsRemoveOutput:
        """Delete event.

        Forgets an event and its types. Automations that listen for its name keep
        listening, and sending it again defines it again, with `received` counted
        from 0. The times it was received are kept, and `events.get` shows them again
        once the event is back.

        Calls `DELETE /v1/events/{id}`.

        See https://opensend.sh/docs/sdk/events/remove
        """
        return self._call("events.remove", "DELETE", "/v1/events/:id", id, None)


class Metrics(Resource):
    """Metrics: What you sent, counted by day and by domain, with the rates."""

    def get(self, input: MetricsGetInput | None = None, /) -> MetricsGetOutput:
        """Retrieve metrics.

        Volume, delivery and engagement for a period: totals, rates, one row a day
        and one row a domain. Test emails are not counted.

        Calls `GET /v1/metrics`.

        See https://opensend.sh/docs/sdk/metrics/get
        """
        return self._call("metrics.get", "GET", "/v1/metrics", None, input)

    def inspect(
        self,
        input: MetricsInspectInput | None = None,
        /,
    ) -> MetricsInspectOutput:
        """Retrieve platform statistics.

        What the sending platform measured for a period: how many emails it accepted
        and where each of their recipients stands, as totals and as a series, with
        the kinds of email, the senders and the suppression list. The metrics count
        the events of your emails as they reach the API, and these statistics are
        what the sending platform measured itself.

        Calls `GET /v1/metrics/statistics`.

        See https://opensend.sh/docs/sdk/metrics/inspect
        """
        return self._call(
            "metrics.inspect",
            "GET",
            "/v1/metrics/statistics",
            None,
            input,
        )


class Domains(Resource):
    """Domains: The domains you send from and receive on, their DNS records and their
    tracking settings.
    """

    def create(self, input: DomainsCreateInput, /) -> DomainsCreateOutput:
        """Add domain.

        Adds a domain to the workspace and returns the DNS records it needs to send.

        Calls `POST /v1/domains`.

        See https://opensend.sh/docs/sdk/domains/create
        """
        return self._call("domains.create", "POST", "/v1/domains", None, input)

    def verify(self, id: str, /) -> DomainsVerifyOutput:
        """Verify domain.

        Looks up every DNS record of the domain and marks each one verified or still
        pending.

        Calls `POST /v1/domains/{id}/verify`.

        See https://opensend.sh/docs/sdk/domains/verify
        """
        return self._call("domains.verify", "POST", "/v1/domains/:id/verify", id, None)

    def connections(self) -> DomainsConnectionsOutput:
        """List DNS connections.

        The DNS providers the workspace has connected through the sending platform,
        each with the domains whose records it writes. A connection lets
        `domains.publish` put the records of a domain into its zone, so nobody copies
        them by hand.

        Calls `GET /v1/domains/connections`.

        See https://opensend.sh/docs/sdk/domains/connections
        """
        return self._call(
            "domains.connections",
            "GET",
            "/v1/domains/connections",
            None,
            None,
        )

    def connect(self) -> DomainsConnectOutput:
        """Connect a DNS provider.

        Starts a connection to a DNS provider and answers the page where a person
        signs in to it and allows the sending platform to write records. The provider
        then sends the person back to the dashboard, which finishes the connection
        for the workspace they are signed in to, so a link forwarded to somebody else
        connects nothing. Where the sending platform cannot do that, it answers
        `dns_connect_unavailable`, and `connectable` in `domains.connections` says
        so.

        Calls `POST /v1/domains/connections`.

        See https://opensend.sh/docs/sdk/domains/connect
        """
        return self._call(
            "domains.connect",
            "POST",
            "/v1/domains/connections",
            None,
            None,
        )

    def disconnect(self, id: str, /) -> DomainsDisconnectOutput:
        """Remove a DNS connection.

        Removes a DNS connection. The records it wrote are taken out of the zones and
        the records they replaced are put back, so a domain that relied on them stops
        verifying until its records are published again.

        Calls `DELETE /v1/domains/connections/{id}`.

        See https://opensend.sh/docs/sdk/domains/disconnect
        """
        return self._call(
            "domains.disconnect",
            "DELETE",
            "/v1/domains/connections/:id",
            id,
            None,
        )

    def get(self, id: str, /) -> DomainsGetOutput:
        """Retrieve domain.

        One domain with its DNS records and the history of its checks.

        Calls `GET /v1/domains/{id}`.

        See https://opensend.sh/docs/sdk/domains/get
        """
        return self._call("domains.get", "GET", "/v1/domains/:id", id, None)

    def list(self, input: DomainsListInput | None = None, /) -> DomainsListOutput:
        """List domains.

        The domains of the workspace, newest first, with their status and region.

        Calls `GET /v1/domains`.

        See https://opensend.sh/docs/sdk/domains/list
        """
        return self._call("domains.list", "GET", "/v1/domains", None, input)

    def update(
        self,
        id: str,
        input: DomainsUpdateInput | None = None,
        /,
    ) -> DomainsUpdateOutput:
        """Update domain.

        Switches open tracking and click tracking on or off for a domain.

        Calls `PATCH /v1/domains/{id}`.

        See https://opensend.sh/docs/sdk/domains/update
        """
        return self._call("domains.update", "PATCH", "/v1/domains/:id", id, input)

    def remove(self, id: str, /) -> DomainsRemoveOutput:
        """Delete domain.

        Removes a domain from the workspace. Mail can no longer be sent from it, and
        an API key limited to it can send nothing, even after the same name is added
        again.

        Calls `DELETE /v1/domains/{id}`.

        See https://opensend.sh/docs/sdk/domains/remove
        """
        return self._call("domains.remove", "DELETE", "/v1/domains/:id", id, None)

    def dns(self, id: str, /) -> DomainsDnsOutput:
        """Retrieve the DNS of a domain.

        Whether a DNS connection can write the zone of a domain, which one, and what
        the last publish left. When `zone` is `resolved`, `domains.publish` can put
        its records in place. On a server of your own that sends through Cloudflare
        Email no connection is needed, and `state` is `ready` once the domain
        receives.

        Calls `GET /v1/domains/{id}/dns`.

        See https://opensend.sh/docs/sdk/domains/dns
        """
        return self._call("domains.dns", "GET", "/v1/domains/:id/dns", id, None)

    def publish(
        self,
        id: str,
        input: DomainsPublishInput | None = None,
        /,
    ) -> DomainsPublishOutput:
        """Publish the records of a domain.

        Writes the DNS records of a domain into its zone through a DNS connection,
        then checks the domain again. A record that stands where one of ours goes is
        never replaced unless `replace` is `true`: without it the answer lists it and
        nothing is written. On a server of your own that sends through Cloudflare
        Email, Cloudflare writes the records for sending as soon as the domain is
        added, and this turns receiving on. It replaces nothing there, whatever
        `replace` says.

        Calls `POST /v1/domains/{id}/publish`.

        See https://opensend.sh/docs/sdk/domains/publish
        """
        return self._call(
            "domains.publish",
            "POST",
            "/v1/domains/:id/publish",
            id,
            input,
        )


class ApiKeys(Resource):
    """API keys: The keys a program calls this API with."""

    def create(self, input: ApiKeysCreateInput, /) -> ApiKeysCreateOutput:
        """Create API key.

        Creates an API key. The token is in this answer and is never shown again, so
        store it now. A key made with an expiring key expires with it. A key with
        sending access can be limited to one domain: it then sends from that domain
        only. With `mode: test` the key belongs to the sandbox: what it sends is
        simulated and reaches nobody.

        Calls `POST /v1/api-keys`.

        See https://opensend.sh/docs/sdk/api-keys/create
        """
        return self._call("api_keys.create", "POST", "/v1/api-keys", None, input)

    def enroll(self, input: ApiKeysEnrollInput, /) -> ApiKeysEnrollOutput:
        """Enroll existing API key.

        Makes a key you already use at Resend work here, so a program that holds it
        only needs a new address. The key is checked with Resend, kept as a hash like
        any other key, and gets the access it has there unless you narrow it. A key
        is enrolled in one workspace at a time: enrolling it again, here or in
        another workspace, answers `key_enrolled`.

        Calls `POST /v1/api-keys/enroll`.

        See https://opensend.sh/docs/sdk/api-keys/enroll
        """
        return self._call("api_keys.enroll", "POST", "/v1/api-keys/enroll", None, input)

    def list(self, input: ApiKeysListInput | None = None, /) -> ApiKeysListOutput:
        """List API keys.

        The API keys of the workspace, with what each may do and when it was last
        used.

        Calls `GET /v1/api-keys`.

        See https://opensend.sh/docs/sdk/api-keys/list
        """
        return self._call("api_keys.list", "GET", "/v1/api-keys", None, input)

    def remove(self, id: str, /) -> ApiKeysRemoveOutput:
        """Revoke API key.

        Revokes an API key at once. Requests that use it are refused from then on.

        Calls `DELETE /v1/api-keys/{id}`.

        See https://opensend.sh/docs/sdk/api-keys/remove
        """
        return self._call("api_keys.remove", "DELETE", "/v1/api-keys/:id", id, None)


class Webhooks(Resource):
    """Webhooks: Addresses of yours that are told, with a signed request, when something
    happens to an email.
    """

    def create(self, input: WebhooksCreateInput, /) -> WebhooksCreateOutput:
        """Add webhook.

        Adds an endpoint that is told about the events you pick. One event goes to at
        most 100 endpoints: the newest that asked for it. The signing secret is in
        this answer and is never shown again.

        Calls `POST /v1/webhooks`.

        See https://opensend.sh/docs/sdk/webhooks/create
        """
        return self._call("webhooks.create", "POST", "/v1/webhooks", None, input)

    def list(self, input: WebhooksListInput | None = None, /) -> WebhooksListOutput:
        """List webhooks.

        The endpoints of the workspace with the events each one receives.

        Calls `GET /v1/webhooks`.

        See https://opensend.sh/docs/sdk/webhooks/list
        """
        return self._call("webhooks.list", "GET", "/v1/webhooks", None, input)

    def update(
        self,
        id: str,
        input: WebhooksUpdateInput | None = None,
        /,
    ) -> WebhooksUpdateOutput:
        """Update webhook.

        Changes the address, the events, the format or whether an endpoint is
        switched on. An automation whose webhook step names a switched-off endpoint
        is paused when a run reaches that step.

        Calls `PATCH /v1/webhooks/{id}`.

        See https://opensend.sh/docs/sdk/webhooks/update
        """
        return self._call("webhooks.update", "PATCH", "/v1/webhooks/:id", id, input)

    def remove(self, id: str, /) -> WebhooksRemoveOutput:
        """Delete webhook.

        Deletes an endpoint. It is told about nothing from then on, and an automation
        whose webhook step names it is paused when a run reaches that step.

        Calls `DELETE /v1/webhooks/{id}`.

        See https://opensend.sh/docs/sdk/webhooks/remove
        """
        return self._call("webhooks.remove", "DELETE", "/v1/webhooks/:id", id, None)

    def test(self, id: str, /) -> WebhooksTestOutput:
        """Send test event.

        Posts one signed sample of the first event an endpoint asked for and answers
        with what the endpoint said. An email event gets only a short sample with the
        id, the sender, the recipients and the subject of an email, while any other
        event gets sample data shaped like the real event. A test that is not
        answered with 2xx is tried again later, like any delivery.

        Calls `POST /v1/webhooks/{id}/test`.

        See https://opensend.sh/docs/sdk/webhooks/test
        """
        return self._call("webhooks.test", "POST", "/v1/webhooks/:id/test", id, None)

    def deliveries(
        self,
        id: str,
        input: WebhooksDeliveriesInput | None = None,
        /,
    ) -> WebhooksDeliveriesOutput:
        """List webhook deliveries.

        What was posted to an endpoint, newest first, with the answer and the tries.

        Calls `GET /v1/webhooks/{id}/deliveries`.

        See https://opensend.sh/docs/sdk/webhooks/deliveries
        """
        return self._call(
            "webhooks.deliveries",
            "GET",
            "/v1/webhooks/:id/deliveries",
            id,
            input,
        )

    def redeliver(
        self,
        id: str,
        input: WebhooksRedeliverInput,
        /,
    ) -> WebhooksRedeliverOutput:
        """Redeliver webhook event.

        Posts one delivery to its endpoint again, now: the same event with the same
        id, under a new signature, so an endpoint that keeps the ids it has seen can
        tell a repeat from a new event. It counts as one more try. A try that is not
        answered with 2xx is tried again later while the delivery has tries left, and
        one with none left stays failed. Use it once an endpoint that failed is
        fixed.

        Calls `POST /v1/webhooks/{id}/deliveries/{deliveryId}/redeliver`.

        See https://opensend.sh/docs/sdk/webhooks/redeliver
        """
        return self._call(
            "webhooks.redeliver",
            "POST",
            "/v1/webhooks/:id/deliveries/:deliveryId/redeliver",
            id,
            input,
        )


class Imports(Resource):
    """Imports: Bring an account over from Resend: its domains, contacts, templates,
    inboxes and more, with a report of what came and what did not.
    """

    def inspect(self, input: ImportsInspectInput, /) -> ImportsInspectOutput:
        """Look into another account.

        Counts what a key can read in a Resend account: domains, contacts, templates,
        webhooks and the rest, and says which of them an import brings over. It reads
        and changes nothing, there or here, and the key is not kept.

        Calls `POST /v1/imports/inspect`.

        See https://opensend.sh/docs/sdk/imports/inspect
        """
        return self._call("imports.inspect", "POST", "/v1/imports/inspect", None, input)

    def create(self, input: ImportsCreateInput, /) -> ImportsCreateOutput:
        """Start import.

        Brings a Resend account over: its domains, inboxes with their labels and
        agents, suppression list, segments as audiences, contacts with their
        properties and topics, templates, draft broadcasts, webhooks, event
        definitions and automations, and the names of its API keys, listed in the
        report for you to enroll. It runs in the background, one import at a time in
        a workspace, and leaves out the contacts the plan has no room for. It can be
        run again without making anything twice: a contact already here joins the
        audiences of its segments, is unsubscribed when Resend has it unsubscribed,
        and takes the property values and topic choices it has there, but a topic
        somebody left here stays left. Nothing arrives in a state that sends: an
        automation comes as a draft to check and publish, and one that cannot work
        the same way here is named and left out. The key is kept sealed only while
        the import runs, and an import still running a day after it started stops as
        `failed`.

        Calls `POST /v1/imports`.

        See https://opensend.sh/docs/sdk/imports/create
        """
        return self._call("imports.create", "POST", "/v1/imports", None, input)

    def get(self, id: str, /) -> ImportsGetOutput:
        """Retrieve import.

        One import with where it stands and its report so far.

        Calls `GET /v1/imports/{id}`.

        See https://opensend.sh/docs/sdk/imports/get
        """
        return self._call("imports.get", "GET", "/v1/imports/:id", id, None)

    def list(self, input: ImportsListInput | None = None, /) -> ImportsListOutput:
        """List imports.

        The imports of the workspace, newest first, each with its report.

        Calls `GET /v1/imports`.

        See https://opensend.sh/docs/sdk/imports/list
        """
        return self._call("imports.list", "GET", "/v1/imports", None, input)

    def cancel(self, id: str, /) -> ImportsCancelOutput:
        """Cancel import.

        Stops an import that is queued or running and wipes its key. What it already
        brought over stays.

        Calls `POST /v1/imports/{id}/cancel`.

        See https://opensend.sh/docs/sdk/imports/cancel
        """
        return self._call("imports.cancel", "POST", "/v1/imports/:id/cancel", id, None)


class Images(Resource):
    """Images: The images of your emails, served from here. One is copied from its
    address, so it keeps loading when it moves or goes away on its own site, or
    uploaded as a file.
    """

    def add(self, input: ImagesAddInput, /) -> ImagesAddOutput:
        """Add image or font.

        Copies the image or the font file at an address and answers with where the
        copy is served. Emails then link the copy in place of that address. The same
        address twice answers with the copy that is there, and a file that failed is
        tried again. A copy counts toward the storage of the plan. A file that cannot
        be copied, because the storage is full or for any other reason, comes back
        `failed` with a `reason`, and emails leave it out until it is copied.

        Calls `POST /v1/images`.

        See https://opensend.sh/docs/sdk/images/add
        """
        return self._call("images.add", "POST", "/v1/images", None, input)

    def upload(self, input: ImagesUploadInput, /) -> ImagesUploadOutput:
        """Upload image or font.

        Stores an image or a font file and answers with the address it is served at,
        which is the address to write in an email: the `src` of an image, or the
        `url` of a font in a design. It takes a PNG, JPEG, GIF or WebP image, or a
        WOFF2, WOFF, TrueType or OpenType font, of 5 MB at most, sent as Base64, and
        reads the kind from the file itself. The same file twice answers with the one
        that is there. It counts toward the storage of the plan, and is refused with
        `storage_full` when the file does not fit.

        Calls `POST /v1/images/upload`.

        See https://opensend.sh/docs/sdk/images/upload
        """
        return self._call("images.upload", "POST", "/v1/images/upload", None, input)

    def list(self, input: ImagesListInput | None = None, /) -> ImagesListOutput:
        """List images and fonts.

        The images and fonts of the workspace, copied from an address or uploaded,
        newest first, by kind, status and search.

        Calls `GET /v1/images`.

        See https://opensend.sh/docs/sdk/images/list
        """
        return self._call("images.list", "GET", "/v1/images", None, input)

    def get(self, id: str, /) -> ImagesGetOutput:
        """Retrieve image or font.

        One image or font: where it came from, whether it is ready and where it is
        served.

        Calls `GET /v1/images/{id}`.

        See https://opensend.sh/docs/sdk/images/get
        """
        return self._call("images.get", "GET", "/v1/images/:id", id, None)

    def remove(self, id: str, /) -> ImagesRemoveOutput:
        """Delete image or font.

        Deletes the stored file, frees the storage it took and forgets it. Emails
        that were already sent stop showing it, because they link that file. A copied
        file that a template, a broadcast or an automation still uses is copied again
        the next time that one is saved. An uploaded file has no address to copy it
        from: it comes back, at the same address, when the same file is uploaded
        again.

        Calls `DELETE /v1/images/{id}`.

        See https://opensend.sh/docs/sdk/images/remove
        """
        return self._call("images.remove", "DELETE", "/v1/images/:id", id, None)


class Billing(Resource):
    """Billing: The plans, a checkout for a new plan, the customer portal and the
    invoices.
    """

    def plans(self) -> BillingPlansOutput:
        """List plans.

        The plans, what each allows, what it costs by the month and by the year, and
        which one the workspace is on. `extraEmailCents` says whether sending stops
        at the limit or what 1,000 emails more cost.

        Calls `GET /v1/billing/plans`.

        See https://opensend.sh/docs/sdk/billing/plans
        """
        return self._call("billing.plans", "GET", "/v1/billing/plans", None, None)

    def checkout(self, input: BillingCheckoutInput, /) -> BillingCheckoutOutput:
        """Start checkout.

        Answers with the address of a checkout page for a plan. The plan changes once
        it is paid. A workspace that pays already gets the address of its billing
        page instead, where a person confirms the move, so it never pays for two.

        Calls `POST /v1/billing/checkout`.

        See https://opensend.sh/docs/sdk/billing/checkout
        """
        return self._call(
            "billing.checkout",
            "POST",
            "/v1/billing/checkout",
            None,
            input,
        )

    def portal(self) -> BillingPortalOutput:
        """Open billing portal.

        Answers with the address of the page to change the card and the name, address
        and tax ID on the invoices, read them and cancel the plan. The workspace must
        have opened a checkout before.

        Calls `POST /v1/billing/portal`.

        See https://opensend.sh/docs/sdk/billing/portal
        """
        return self._call("billing.portal", "POST", "/v1/billing/portal", None, None)

    def invoices(self) -> BillingInvoicesOutput:
        """List invoices.

        What the workspace has been charged, newest first, up to 50 invoices. The
        list is empty when no payment provider is connected.

        Calls `GET /v1/billing/invoices`.

        See https://opensend.sh/docs/sdk/billing/invoices
        """
        return self._call("billing.invoices", "GET", "/v1/billing/invoices", None, None)


class Contacts(Resource):
    """Contacts: The people of the workspace, each once, with their properties, their
    audiences and whether they still want your mail.
    """

    def create(self, input: ContactsCreateInput, /) -> ContactsCreateOutput:
        """Add contact.

        Adds one person to the workspace, subscribed unless you say otherwise, and to
        the audiences you name. An address that is already a contact is refused: add
        that contact to an audience instead. A new address is refused with
        `contact_limit` once the workspace holds every contact its plan allows.

        Calls `POST /v1/contacts`.

        See https://opensend.sh/docs/sdk/contacts/create
        """
        return self._call("contacts.create", "POST", "/v1/contacts", None, input)

    def list(self, input: ContactsListInput | None = None, /) -> ContactsListOutput:
        """List contacts.

        The people of the workspace, or of one audience, newest first, by address,
        name and status.

        Calls `GET /v1/contacts`.

        See https://opensend.sh/docs/sdk/contacts/list
        """
        return self._call("contacts.list", "GET", "/v1/contacts", None, input)

    def get(self, id: str, /) -> ContactsGetOutput:
        """Retrieve contact.

        One person, by id or by address, with their properties, the audiences they
        are in and what they chose for each topic.

        Calls `GET /v1/contacts/{id}`.

        See https://opensend.sh/docs/sdk/contacts/get
        """
        return self._call("contacts.get", "GET", "/v1/contacts/:id", id, None)

    def update(
        self,
        id: str,
        input: ContactsUpdateInput | None = None,
        /,
    ) -> ContactsUpdateOutput:
        """Update contact.

        Changes the name, the properties or the topic choices of a contact, or
        subscribes and unsubscribes them. It holds in every audience they are in.

        Calls `PATCH /v1/contacts/{id}`.

        See https://opensend.sh/docs/sdk/contacts/update
        """
        return self._call("contacts.update", "PATCH", "/v1/contacts/:id", id, input)

    def remove(self, id: str, /) -> ContactsRemoveOutput:
        """Delete contact.

        Removes a person from the workspace and from every audience, for good.

        Calls `DELETE /v1/contacts/{id}`.

        See https://opensend.sh/docs/sdk/contacts/remove
        """
        return self._call("contacts.remove", "DELETE", "/v1/contacts/:id", id, None)


class ContactProperties(Resource):
    """Contact properties: The values a contact can hold, such as a plan: each with a
    type, and a fallback for contacts who have none.
    """

    def create(
        self,
        input: ContactPropertiesCreateInput,
        /,
    ) -> ContactPropertiesCreateOutput:
        """Create contact property.

        Names a value every contact can hold, with its type and what to use when a
        contact has none. From then on a value of another type is refused, and
        broadcasts and automations fill `{{key}}` with the value or the fallback. A
        workspace takes 100 properties at most.

        Calls `POST /v1/contact-properties`.

        See https://opensend.sh/docs/sdk/contact-properties/create
        """
        return self._call(
            "contact_properties.create",
            "POST",
            "/v1/contact-properties",
            None,
            input,
        )

    def list(
        self,
        input: ContactPropertiesListInput | None = None,
        /,
    ) -> ContactPropertiesListOutput:
        """List contact properties.

        The properties of the workspace, newest first, with their types and
        fallbacks.

        Calls `GET /v1/contact-properties`.

        See https://opensend.sh/docs/sdk/contact-properties/list
        """
        return self._call(
            "contact_properties.list",
            "GET",
            "/v1/contact-properties",
            None,
            input,
        )

    def get(self, id: str, /) -> ContactPropertiesGetOutput:
        """Retrieve contact property.

        One property with its type and its fallback.

        Calls `GET /v1/contact-properties/{id}`.

        See https://opensend.sh/docs/sdk/contact-properties/get
        """
        return self._call(
            "contact_properties.get",
            "GET",
            "/v1/contact-properties/:id",
            id,
            None,
        )

    def update(
        self,
        id: str,
        input: ContactPropertiesUpdateInput,
        /,
    ) -> ContactPropertiesUpdateOutput:
        """Update contact property.

        Changes the fallback of a property. Its key and its type stay as they are.

        Calls `PATCH /v1/contact-properties/{id}`.

        See https://opensend.sh/docs/sdk/contact-properties/update
        """
        return self._call(
            "contact_properties.update",
            "PATCH",
            "/v1/contact-properties/:id",
            id,
            input,
        )

    def remove(self, id: str, /) -> ContactPropertiesRemoveOutput:
        """Delete contact property.

        Deletes a property. The values contacts hold under its key stay on them, with
        no type and no fallback.

        Calls `DELETE /v1/contact-properties/{id}`.

        See https://opensend.sh/docs/sdk/contact-properties/remove
        """
        return self._call(
            "contact_properties.remove",
            "DELETE",
            "/v1/contact-properties/:id",
            id,
            None,
        )


class Topics(Resource):
    """Topics: The kinds of mail a reader can say yes or no to. A broadcast, an email or
    the email of an automation that is sent on a topic only reaches those who get it.
    """

    def create(self, input: TopicsCreateInput, /) -> TopicsCreateOutput:
        """Create topic.

        Makes a kind of mail readers can say yes or no to, such as product news. A
        broadcast, an email or the email of an automation that is sent on a topic
        only reaches the people who get that topic. A workspace takes 100 topics at
        most.

        Calls `POST /v1/topics`.

        See https://opensend.sh/docs/sdk/topics/create
        """
        return self._call("topics.create", "POST", "/v1/topics", None, input)

    def list(self, input: TopicsListInput | None = None, /) -> TopicsListOutput:
        """List topics.

        The topics of the workspace, newest first. Name a contact to see what that
        contact gets.

        Calls `GET /v1/topics`.

        See https://opensend.sh/docs/sdk/topics/list
        """
        return self._call("topics.list", "GET", "/v1/topics", None, input)

    def get(self, id: str, /) -> TopicsGetOutput:
        """Retrieve topic.

        One topic with what holds for a contact who never chose.

        Calls `GET /v1/topics/{id}`.

        See https://opensend.sh/docs/sdk/topics/get
        """
        return self._call("topics.get", "GET", "/v1/topics/:id", id, None)

    def update(
        self,
        id: str,
        input: TopicsUpdateInput | None = None,
        /,
    ) -> TopicsUpdateOutput:
        """Update topic.

        Changes the name, the description or who sees a topic. What holds for a
        contact who never chose cannot be changed.

        Calls `PATCH /v1/topics/{id}`.

        See https://opensend.sh/docs/sdk/topics/update
        """
        return self._call("topics.update", "PATCH", "/v1/topics/:id", id, input)

    def remove(self, id: str, /) -> TopicsRemoveOutput:
        """Delete topic.

        Deletes a topic. It is refused while something still sends on it: a broadcast
        that has not been sent, an email that waits for its time, or a step of an
        automation, in the copy you edit or the published one.

        Calls `DELETE /v1/topics/{id}`.

        See https://opensend.sh/docs/sdk/topics/remove
        """
        return self._call("topics.remove", "DELETE", "/v1/topics/:id", id, None)


class Suppressions(Resource):
    """Suppressions: The addresses nothing is sent to, because they bounced, complained
    or you put them there.
    """

    def create(self, input: SuppressionsCreateInput, /) -> SuppressionsCreateOutput:
        """Suppress an address.

        Adds an address to the suppression list, so nothing is sent to it any more.

        Calls `POST /v1/suppressions`.

        See https://opensend.sh/docs/sdk/suppressions/create
        """
        return self._call(
            "suppressions.create",
            "POST",
            "/v1/suppressions",
            None,
            input,
        )

    def list(
        self,
        input: SuppressionsListInput | None = None,
        /,
    ) -> SuppressionsListOutput:
        """List suppressed addresses.

        The addresses the workspace does not send to: the ones that bounced, the ones
        that complained and the ones added by hand. Newest first, a page at a time:
        pass next as cursor for the following page.

        Calls `GET /v1/suppressions`.

        See https://opensend.sh/docs/sdk/suppressions/list
        """
        return self._call("suppressions.list", "GET", "/v1/suppressions", None, input)

    def remove(self, id: str, /) -> SuppressionsRemoveOutput:
        """Remove a suppressed address.

        Takes an address off the suppression list, so it can be sent to again. One
        whose `removable` is `false`, such as one that complained, is refused with
        `suppression_refused`.

        Calls `DELETE /v1/suppressions/{id}`.

        See https://opensend.sh/docs/sdk/suppressions/remove
        """
        return self._call(
            "suppressions.remove",
            "DELETE",
            "/v1/suppressions/:id",
            id,
            None,
        )


class Inbound(Resource):
    """Received emails: Mail that arrived on your domains, with its text, its HTML and a
    list of its files.
    """

    def list(self, input: InboundListInput | None = None, /) -> InboundListOutput:
        """List received emails.

        The mail that arrived at the domains of the workspace, newest first. A test
        key may not read it.

        Calls `GET /v1/inbound`.

        See https://opensend.sh/docs/sdk/inbound/list
        """
        return self._call("inbound.list", "GET", "/v1/inbound", None, input)

    def get(self, id: str, /) -> InboundGetOutput:
        """Retrieve received email.

        One received email with its text, its HTML and its attached files. A test key
        may not read it.

        Calls `GET /v1/inbound/{id}`.

        See https://opensend.sh/docs/sdk/inbound/get
        """
        return self._call("inbound.get", "GET", "/v1/inbound/:id", id, None)

    def attachments(self, id: str, /) -> InboundAttachmentsOutput:
        """List attachments.

        The files attached to one received email: the name, the type, the size and
        the state of each, and the links to each one that is stored. A link needs no
        key and works for 60 minutes, so it can be handed on. A test key may not read
        them.

        Calls `GET /v1/inbound/{id}/attachments`.

        See https://opensend.sh/docs/sdk/inbound/attachments
        """
        return self._call(
            "inbound.attachments",
            "GET",
            "/v1/inbound/:id/attachments",
            id,
            None,
        )

    def attachment(
        self,
        id: str,
        input: InboundAttachmentInput,
        /,
    ) -> InboundAttachmentOutput:
        """Retrieve attachment.

        One file of a received email, with a link that downloads it while it is
        stored. The link needs no key and works for 60 minutes. A test key may not
        read it.

        Calls `GET /v1/inbound/{id}/attachments/{attachment}`.

        See https://opensend.sh/docs/sdk/inbound/attachment
        """
        return self._call(
            "inbound.attachment",
            "GET",
            "/v1/inbound/:id/attachments/:attachment",
            id,
            input,
        )

    def update(self, id: str, input: InboundUpdateInput, /) -> InboundUpdateOutput:
        """Delete attachments.

        Deletes files of one received email and frees the storage they took. The
        email stays, and each file stays in its list with the state `removed`. A file
        named twice, or deleted before, changes nothing. A test key may not.

        Calls `PATCH /v1/inbound/{id}`.

        See https://opensend.sh/docs/sdk/inbound/update
        """
        return self._call("inbound.update", "PATCH", "/v1/inbound/:id", id, input)

    def remove(self, id: str, /) -> InboundRemoveOutput:
        """Delete received email.

        Deletes one received email with every file of it that is stored, and frees
        the storage they took. Nothing deletes received mail by itself. It still
        counts toward the received emails of its month. A test key may not.

        Calls `DELETE /v1/inbound/{id}`.

        See https://opensend.sh/docs/sdk/inbound/remove
        """
        return self._call("inbound.remove", "DELETE", "/v1/inbound/:id", id, None)


class Inboxes(Resource):
    """Inboxes: Addresses your team and your agents answer from together. The mail of
    each is kept as threads, with labels, notes, drafts and a member who takes care
    of it.
    """

    def create(self, input: InboxesCreateInput, /) -> InboxesCreateOutput:
        """Create inbox.

        Gives one address of yours a shared inbox. From then on its mail is kept as
        threads, with labels, notes, drafts and a member who takes care of each. Mail
        that came before stays where it is.

        Calls `POST /v1/inboxes`.

        See https://opensend.sh/docs/sdk/inboxes/create
        """
        return self._call("inboxes.create", "POST", "/v1/inboxes", None, input)

    def list(self, input: InboxesListInput | None = None, /) -> InboxesListOutput:
        """List inboxes.

        The inboxes of the workspace, newest first, with how many threads are unread
        in each.

        Calls `GET /v1/inboxes`.

        See https://opensend.sh/docs/sdk/inboxes/list
        """
        return self._call("inboxes.list", "GET", "/v1/inboxes", None, input)

    def get(self, id: str, /) -> InboxesGetOutput:
        """Retrieve inbox.

        One inbox with its labels and its agent.

        Calls `GET /v1/inboxes/{id}`.

        See https://opensend.sh/docs/sdk/inboxes/get
        """
        return self._call("inboxes.get", "GET", "/v1/inboxes/:id", id, None)

    def update(
        self,
        id: str,
        input: InboxesUpdateInput | None = None,
        /,
    ) -> InboxesUpdateOutput:
        """Update inbox.

        Changes the name, the sender name or the agent of an inbox, turns forwarding
        to it on or off, and blocks or lets in senders. The address stays: make
        another inbox for another address.

        Calls `PATCH /v1/inboxes/{id}`.

        See https://opensend.sh/docs/sdk/inboxes/update
        """
        return self._call("inboxes.update", "PATCH", "/v1/inboxes/:id", id, input)

    def remove(self, id: str, /) -> InboxesRemoveOutput:
        """Delete inbox.

        Deletes an inbox for good, with its threads, labels, notes and drafts and the
        files that were sent from it. Its emails stay, and new mail to the address
        still arrives, except on a subdomain of a server of one's own with Cloudflare
        Email.

        Calls `DELETE /v1/inboxes/{id}`.

        See https://opensend.sh/docs/sdk/inboxes/remove
        """
        return self._call("inboxes.remove", "DELETE", "/v1/inboxes/:id", id, None)


class Labels(Resource):
    """Labels: What the threads of an inbox are sorted by. Each inbox has labels of its
    own.
    """

    def create(self, id: str, input: LabelsCreateInput, /) -> LabelsCreateOutput:
        """Create label.

        Makes a label for the threads of one inbox, such as Billing. An inbox takes
        100 labels at most, and `inboxes.get` lists them.

        Calls `POST /v1/inboxes/{id}/labels`.

        See https://opensend.sh/docs/sdk/labels/create
        """
        return self._call("labels.create", "POST", "/v1/inboxes/:id/labels", id, input)

    def update(self, id: str, input: LabelsUpdateInput, /) -> LabelsUpdateOutput:
        """Update label.

        Changes the name or the colour of a label, on every thread that has it.

        Calls `PATCH /v1/inboxes/{id}/labels/{label}`.

        See https://opensend.sh/docs/sdk/labels/update
        """
        return self._call(
            "labels.update",
            "PATCH",
            "/v1/inboxes/:id/labels/:label",
            id,
            input,
        )

    def remove(self, id: str, input: LabelsRemoveInput, /) -> LabelsRemoveOutput:
        """Delete label.

        Deletes a label and takes it off every thread. The threads stay.

        Calls `DELETE /v1/inboxes/{id}/labels/{label}`.

        See https://opensend.sh/docs/sdk/labels/remove
        """
        return self._call(
            "labels.remove",
            "DELETE",
            "/v1/inboxes/:id/labels/:label",
            id,
            input,
        )


class Threads(Resource):
    """Threads: The conversations of your inboxes, with the mail that arrived and the
    mail you sent. Search and sort them, answer one or forward it.
    """

    def list(self, input: ThreadsListInput | None = None, /) -> ThreadsListOutput:
        """List threads.

        The threads of your inboxes, the one that was active last first. Search their
        emails with `q`, or narrow them by inbox, folder, label, assignee and whether
        they were read.

        Calls `GET /v1/threads`.

        See https://opensend.sh/docs/sdk/threads/list
        """
        return self._call("threads.list", "GET", "/v1/threads", None, input)

    def get(self, id: str, /) -> ThreadsGetOutput:
        """Retrieve thread.

        One thread with the notes of your team and the drafts that wait in it.
        `threads.emails` answers its emails.

        Calls `GET /v1/threads/{id}`.

        See https://opensend.sh/docs/sdk/threads/get
        """
        return self._call("threads.get", "GET", "/v1/threads/:id", id, None)

    def emails(
        self,
        id: str,
        input: ThreadsEmailsInput | None = None,
        /,
    ) -> ThreadsEmailsOutput:
        """List the emails of a thread.

        What was received and sent in one thread, oldest first, each with its text,
        its HTML and links to its files. When they are very long, the older ones of
        the page come without their text and say so. Reading them this way marks
        nothing as read.

        Calls `GET /v1/threads/{id}/emails`.

        See https://opensend.sh/docs/sdk/threads/emails
        """
        return self._call("threads.emails", "GET", "/v1/threads/:id/emails", id, input)

    def reply(
        self,
        id: str,
        input: ThreadsReplyInput | None = None,
        /,
        *,
        idempotency_key: str | None = None,
    ) -> ThreadsReplyOutput:
        """Reply in a thread.

        Answers an email from the address of its inbox and keeps the answer in the
        thread. It goes to who wrote it, or to the address they asked for answers at.
        To let somebody read it first, make a draft instead.

        Calls `POST /v1/threads/{id}/reply`.

        See https://opensend.sh/docs/sdk/threads/reply
        """
        return self._call(
            "threads.reply",
            "POST",
            "/v1/threads/:id/reply",
            id,
            input,
            idempotency_key,
        )

    def forward(
        self,
        id: str,
        input: ThreadsForwardInput,
        /,
        *,
        idempotency_key: str | None = None,
    ) -> ThreadsForwardOutput:
        """Forward an email of a thread.

        Sends an email of a thread on to somebody else from the address of its inbox,
        under what you write, with its files. The forward stays in the thread, and so
        does an answer to it. It passes on what the email says, so it needs
        `emails:read` too.

        Calls `POST /v1/threads/{id}/forward`.

        See https://opensend.sh/docs/sdk/threads/forward
        """
        return self._call(
            "threads.forward",
            "POST",
            "/v1/threads/:id/forward",
            id,
            input,
            idempotency_key,
        )

    def update(
        self,
        id: str,
        input: ThreadsUpdateInput | None = None,
        /,
    ) -> ThreadsUpdateOutput:
        """Update thread.

        Moves a thread to another folder, marks it as read or unread, changes its
        labels or gives it to a member. What you leave out stays as it is.

        Calls `PATCH /v1/threads/{id}`.

        See https://opensend.sh/docs/sdk/threads/update
        """
        return self._call("threads.update", "PATCH", "/v1/threads/:id", id, input)

    def remove(self, id: str, /) -> ThreadsRemoveOutput:
        """Delete thread.

        Deletes a thread at once and for good, with its notes, its drafts and the
        files that were sent from it. To be able to bring it back for 30 days, move
        it to the trash with `threads.update` instead. Its emails stay among the sent
        and the received ones.

        Calls `DELETE /v1/threads/{id}`.

        See https://opensend.sh/docs/sdk/threads/remove
        """
        return self._call("threads.remove", "DELETE", "/v1/threads/:id", id, None)


class Notes(Resource):
    """Notes: What your team writes on a thread for each other. It is never sent."""

    def create(self, id: str, input: NotesCreateInput, /) -> NotesCreateOutput:
        """Add note.

        Writes a note on a thread for your team. The people you write with never see
        it, and it is never sent.

        Calls `POST /v1/threads/{id}/notes`.

        See https://opensend.sh/docs/sdk/notes/create
        """
        return self._call("notes.create", "POST", "/v1/threads/:id/notes", id, input)

    def remove(self, id: str, input: NotesRemoveInput, /) -> NotesRemoveOutput:
        """Delete note.

        Deletes a note from a thread.

        Calls `DELETE /v1/threads/{id}/notes/{note}`.

        See https://opensend.sh/docs/sdk/notes/remove
        """
        return self._call(
            "notes.remove",
            "DELETE",
            "/v1/threads/:id/notes/:note",
            id,
            input,
        )


class Drafts(Resource):
    """Drafts: Emails that wait for somebody to read them before they are sent, written
    by your team, a program or the agent of an inbox.
    """

    def create(
        self,
        input: DraftsCreateInput | None = None,
        /,
        *,
        idempotency_key: str | None = None,
    ) -> DraftsCreateOutput:
        """Create draft.

        Writes an email for your team to look at before it is sent: a new one from an
        inbox, or an answer or a forward of an email in a thread. An email has one
        unsent reply at a time, so when somebody started it you get theirs back,
        unchanged.

        Calls `POST /v1/drafts`.

        See https://opensend.sh/docs/sdk/drafts/create
        """
        return self._call(
            "drafts.create",
            "POST",
            "/v1/drafts",
            None,
            input,
            idempotency_key,
        )

    def list(self, input: DraftsListInput | None = None, /) -> DraftsListOutput:
        """List drafts.

        The drafts that were not sent yet, the one that changed last first.

        Calls `GET /v1/drafts`.

        See https://opensend.sh/docs/sdk/drafts/list
        """
        return self._call("drafts.list", "GET", "/v1/drafts", None, input)

    def get(self, id: str, /) -> DraftsGetOutput:
        """Retrieve draft.

        One draft with its text and its files. One that was sent is still there, and
        `sentId` names the email it became.

        Calls `GET /v1/drafts/{id}`.

        See https://opensend.sh/docs/sdk/drafts/get
        """
        return self._call("drafts.get", "GET", "/v1/drafts/:id", id, None)

    def update(
        self,
        id: str,
        input: DraftsUpdateInput | None = None,
        /,
    ) -> DraftsUpdateOutput:
        """Update draft.

        Changes a draft that was not sent yet. What you leave out stays as it is.

        Calls `PATCH /v1/drafts/{id}`.

        See https://opensend.sh/docs/sdk/drafts/update
        """
        return self._call("drafts.update", "PATCH", "/v1/drafts/:id", id, input)

    def remove(self, id: str, /) -> DraftsRemoveOutput:
        """Delete draft.

        Deletes a draft that was not sent yet, with its files.

        Calls `DELETE /v1/drafts/{id}`.

        See https://opensend.sh/docs/sdk/drafts/remove
        """
        return self._call("drafts.remove", "DELETE", "/v1/drafts/:id", id, None)

    def send(
        self,
        id: str,
        input: DraftsSendInput | None = None,
        /,
        *,
        idempotency_key: str | None = None,
    ) -> DraftsSendOutput:
        """Send draft.

        Sends a draft from the address of its inbox. It needs an address to go to and
        a text, and a new email needs a subject. A reply or a forward without one
        gets the subject of its thread. A forward takes the email it is about along,
        with its files unless `withFiles` is `false`, and needs `emails:read` too.

        Calls `POST /v1/drafts/{id}/send`.

        See https://opensend.sh/docs/sdk/drafts/send
        """
        return self._call(
            "drafts.send",
            "POST",
            "/v1/drafts/:id/send",
            id,
            input,
            idempotency_key,
        )

    def write(self, input: DraftsWriteInput, /) -> DraftsWriteOutput:
        """Write draft text.

        Has a model write the text of an email from what you ask for, in the tone of
        the inbox. For an answer it reads the thread first. Nothing is saved and
        nothing is sent: put the text into a draft yourself.

        Calls `POST /v1/drafts/write`.

        See https://opensend.sh/docs/sdk/drafts/write
        """
        return self._call("drafts.write", "POST", "/v1/drafts/write", None, input)


class Logs(Resource):
    """Logs: The requests your API keys made, each with its answer."""

    def list(self, input: LogsListInput | None = None, /) -> LogsListOutput:
        """List logs.

        Every request an API key has made, newest first, by method, outcome and time.

        Calls `GET /v1/logs`.

        See https://opensend.sh/docs/sdk/logs/list
        """
        return self._call("logs.list", "GET", "/v1/logs", None, input)

    def get(self, id: str, /) -> LogsGetOutput:
        """Retrieve log.

        One request: what was asked, what was answered and how long it took.

        Calls `GET /v1/logs/{id}`.

        See https://opensend.sh/docs/sdk/logs/get
        """
        return self._call("logs.get", "GET", "/v1/logs/:id", id, None)


class Workspace(Resource):
    """Workspace: The workspace itself: its name, plan, usage, limits and unsubscribe
    page.
    """

    def get(self) -> WorkspaceGetOutput:
        """Retrieve workspace.

        The workspace this credential acts for: its plan, every limit with what is
        used, and who is asking.

        Calls `GET /v1/workspace`.

        See https://opensend.sh/docs/sdk/workspace/get
        """
        return self._call("workspace.get", "GET", "/v1/workspace", None, None)

    def update(
        self,
        input: WorkspaceUpdateInput | None = None,
        /,
    ) -> WorkspaceUpdateOutput:
        """Update workspace.

        Renames the workspace, sets or removes its picture, sets where invoices go,
        sets the reply address its messages get by default, or replaces the page a
        recipient sees after they unsubscribe.

        Calls `PATCH /v1/workspace`.

        See https://opensend.sh/docs/sdk/workspace/update
        """
        return self._call("workspace.update", "PATCH", "/v1/workspace", None, input)


class Members(Resource):
    """Members: The people in the workspace and what each one may do."""

    def invite(self, input: MembersInviteInput, /) -> MembersInviteOutput:
        """Invite member.

        Invites a person to the workspace by email, with the role they will hold. The
        invitation counts toward the `members` limit of the plan at once, and the
        person can join with it for 7 days.

        Calls `POST /v1/members`.

        See https://opensend.sh/docs/sdk/members/invite
        """
        return self._call("members.invite", "POST", "/v1/members", None, input)

    def list(self, input: MembersListInput | None = None, /) -> MembersListOutput:
        """List members.

        The people in the workspace and the invitations still waiting for an answer.

        Calls `GET /v1/members`.

        See https://opensend.sh/docs/sdk/members/list
        """
        return self._call("members.list", "GET", "/v1/members", None, input)

    def update(
        self,
        id: str,
        input: MembersUpdateInput | None = None,
        /,
    ) -> MembersUpdateOutput:
        """Update member.

        Changes the role of a person, or sends an invitation again. A new role that
        cannot make API keys signs out the programs the person signed in.

        Calls `PATCH /v1/members/{id}`.

        See https://opensend.sh/docs/sdk/members/update
        """
        return self._call("members.update", "PATCH", "/v1/members/:id", id, input)

    def remove(self, id: str, /) -> MembersRemoveOutput:
        """Remove member.

        Removes a person, or withdraws an invitation, from the workspace. When an
        invitation that is still open is withdrawn, the invited address gets an email
        that says so. The owner cannot be removed. The programs the person signed in
        are signed out, and an API key they made by hand keeps working.

        Calls `DELETE /v1/members/{id}`.

        See https://opensend.sh/docs/sdk/members/remove
        """
        return self._call("members.remove", "DELETE", "/v1/members/:id", id, None)


class Server(Resource):
    """Server: The server itself, where a team hosts the product: whether anybody may
    sign up, and what each workspace on it may use.
    """

    def get(self) -> ServerGetOutput:
        """Retrieve server settings.

        The settings of a server a team hosts itself: whether anybody may sign up,
        and what each workspace on it may use.

        Calls `GET /v1/server`.

        See https://opensend.sh/docs/sdk/server/get
        """
        return self._call("server.get", "GET", "/v1/server", None, None)

    def inspect(self) -> ServerInspectOutput:
        """Inspect how the server sends.

        How a server a team hosts itself sends email: with the engine on the server,
        or through Nextmail, OpenEmail, Cloudflare Email or Amazon SES. It says
        whether a key is saved and never the key. Only the owner of the server,
        signed in, is told how many domains it holds, and on our cloud it says the
        email goes through Nextmail.

        Calls `GET /v1/server/sending`.

        See https://opensend.sh/docs/sdk/server/inspect
        """
        return self._call("server.inspect", "GET", "/v1/server/sending", None, None)


class Account(Resource):
    """Account: Who is calling: the key or the person behind a request, and what it may
    do.
    """

    def get(self) -> AccountGetOutput:
        """Retrieve account.

        Who is asking and every workspace they can open. A workspace a person was
        invited to is not one of them until they join it.

        Calls `GET /v1/account`.

        See https://opensend.sh/docs/sdk/account/get
        """
        return self._call("account.get", "GET", "/v1/account", None, None)


class Methods(Resource):
    """Methods: This API described as data: every method with its schemas, for tools
    that build on it.
    """

    def list(self, input: MethodsListInput | None = None, /) -> MethodsListOutput:
        """List methods.

        Everything this API can do: each method with its route, its tool name, the
        scope it needs and a sample input.

        Calls `GET /v1/methods`.

        See https://opensend.sh/docs/sdk/methods/list
        """
        return self._call("methods.list", "GET", "/v1/methods", None, input)


class Ask(Resource):
    """Assistant: Ask about the workspace in plain words. A change it wants to make
    comes back as a proposal to confirm.
    """

    def send(self, input: AskSendInput, /) -> AskSendOutput:
        """Ask the assistant.

        Answers a question about the workspace by looking it up with the methods of
        this API. The question can carry files, such as a list of contacts, an email
        or a screenshot. A change is never carried out by asking: the answer holds
        the change it proposes, and sending that back as run carries it out.

        Calls `POST /v1/ask`.

        See https://opensend.sh/docs/sdk/ask/send
        """
        return self._call("ask.send", "POST", "/v1/ask", None, input)


class OpenSend(Client):
    """The OpenSend API.

    Made with no arguments, it reads the key from `OPENSEND_API_KEY` and the address
    from `OPENSEND_API_URL`, and calls https://api.opensend.sh when that is empty.
    Every resource of the API is an attribute, and every method of a resource is one
    call.
    """

    @cached_property
    def emails(self) -> Emails:
        """Emails: Send one email or a batch, schedule it for later, and read what
        happened to it.
        """
        return Emails(self)

    @cached_property
    def broadcasts(self) -> Broadcasts:
        """Broadcasts: One email for a whole audience, sent now or at a time you choose.
        """
        return Broadcasts(self)

    @cached_property
    def audiences(self) -> Audiences:
        """Audiences: The lists your broadcasts go to."""
        return Audiences(self)

    @cached_property
    def templates(self) -> Templates:
        """Templates: Emails you keep and reuse. A template has variables, and it is
        sent in the version you published.
        """
        return Templates(self)

    @cached_property
    def automations(self) -> Automations:
        """Automations: Flows that start from a trigger and walk each person through
        emails, waits and conditions. You edit a copy, and publishing makes it the
        one that runs.
        """
        return Automations(self)

    @cached_property
    def runs(self) -> Runs:
        """Runs: One run for each time a person goes through an automation: where they
        are, and what every step did.
        """
        return Runs(self)

    @cached_property
    def events(self) -> Events:
        """Events: What your app tells the workspace about a person. An event starts
        automations, lets waiting runs go on, and can end them.
        """
        return Events(self)

    @cached_property
    def metrics(self) -> Metrics:
        """Metrics: What you sent, counted by day and by domain, with the rates."""
        return Metrics(self)

    @cached_property
    def domains(self) -> Domains:
        """Domains: The domains you send from and receive on, their DNS records and
        their tracking settings.
        """
        return Domains(self)

    @cached_property
    def api_keys(self) -> ApiKeys:
        """API keys: The keys a program calls this API with."""
        return ApiKeys(self)

    @cached_property
    def webhooks(self) -> Webhooks:
        """Webhooks: Addresses of yours that are told, with a signed request, when
        something happens to an email.
        """
        return Webhooks(self)

    @cached_property
    def imports(self) -> Imports:
        """Imports: Bring an account over from Resend: its domains, contacts, templates,
        inboxes and more, with a report of what came and what did not.
        """
        return Imports(self)

    @cached_property
    def images(self) -> Images:
        """Images: The images of your emails, served from here. One is copied from its
        address, so it keeps loading when it moves or goes away on its own site, or
        uploaded as a file.
        """
        return Images(self)

    @cached_property
    def billing(self) -> Billing:
        """Billing: The plans, a checkout for a new plan, the customer portal and the
        invoices.
        """
        return Billing(self)

    @cached_property
    def contacts(self) -> Contacts:
        """Contacts: The people of the workspace, each once, with their properties,
        their audiences and whether they still want your mail.
        """
        return Contacts(self)

    @cached_property
    def contact_properties(self) -> ContactProperties:
        """Contact properties: The values a contact can hold, such as a plan: each with
        a type, and a fallback for contacts who have none.
        """
        return ContactProperties(self)

    @cached_property
    def topics(self) -> Topics:
        """Topics: The kinds of mail a reader can say yes or no to. A broadcast, an
        email or the email of an automation that is sent on a topic only reaches
        those who get it.
        """
        return Topics(self)

    @cached_property
    def suppressions(self) -> Suppressions:
        """Suppressions: The addresses nothing is sent to, because they bounced,
        complained or you put them there.
        """
        return Suppressions(self)

    @cached_property
    def inbound(self) -> Inbound:
        """Received emails: Mail that arrived on your domains, with its text, its HTML
        and a list of its files.
        """
        return Inbound(self)

    @cached_property
    def inboxes(self) -> Inboxes:
        """Inboxes: Addresses your team and your agents answer from together. The mail
        of each is kept as threads, with labels, notes, drafts and a member who takes
        care of it.
        """
        return Inboxes(self)

    @cached_property
    def labels(self) -> Labels:
        """Labels: What the threads of an inbox are sorted by. Each inbox has labels of
        its own.
        """
        return Labels(self)

    @cached_property
    def threads(self) -> Threads:
        """Threads: The conversations of your inboxes, with the mail that arrived and
        the mail you sent. Search and sort them, answer one or forward it.
        """
        return Threads(self)

    @cached_property
    def notes(self) -> Notes:
        """Notes: What your team writes on a thread for each other. It is never sent."""
        return Notes(self)

    @cached_property
    def drafts(self) -> Drafts:
        """Drafts: Emails that wait for somebody to read them before they are sent,
        written by your team, a program or the agent of an inbox.
        """
        return Drafts(self)

    @cached_property
    def logs(self) -> Logs:
        """Logs: The requests your API keys made, each with its answer."""
        return Logs(self)

    @cached_property
    def workspace(self) -> Workspace:
        """Workspace: The workspace itself: its name, plan, usage, limits and
        unsubscribe page.
        """
        return Workspace(self)

    @cached_property
    def members(self) -> Members:
        """Members: The people in the workspace and what each one may do."""
        return Members(self)

    @cached_property
    def server(self) -> Server:
        """Server: The server itself, where a team hosts the product: whether anybody
        may sign up, and what each workspace on it may use.
        """
        return Server(self)

    @cached_property
    def account(self) -> Account:
        """Account: Who is calling: the key or the person behind a request, and what it
        may do.
        """
        return Account(self)

    @cached_property
    def methods(self) -> Methods:
        """Methods: This API described as data: every method with its schemas, for tools
        that build on it.
        """
        return Methods(self)

    @cached_property
    def ask(self) -> Ask:
        """Assistant: Ask about the workspace in plain words. A change it wants to make
        comes back as a proposal to confirm.
        """
        return Ask(self)
