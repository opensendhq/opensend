import {
  DOCS_HTTP,
  DOCS_JSON,
  DOCS_TS,
  docsCode,
  docsList,
  docsNote,
  docsSteps,
  docsText,
  docsView,
  docsWalkthrough,
} from '@/constants/docs'
import { DOCS_VIEWS } from '@/constants/docs-views'
import { docsAnswer, docsExample } from '@/constants/docs-examples'
import { DOCS_HEADS } from '@/constants/docs-heads'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import { DOCS_SCENE_MARKS, DOCS_SCENES } from '@/constants/docs-scenes'
import type { DocsPage } from '@/types/interfaces/docs'
import {
  DASHBOARD_WEBHOOK_DELIVERY_HEADER,
  DASHBOARD_WEBHOOK_EVENT_HEADER,
  DASHBOARD_WEBHOOK_SIGNATURE_HEADER,
  DASHBOARD_WEBHOOK_TOLD_MAX,
} from '@repo/api/constants/dashboard-webhooks'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import {
  DOCS_HOOK_TIMEOUT_SECONDS,
  DOCS_RETRY_TRIES,
  DOCS_RETRY_WAITS,
} from '@/constants/docs-deliveries'
import {
  DOCS_SAMPLE_WEBHOOKS_CREATE,
  DOCS_SAMPLE_WEBHOOKS_DELIVERIES,
  DOCS_SAMPLE_WEBHOOKS_REDELIVER,
  DOCS_SAMPLE_WEBHOOKS_TEST,
  DOCS_SAMPLE_WEBHOOKS_UPDATE,
} from '@/constants/docs-samples/webhooks.generated'

export const DOCS_DELIVERY_HEADERS: string = Object.entries(DOCS_INDEX.delivery.headers)
  .map(([name, value]) => `${name}: ${value}`)
  .join('\n')

export const DOCS_PAGE_WEBHOOKS: DocsPage = {
  ...DOCS_HEADS.WEBHOOKS,
  sections: [
    {
      id: 'dashboard',
      title: 'In the dashboard',
      blocks: [
        docsText('Four steps add an endpoint without code. Choose a step to see its screen.'),
        docsWalkthrough(
          'Add a webhook in the dashboard',
          FEATURE_TONES.BLUE,
          {
            id: 'open',
            title: 'Open Webhooks',
            text: 'Open Webhooks in the sidebar, then press Add webhook or `N`.',
            scene: DOCS_SCENES.WEBHOOKS,
            mark: DOCS_SCENE_MARKS.ADD_WEBHOOK,
          },
          {
            id: 'endpoint',
            title: 'Name the endpoint',
            text: 'Give the public `https://` address that takes the POST and choose the events it gets. Then press Enter.',
            scene: DOCS_SCENES.WEBHOOK_ADD,
            mark: DOCS_SCENE_MARKS.CREATE_SUBMIT,
          },
          {
            id: 'secret',
            title: 'Copy the signing secret',
            text: 'The secret that signs every request to this endpoint is shown this once. Store it where your endpoint reads it.',
            scene: DOCS_SCENES.WEBHOOK_SECRET,
            mark: DOCS_SCENE_MARKS.COPY_SECRET,
          },
          {
            id: 'deliveries',
            title: 'Watch the deliveries',
            text: 'Open the menu at the end of the row. Send test event posts one signed sample, and See deliveries lists each delivery with the status your endpoint answered. Redeliver, in the menu of a delivery, posts it again now.',
            scene: DOCS_SCENES.WEBHOOK_DELIVERIES,
            mark: DOCS_SCENE_MARKS.WEBHOOK_DELIVERIES,
          },
        ),
      ],
    },
    {
      id: 'add',
      title: 'Add an endpoint',
      blocks: [
        docsText(
          'Give a public `https://` address that takes a POST, and the events you want. Without `events` the endpoint gets every event there is on the day you make it. `format` is `native`, which this page describes, or `resend`, the headers, the signature and the body an endpoint built for Resend reads: <resend>Coming from Resend</resend> has more. An IP address, `localhost` and private names are refused with `webhook_url`.',
        ),
        docsText(
          `One event goes to at most ${DASHBOARD_WEBHOOK_TOLD_MAX} endpoints: the newest that asked for it.`,
        ),
        docsExample(DOCS_SAMPLE_WEBHOOKS_CREATE),
        docsText(
          'The answer holds the `secret` that signs every request to this endpoint. It is shown this once, so store it now.',
        ),
        docsAnswer(DOCS_SAMPLE_WEBHOOKS_CREATE),
      ],
    },
    {
      id: 'request',
      title: 'What your endpoint gets',
      blocks: [
        docsText('Each event is one POST with a JSON body and these headers.'),
        docsCode(DOCS_HTTP, DOCS_DELIVERY_HEADERS),
        docsList(
          `\`${DASHBOARD_WEBHOOK_SIGNATURE_HEADER}\`: the time and the signature of the request.`,
          `\`${DASHBOARD_WEBHOOK_EVENT_HEADER}\`: the type of the event.`,
          `\`${DASHBOARD_WEBHOOK_DELIVERY_HEADER}\`: the id of this delivery. It is the same on every retry, so use it to ignore a repeat.`,
        ),
        docsText(
          'The body has the id of the event, its `type`, when it happened, and `data`. For an email event `data` holds the id of the email, its sender, recipients, subject and tags, a `detail`, when it was made, its `templateId` and `broadcastId`, and its `mode`. `email.received` holds the received email instead. For a contact, a topic or a domain event it is the contact, the topic or the domain as `contacts.get`, `topics.get` and `domains.get` answer it, and for a suppression event the entry as `suppressions.list` answers it. What an inbox event holds is described below, under Inboxes.',
        ),
        docsCode(DOCS_JSON, JSON.stringify(JSON.parse(DOCS_INDEX.delivery.body), null, 2)),
      ],
    },
    {
      id: 'verify',
      title: 'Check the signature',
      blocks: [
        docsText(
          'Anyone can post to a public address, so check that a request is yours before you trust it. The SDK does it in one call, on the raw body exactly as it arrived.',
        ),
        docsCode(DOCS_TS, DOCS_INDEX.snippets.webhookHandler),
        docsText(
          '`verifyWebhook` returns the event, or throws with the code `invalid_signature`. It also refuses a request older than five minutes, so a captured request cannot be replayed later. `toleranceSeconds` changes that window.',
        ),
        docsText('Without the SDK, check it by hand.'),
        docsSteps(
          `Read \`t\` and \`v1\` from the header, which looks like \`t=1795771800,v1=5bc6d3d5...\`.`,
          'Join `t`, a dot and the raw body: `1795771800.{"id":"evt_10",...}`.',
          'Compute the HMAC-SHA256 of that text with your secret as the key, as lowercase hex.',
          'Compare it with `v1` in constant time, and refuse the request when `t` is more than five minutes away from now.',
        ),
        docsNote(
          `The example request above is real. Signed with the secret \`${DOCS_INDEX.delivery.secret}\`, its body gives exactly the signature shown, so you can test your own check against it.`,
        ),
        docsText(
          'Does a signature not match? Paste the request into the <toolWebhookSignatureChecker>webhook signature checker</toolWebhookSignatureChecker>. It says whether the body, the secret, the time or the encoding is at fault, and it runs in your browser.',
        ),
      ],
    },
    {
      id: 'retries',
      title: 'Answers and retries',
      blocks: [
        docsText(
          `Answer with any \`2xx\` status within ${DOCS_HOOK_TIMEOUT_SECONDS} seconds. Anything else counts as a failure, and so does a redirect: it is not followed.`,
        ),
        docsText(
          `A failed delivery is tried again after ${DOCS_RETRY_WAITS}. After ${DOCS_RETRY_TRIES} tries it is marked \`failed\` and left alone.`,
        ),
        docsText(
          'Every delivery is kept forever, with its state, the status your endpoint answered with, and what went wrong.',
        ),
        docsExample(DOCS_SAMPLE_WEBHOOKS_DELIVERIES),
        docsText(
          'Once a failing endpoint is fixed, you need not wait for the next retry: redeliver the delivery. It posts the same event with the same id now, under a new signature, and counts as one more try. A redelivery that fails is tried again later while the delivery has tries left.',
        ),
        docsExample(DOCS_SAMPLE_WEBHOOKS_REDELIVER),
      ],
    },
    {
      id: 'test',
      title: 'Try it out',
      blocks: [
        docsText(
          'Post one signed sample event to an endpoint, and get back what the endpoint answered. The sample is the first event the endpoint asked for. For an email event its data is a short sample email, marked as a test.',
        ),
        docsExample(DOCS_SAMPLE_WEBHOOKS_TEST),
        docsText(
          'To stop an endpoint without losing it, set its `status` to `disabled`. Nothing is kept for it while it is off, and its deliveries waiting for a retry are marked `failed`.',
        ),
        docsExample(DOCS_SAMPLE_WEBHOOKS_UPDATE),
      ],
    },
    {
      id: 'people',
      title: 'Contacts and topics',
      blocks: [
        docsText(
          'Seven events follow the people of a workspace and what they choose. Ask for them by name, or make an endpoint without `events` to get every one.',
        ),
        docsList(
          '`contact.created`: a contact is added, by a method, the Resend API of this service, an automation step that adds a person to an audience, or the import of a CSV file in the dashboard, which adds each row on its own.',
          '`contact.updated`: the names, the status, the properties, the unsubscribe reason or the audiences of a contact change. Unsubscribing and subscribing again count, from the API, the page a reader opens or the one-click request of a mail app.',
          '`contact.deleted`: a contact is deleted. `data` is the contact as it last was.',
          '`contact.topics.updated`: what a contact chose for one or more topics changes. `data.topics` holds only those topics, each with its new `subscription`. A choice that is cleared shows the default of the topic.',
          '`topic.created`, `topic.updated` and `topic.deleted`: the topic itself changes.',
          'A write that changes nothing tells nothing, and one that changes both a contact and its topics tells both events.',
          'The import from Resend and deleting an audience change many contacts at once and tell nothing for them.',
          'An endpoint you made before these events existed keeps its list. Add them with `webhooks.update`, or with Change events in the dashboard.',
          "An endpoint in the `resend` format gets them in Resend's own shape: `{ id, audience_id, segment_ids, created_at, updated_at, email, first_name, last_name, unsubscribed }` for a contact, `{ email, topics }` for its choices, and `{ id, name, description, default_subscription, deleted, created_at, updated_at }` for a topic.",
        ),
      ],
    },
    {
      id: 'domains',
      title: 'Domains and the suppression list',
      blocks: [
        docsText(
          'Five more events follow your domains and the addresses nothing is sent to, under the names Resend uses.',
        ),
        docsList(
          '`domain.created` and `domain.deleted`: a domain is added or removed.',
          '`domain.updated`: its status, its records or its tracking change, whether you checked it or the platform did. A check that finds nothing new tells nothing.',
          '`suppression.added`: an address is put on the suppression list, by you or after a bounce or a complaint. The platform keeps the list and says so a moment later.',
          '`suppression.removed`: you take an address off the list, with `suppressions.remove` or in the dashboard. An entry that is not `removable`, as that of an address that complained, cannot be taken off.',
          "In the `resend` format a domain is `{ id, name, status, created_at, region, capabilities, records }`, each record `{ record, name, type, ttl, status, value, priority }`, and an entry of the list `{ id, email, origin, source_id, created_at }`, where `origin` is `bounce`, `complaint` or `manual` and `source_id` is always `null`.",
        ),
      ],
    },
    {
      id: 'inboxes',
      title: 'Inboxes',
      blocks: [
        docsText(
          'More events follow your inboxes: the inbox itself, its threads, its emails and its drafts. <inboxes>Inboxes</inboxes> lists each with when it is sent, and shows the data of one.',
        ),
        docsList(
          '`data` names what the event is about by its ids, as `inboxId`, `threadId`, `emailId` and `draftId`, with the inbox, the thread, the email or the draft beside them as its list shows it. The text of an email is not in it: read that with `threads.emails` or `drafts.get`.',
          '`data.source` says who caused it: `dashboard`, `api`, `agent` or `system`. So a program can leave out what it did itself.',
          'An email that arrives in an inbox tells both `email.received` and `inbox.email.received`. One that leaves from it tells `inbox.email.sent` beside the events of any email you send. Ask for the one your code needs.',
          "In the `resend` format they come in Resend's own shape, with `inbox_id`, `thread_id`, `email_id` and `draft_id`.",
          'An endpoint you made before these events existed keeps its list. Add them with `webhooks.update`, or with Change events in the dashboard.',
        ),
      ],
    },
    {
      id: 'events',
      title: 'Every event',
      blocks: [docsView(DOCS_VIEWS.EVENTS)],
    },
  ],
}
