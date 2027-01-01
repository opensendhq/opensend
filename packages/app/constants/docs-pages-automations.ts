import { DASHBOARD_AUTOMATION_STARTERS } from '@/constants/dashboard-automation-starters'
import { DASHBOARD_AUTOMATION_STARTER_IDS } from '@/constants/dashboard-automation-starter-ids'
import {
  DOCS_JSON,
  DOCS_TS,
  docsCode,
  docsList,
  docsNote,
  docsTable,
  docsTableOf,
  docsText,
  docsWalkthrough,
} from '@/constants/docs'
import { docsAnswer, docsExample } from '@/constants/docs-examples'
import { DOCS_HEADS } from '@/constants/docs-heads'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import { DOCS_SCENE_MARKS, DOCS_SCENES } from '@/constants/docs-scenes'
import { docsServerFrom, docsServerNext } from '@/constants/docs-server-release'
import {
  SITE_SERVER_CLOUDFLARE_VERSION,
  SITE_SERVER_WAITS_VERSION,
} from '@/constants/site-server-versions'
import {
  DOCS_SAMPLE_AUTOMATIONS_BACKFILL,
  DOCS_SAMPLE_AUTOMATIONS_CREATE,
  DOCS_SAMPLE_AUTOMATIONS_ENROLL,
  DOCS_SAMPLE_AUTOMATIONS_PAUSE,
  DOCS_SAMPLE_AUTOMATIONS_PUBLISH,
  DOCS_SAMPLE_AUTOMATIONS_RESTORE,
  DOCS_SAMPLE_AUTOMATIONS_TEST,
  DOCS_SAMPLE_AUTOMATIONS_VERSION,
  DOCS_SAMPLE_AUTOMATIONS_VERSIONS,
} from '@/constants/docs-samples/automations.generated'
import {
  DOCS_SAMPLE_EVENTS_CREATE,
  DOCS_SAMPLE_EVENTS_GET,
  DOCS_SAMPLE_EVENTS_SEND,
} from '@/constants/docs-samples/events.generated'
import {
  DOCS_SAMPLE_RUNS_CANCEL,
  DOCS_SAMPLE_RUNS_GET,
  DOCS_SAMPLE_RUNS_LIST,
  DOCS_SAMPLE_RUNS_RETRY,
} from '@/constants/docs-samples/runs.generated'
import type { DashboardAutomationStarterId } from '@/types/types/dashboard-automations'
import type { DocsPage } from '@/types/interfaces/docs'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import {
  DASHBOARD_DOCS_AI_STEPS,
  DASHBOARD_DOCS_CAP_SETTINGS,
  DASHBOARD_DOCS_LOOP_STEPS,
  DASHBOARD_DOCS_SHARES_STEPS,
} from '@repo/api/constants/dashboard-docs-automations'
import {
  DASHBOARD_AI_ANSWER_MAX,
  DASHBOARD_AI_PROMPT_MAX,
  DASHBOARD_AUTOMATION_BRANCHES_MAX,
  DASHBOARD_AUTOMATION_CHOICES_MAX,
  DASHBOARD_AUTOMATION_CONDITIONS_MAX,
  DASHBOARD_AUTOMATION_EXITS_MAX,
  DASHBOARD_RUN_INLINE_MAX,
  DASHBOARD_AUTOMATION_DAYS_MAX,
  DASHBOARD_AUTOMATION_LOOP_MAX,
  DASHBOARD_AUTOMATION_SHARES_MAX,
  DASHBOARD_CAP_EMAILS_MAX,
  DASHBOARD_CAP_PRIOR_MAX,
  DASHBOARD_SWEEP_CHUNK,
  DASHBOARD_AI_FILLED_MAX,
  DASHBOARD_ANSWERS_PER_DAY,
  DASHBOARD_ANSWERS_PER_WINDOW,
  DASHBOARD_AUTOMATION_DEPTH_MAX,
  DASHBOARD_CHAINED_PER_WINDOW,
  DASHBOARD_AUTOMATION_FLOW_MAX_BYTES,
  DASHBOARD_AUTOMATION_STEPS_MAX,
  DASHBOARD_AUTOMATION_STEP_KINDS,
  DASHBOARD_CONDITION_KINDS,
  DASHBOARD_CONDITION_OPERATORS,
  DASHBOARD_EVENT_DATA_MAX_BYTES,
  DASHBOARD_RUNS_PER_TICK,
  DASHBOARD_RUN_REASONS,
  DASHBOARD_RUN_STATUSES,
  DASHBOARD_SYSTEM_EVENTS,
} from '@repo/api/constants/dashboard-automations'
import {
  DASHBOARD_FREE_AI_STEPS_PER_DAY,
  DASHBOARD_MOST_AI_STEPS_PER_DAY,
} from '@repo/api/constants/dashboard-plans'
import { valuesOf } from '@repo/api/constants/sets'

const BYTES_PER_KILOBYTE: number = 1_000

const BYTES_PER_MEGABYTE: number = 1_000_000

const coded = (value: string): string => `\`${value}\``

const shown = (value: unknown): string => JSON.stringify(value, null, 2)

export const DOCS_EVENT_DATA_KB: number = DASHBOARD_EVENT_DATA_MAX_BYTES / BYTES_PER_KILOBYTE

export const DOCS_FLOW_MB: number = DASHBOARD_AUTOMATION_FLOW_MAX_BYTES / BYTES_PER_MEGABYTE

export const DOCS_CONDITION_OPERATORS: string = valuesOf(DASHBOARD_CONDITION_OPERATORS)
  .map(coded)
  .join(', ')

export const DOCS_BILLING_STARTERS: DashboardAutomationStarterId[] = [
  DASHBOARD_AUTOMATION_STARTER_IDS.FAILED_PAYMENT,
  DASHBOARD_AUTOMATION_STARTER_IDS.ABANDONED_CHECKOUT,
  DASHBOARD_AUTOMATION_STARTER_IDS.RENEWAL_REMINDER,
  DASHBOARD_AUTOMATION_STARTER_IDS.CANCELLATION,
]

export const DOCS_NO_OTHER_EVENT: string = 'Nothing else'

export const DOCS_BILLING_STARTER_ROWS = (): string[][] =>
  DASHBOARD_AUTOMATION_STARTERS()
    .filter((starter) => DOCS_BILLING_STARTERS.includes(starter.id))
    .map((starter) => {
      const heard = [
        ...(starter.draft.settings?.exitOn ?? []),
        ...(starter.draft.steps ?? []).flatMap((step) =>
          step.kind === DASHBOARD_AUTOMATION_STEP_KINDS.WAIT_FOR_EVENT && step.event
            ? [step.event]
            : [],
        ),
      ]
      return [
        starter.label,
        coded(starter.draft.trigger?.event ?? ''),
        [...new Set(heard)].map(coded).join(', ') || DOCS_NO_OTHER_EVENT,
        starter.description,
      ]
    })

export const DOCS_PAGE_AUTOMATIONS: DocsPage = {
  ...DOCS_HEADS.AUTOMATIONS,
  sections: [
    {
      id: 'dashboard',
      title: 'In the dashboard',
      blocks: [
        docsText('Five steps make an automation without code. Choose a step to see its screen.'),
        docsWalkthrough(
          'Make an automation in the dashboard',
          FEATURE_TONES.VIOLET,
          {
            id: 'open',
            title: 'Open Automations',
            text: 'Open Automations in the sidebar, then press New automation or `N`.',
            scene: DOCS_SCENES.AUTOMATIONS,
            mark: DOCS_SCENE_MARKS.CREATE_AUTOMATION,
          },
          {
            id: 'start',
            title: 'Pick a start',
            text: 'Name it and pick where to start: a blank flow, or a ready-made one such as the Welcome series. Then press Enter.',
            scene: DOCS_SCENES.AUTOMATION_NEW,
            mark: DOCS_SCENE_MARKS.CREATE_SUBMIT,
          },
          {
            id: 'test',
            title: 'Test it',
            text: 'The flow opens as a draft. Change its steps, then press Test to walk one address through the copy you are editing. Its emails are really sent, with "[Test]" before the subject.',
            scene: DOCS_SCENES.AUTOMATION_STUDIO,
            mark: DOCS_SCENE_MARKS.TEST_AUTOMATION,
          },
          {
            id: 'publish',
            title: 'Publish it',
            text: 'Press Publish. Publishing a draft also starts it, and it runs the published flow from then on.',
            scene: DOCS_SCENES.AUTOMATION_STUDIO,
            mark: DOCS_SCENE_MARKS.PUBLISH_AUTOMATION,
          },
          {
            id: 'pause',
            title: 'Pause and resume',
            text: 'A published automation is Active. Pause stops new people from entering, and you choose what happens to the people already inside.',
            scene: DOCS_SCENES.AUTOMATION_ACTIVE,
            mark: DOCS_SCENE_MARKS.AUTOMATION_TOGGLE,
          },
        ),
      ],
    },
    {
      id: 'parts',
      title: 'What an automation is made of',
      blocks: [
        docsList(
          'A trigger: what starts a run. An event you send, a built-in event, a schedule, a date on each contact, or nothing but your own call.',
          'Steps: what a run does, in order. The first step in the list is where every run starts.',
          'Rules: the time zone, the sending hours, who may enter again, and what ends a run early.',
        ),
        docsText(
          'Each time a person enters, a run is made for them. A run remembers where the person is, the data that started it and what every step did.',
        ),
        docsText(
          'You always edit a copy. Publishing makes that copy the one that runs, as a new version, and a run finishes on the version it entered on. So an edit never changes a flow under the people who are in it.',
        ),
      ],
    },
    {
      id: 'create',
      title: 'Create and publish',
      blocks: [
        docsText(
          'An automation starts as a draft. A step names the step that follows it with `next`, and a step that goes two ways names both with `yes` and `no`. Without `next`, the step after it in the list follows, and `null` ends the run there.',
        ),
        docsExample(DOCS_SAMPLE_AUTOMATIONS_CREATE),
        docsText(
          'The answer lists `problems`: what is missing or wrong, with the step and the field each one is about. A draft can be saved with problems. It cannot be published while one of them is `blocking`. The others are warnings, such as a wait for an open where opens are not counted. Change the copy with `automations.update`: its `steps` replace the saved ones whole, and a setting you leave out stays as it is.',
        ),
        docsExample(DOCS_SAMPLE_AUTOMATIONS_PUBLISH),
        docsList(
          'Publishing a draft also starts it. Publishing an active or a paused automation keeps its state.',
          '`automation_incomplete`: something blocks the publish. The message names the step and says what is missing.',
          'A sender has to be on a verified domain, a template has to be published, and an audience, a webhook or a topic a step names has to exist.',
          '`topic_missing`: a step names a topic that does not exist. This one is refused when the draft is saved, too.',
        ),
      ],
    },
    {
      id: 'events',
      title: 'Start it with an event',
      blocks: [
        docsText(
          'An event says that something happened to one person. Send it from your app with an address, or the id of a contact, and any data that belongs to it.',
        ),
        docsExample(DOCS_SAMPLE_EVENTS_SEND),
        docsAnswer(DOCS_SAMPLE_EVENTS_SEND),
        docsList(
          'Every active automation whose trigger names the event starts a run. The answer counts them as `started`.',
          'When a contact has the address, the run is for that contact: its names fill the email and its subscription is respected. Without one, the run is for the bare address.',
          `The data takes up to ${DOCS_EVENT_DATA_KB} KB. Its values fill \`{{name}}\` slots and can be tested by conditions.`,
          'With `idempotencyKey`, or the `Idempotency-Key` header, a repeat of the request within 24 hours answers with the first result and starts nothing.',
        ),
        docsText('To try an event by hand, send it from the dashboard.'),
        docsWalkthrough(
          'Send an event from the dashboard',
          FEATURE_TONES.VIOLET,
          {
            id: 'open',
            title: 'Open the events',
            text: 'Open Automations, then Events, and press Send event.',
            scene: DOCS_SCENES.EVENTS,
            mark: DOCS_SCENE_MARKS.SEND_EVENT,
          },
          {
            id: 'fill',
            title: 'Say what happened',
            text: 'Type the name of the event and the address it is about. Data is optional, and is written as JSON.',
            scene: DOCS_SCENES.EVENT_SEND,
            mark: DOCS_SCENE_MARKS.SEND_EVENT_FIELDS,
          },
          {
            id: 'send',
            title: 'Send it',
            text: 'Press Enter. Every active automation that listens for the event starts a run.',
            scene: DOCS_SCENES.EVENT_SEND,
            mark: DOCS_SCENE_MARKS.SEND_EVENT_SUBMIT,
          },
        ),
        docsText(
          'These events are sent by the workspace itself. A trigger or a wait can name them, but you cannot send them: a name that starts with `contact.`, `email.` or `automation.` is refused.',
        ),
        docsTable(
          'The built-in events',
          ['Event', 'Sent when'],
          [
            [
              coded(DASHBOARD_SYSTEM_EVENTS.CONTACT_CREATED),
              'A person becomes a contact of the workspace.',
            ],
            [
              coded(DASHBOARD_SYSTEM_EVENTS.CONTACT_JOINED),
              'A contact is added to an audience, when they are new and when they were a contact already. Its data has `audience_id`.',
            ],
            [
              coded(DASHBOARD_SYSTEM_EVENTS.CONTACT_LEFT),
              'A contact is taken out of an audience. They stay a contact.',
            ],
            [
              coded(DASHBOARD_SYSTEM_EVENTS.CONTACT_UPDATED),
              'A name or a property of a contact changes. Its data has `changed`, the names that changed, so a condition can ask whether `changed` contains `plan`.',
            ],
            [
              coded(DASHBOARD_SYSTEM_EVENTS.CONTACT_SUBSCRIBED),
              'A contact who had unsubscribed is subscribed again.',
            ],
            [coded(DASHBOARD_SYSTEM_EVENTS.CONTACT_UNSUBSCRIBED), 'A contact unsubscribes.'],
            [coded(DASHBOARD_SYSTEM_EVENTS.EMAIL_DELIVERED), 'An email to the person is delivered.'],
            [coded(DASHBOARD_SYSTEM_EVENTS.EMAIL_OPENED), 'The person opens an email.'],
            [coded(DASHBOARD_SYSTEM_EVENTS.EMAIL_CLICKED), 'The person follows a link in an email.'],
            [coded(DASHBOARD_SYSTEM_EVENTS.EMAIL_BOUNCED), 'An email to the person bounces.'],
            [coded(DASHBOARD_SYSTEM_EVENTS.EMAIL_COMPLAINED), 'The person marks an email as spam.'],
            [
              coded(DASHBOARD_SYSTEM_EVENTS.EMAIL_RECEIVED),
              'The person writes to an address on one of your domains.',
            ],
          ],
        ),
        docsText(
          'A trigger can carry `conditions`, so only some events start a run, and `audienceId`, so only contacts of one audience enter. For `contact.joined` and `contact.left` that is the audience they joined or left. For every other event it is an audience the contact is in.',
        ),
      ],
    },
    {
      id: 'triggers',
      title: 'Other ways to start',
      blocks: [
        docsTable(
          'The kinds of trigger',
          ['Kind', 'Starts a run'],
          [
            ['`event`', 'When the event it names arrives, for the person the event is about.'],
            [
              '`schedule`',
              'At a time that repeats every day, week or month, for every subscribed contact of an audience.',
            ],
            [
              '`date`',
              'On a date each contact carries in a property, or a number of days before or after it. With `yearly`, every year.',
            ],
            ['`manual`', 'Only when you enrol someone.'],
          ],
        ),
        docsText('Enrolling starts a run for one person in any active automation, whatever its trigger.'),
        docsExample(DOCS_SAMPLE_AUTOMATIONS_ENROLL),
      ],
    },
    {
      id: 'backfill',
      title: 'Enter the people who already qualify',
      blocks: [
        docsText(
          'A trigger starts runs from the moment you publish. For an automation that starts when a contact is added, changes, subscribes, unsubscribes or joins an audience, the people who already fit it can enter too: the members of its audience for `contact.joined`, every contact for `contact.created` and `contact.updated`, and the subscribed or the unsubscribed ones for the two others.',
        ),
        docsExample(DOCS_SAMPLE_AUTOMATIONS_BACKFILL),
        docsList(
          'Each person goes through it as if the trigger had just fired for them: through the conditions of the trigger, the rule for entering again and `respectUnsubscribes`. A condition on the data of the event finds no value, since there is no event.',
          `It runs in the background, ${DASHBOARD_SWEEP_CHUNK} contacts a minute, and \`backfill\` on the automation says how many were looked at and how many entered. A run it starts has \`source: backfill\`.`,
          'Calling it again while it runs changes nothing. Calling it after it ended looks at everyone again.',
          'Pausing the automation holds it, and resuming goes on where it stopped.',
          'Any other trigger answers `backfill_unsupported`: an event or an email has no people who already had it, and a schedule or a date already looks at its whole audience each time.',
        ),
      ],
    },
    {
      id: 'payments',
      title: 'Start a flow from a payment',
      blocks: [
        docsText(
          'Your payment provider tells your server what happened with a webhook. Send that on as an event, and an automation can act on it: notices while a payment is open, a reminder before a renewal, a note after a cancellation.',
        ),
        docsCode(DOCS_TS, DOCS_INDEX.snippets.eventFromPayment),
        docsList(
          'Check the signature of the request first, the way your provider describes, and call this from its handler.',
          'The id the provider gives its event is the idempotency key, so a delivery it repeats within 24 hours starts nothing twice.',
          'With Stripe, `invoice.payment_failed` is the payment that failed and `invoice.paid` the one that went through.',
        ),
        docsText(
          'The dashboard has a starter for each of these flows. A starter listens for the names below, which you can change to the ones your app sends.',
        ),
        docsTableOf(
          'The billing starters',
          ['Starter', 'Starts on', 'Also listens for', 'What it does'],
          () => DOCS_BILLING_STARTER_ROWS(),
        ),
      ],
    },
    {
      id: 'steps',
      title: 'Steps',
      blocks: [
        docsTable(
          'The kinds of step',
          ['Kind', 'What it does'],
          [
            [
              coded(DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL),
              'Sends an email to the person, or to the address in `to`. Written in the step as HTML, built from blocks with `design`, or taken from a published template. With `topicId`, only to a person who gets that topic.',
            ],
            [
              coded(DASHBOARD_AUTOMATION_STEP_KINDS.DELAY),
              `Waits for an amount of minutes, hours, days or weeks, up to ${DASHBOARD_AUTOMATION_DAYS_MAX} days.`,
            ],
            [
              coded(DASHBOARD_AUTOMATION_STEP_KINDS.WAIT_UNTIL),
              'Waits until a time of day, on the days of the week you allow. With `date` it waits for a date in place of that: one you write, or one a slot holds, such as `{{starts_at}}`, with an `amount` of time `before` or after it. A date that has passed lets the run go on at once. A run with no date there, or with one more than 365 days away, fails.',
            ],
            [
              coded(DASHBOARD_AUTOMATION_STEP_KINDS.WAIT_FOR_EVENT),
              'Waits for an event about the person. `yes` when it arrives, `no` when the time is up.',
            ],
            [
              coded(DASHBOARD_AUTOMATION_STEP_KINDS.CONDITION),
              'Tests the person, the data or what happened so far. `yes` when it holds, `no` otherwise.',
            ],
            [
              coded(DASHBOARD_AUTOMATION_STEP_KINDS.BRANCH),
              `Sends the run down one of up to ${DASHBOARD_AUTOMATION_BRANCHES_MAX} named paths: the first one in \`branches\` whose conditions hold, or \`no\` when none does.`,
            ],
            [
              coded(DASHBOARD_AUTOMATION_STEP_KINDS.SPLIT),
              `Sends a share of people down \`yes\` and the rest down \`no\`, or, with \`shares\`, into one of up to ${DASHBOARD_AUTOMATION_SHARES_MAX} named shares. A run that comes back to the split takes the same way, and a new run draws again.`,
            ],
            [
              coded(DASHBOARD_AUTOMATION_STEP_KINDS.LOOP),
              `Sends the run back to the earlier step in \`back\`, up to \`times\` times (${DASHBOARD_AUTOMATION_LOOP_MAX} at most), then on to \`next\`.`,
            ],
            [
              coded(DASHBOARD_AUTOMATION_STEP_KINDS.ASK_AI),
              'Asks a model with `prompt`, filled from the run, and saves the answer under `save` in the data of the run. With `choices` the answer is one of them.',
            ],
            [
              coded(DASHBOARD_AUTOMATION_STEP_KINDS.UPDATE_CONTACT),
              'Changes the names, the properties or the subscription of the contact.',
            ],
            [
              coded(DASHBOARD_AUTOMATION_STEP_KINDS.DELETE_CONTACT),
              'Deletes the contact for good. The run ends there.',
            ],
            [
              coded(DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EVENT),
              'Sends an event of your own about the person, with `data` whose text can hold `{{name}}` slots. It is recorded like one you sent yourself, so it starts the automations that listen for it, lets their waits go on and applies their exit events. A chain of automations that start each other this way ends after three.',
            ],
            [
              coded(DASHBOARD_AUTOMATION_STEP_KINDS.ADD_TO_AUDIENCE),
              'Adds the person to an audience, and makes them a contact first when they are not one. It sends `contact.joined`, and `contact.created` for a new contact.',
            ],
            [
              coded(DASHBOARD_AUTOMATION_STEP_KINDS.REMOVE_FROM_AUDIENCE),
              'Takes the person out of an audience, which sends `contact.left`. They stay a contact.',
            ],
            [
              coded(DASHBOARD_AUTOMATION_STEP_KINDS.WEBHOOK),
              'Posts a signed `automation.step` event to one of your webhooks, with the data of the run.',
            ],
            [coded(DASHBOARD_AUTOMATION_STEP_KINDS.EXIT), 'Ends the run.'],
          ],
        ),
        docsText(
          'Paths can meet again: two steps may name the same `next`. To go back to a step a run has passed, use a `loop` step: any other way back is refused.',
        ),
      ],
    },
    {
      id: 'branches',
      title: 'More than two ways',
      blocks: [
        docsText(
          'A `condition` step has two ways out. A `branch` step has as many as you name: each entry of `branches` has a `name`, its own `conditions` with `match`, and `to`, the step that follows. The paths are tested from the top and the first that holds is taken. `no` is where a run goes when none holds.',
        ),
        docsCode(DOCS_TS, DOCS_INDEX.snippets.branchByPlan),
        docsList(
          'The run says which way it went: the step answers `yes` with the name of the path, or `no` when none matched.',
          'A path needs a name of its own and at least one condition. `to` and `no` end the run when they are `null` or left out.',
        ),
      ],
    },
    {
      id: 'shares',
      title: 'Split into more than two',
      blocks: [
        docsText(
          `A \`split\` with \`percent\` has two ways out. Give it \`shares\` in place of \`percent\`, \`yes\` and \`no\`, and it has as many as you name, up to ${DASHBOARD_AUTOMATION_SHARES_MAX}: each share has a \`name\`, a \`percent\` and \`to\`, the step that follows.`,
        ),
        docsCode(DOCS_JSON, shown(DASHBOARD_DOCS_SHARES_STEPS), 'steps'),
        docsList(
          'The shares add up to 100, and each name is used once.',
          'Within one run a person lands in the same share every time, even when a loop brings them back to the split. A new run, when they enter the automation again, draws again.',
          'The run says which share it took: the step answers `yes`, with the name of the share in its `detail`.',
        ),
      ],
    },
    {
      id: 'loops',
      title: 'Loops',
      blocks: [
        docsText(
          'A `loop` step sends the run back to an earlier step, `back`, and the run goes on from there. After it has gone back `times` times it goes on to `next` instead. This reminds a person every two days, three more times, until they pay:',
        ),
        docsCode(DOCS_JSON, shown(DASHBOARD_DOCS_LOOP_STEPS), 'steps'),
        docsList(
          'Every way from `back` to the loop has to pass a wait: a `delay`, a `wait_for_event`, or a `wait_until` for a time of day. A loop without one is refused, so it never sends a burst.',
          '`back` has to lead to the loop. A step that does not is refused.',
          'Each time round is a new email: it has its own idempotency key, a webhook step posts a new event, and a condition on an email reads the latest one.',
          'The count starts again the next time the run reaches the loop, so a loop inside another loop works.',
          'A test run goes round a loop once.',
          'The run says how often it went back: the loop answers `yes`, with "Went back, pass 1 of 3." in its `detail`, and `no` once it goes on.',
        ),
      ],
    },
    {
      id: 'ai',
      title: 'Ask a model',
      blocks: [
        docsText(
          'An `ask_ai` step sends `prompt` to a model, with its `{{name}}` slots filled from the run, and saves the answer under `save` in the data of the run. The steps after it use it as a slot, such as `{{team}}`, and a condition reads it as data. With `choices`, the model has to pick one of them, so a `branch` can follow it:',
        ),
        docsCode(DOCS_JSON, shown(DASHBOARD_DOCS_AI_STEPS), 'steps'),
        docsList(
          'The model sees the prompt and nothing else. Put in the slots it needs, and nothing you would not send to it.',
          `A prompt holds up to ${DASHBOARD_AI_PROMPT_MAX} characters, and an answer is kept up to ${DASHBOARD_AI_ANSWER_MAX}. What goes into HTML is escaped, like any slot.`,
          `With \`choices\` (two to ${DASHBOARD_AUTOMATION_CHOICES_MAX}), the answer is saved as the choice is written in the step. An answer that names none of them, or more than one, saves an empty value, which a branch sends down \`no\`.`,
          'A slot of the prompt with no value fails that run with `missing_variable`, before the model is asked.',
          'The model is asked by the schedule, usually within a minute, and never while an API request waits for its answer. A test run asks it at once.',
          `A workspace asks the model up to ${DASHBOARD_MOST_AI_STEPS_PER_DAY} times a day, and up to ${DASHBOARD_FREE_AI_STEPS_PER_DAY} on the free plan, counted from midnight in UTC. A run over that waits for the next day, or goes on as soon as the workspace moves to a larger plan.`,
          'A model that cannot be reached is asked again after 5, 15 and 60 minutes, and then the run fails.',
          'The step needs the model the assistant uses. While none is connected, publishing is refused, and a published automation pauses itself with `model` until you resume it.',
          '`model` picks the model: `standard`, the one the assistant uses, or `fast`, a smaller one that answers sooner, for short answers and choices. Without it, `standard`. On a server of your own with its own model address, both use that model.',
        ),
      ],
    },
    {
      id: 'conditions',
      title: 'Conditions',
      blocks: [
        docsText(
          'A condition step, a trigger and a wait for an event take a list of `conditions`. A trigger tests only `data`, `contact`, `audience`, `subscribed` and `group`. `match` says whether `all` of them have to hold or `any` one is enough.',
        ),
        docsTable(
          'What a condition can test',
          ['Kind', 'Tests'],
          [
            [
              coded(DASHBOARD_CONDITION_KINDS.DATA),
              'A value in what started the run, such as `plan` or `order.total`. In a wait for an event it reads the event that arrives.',
            ],
            [
              coded(DASHBOARD_CONDITION_KINDS.WAITED),
              'A value in an event a wait step received earlier in the run.',
            ],
            [
              coded(DASHBOARD_CONDITION_KINDS.CONTACT),
              'A field of the contact: `email`, `first_name`, `last_name`, `status` or one of its properties.',
            ],
            [
              coded(DASHBOARD_CONDITION_KINDS.EMAIL),
              'Whether an email a step of this run sent was delivered, opened, clicked, bounced or complained about.',
            ],
            [
              coded(DASHBOARD_CONDITION_KINDS.EVENT),
              'Whether the person sent an event since the run started, or within a number of days.',
            ],
            [coded(DASHBOARD_CONDITION_KINDS.AUDIENCE), 'Whether the person is in an audience.'],
            [coded(DASHBOARD_CONDITION_KINDS.SUBSCRIBED), 'Whether the contact is subscribed.'],
            [
              coded(DASHBOARD_CONDITION_KINDS.GROUP),
              'Several of the above as one, with a `match` of its own.',
            ],
          ],
        ),
        docsList(
          `The operators are ${DOCS_CONDITION_OPERATORS}.`,
          'Text is compared without regard to capitals, and numbers and dates by their value.',
          'A value that is not there never matches, apart from `is_empty`.',
          `On a server of your own that sends through a service that counts no opens and clicks, such as <selfHostingOpenEmail>OpenEmail</selfHostingOpenEmail>, a condition on one is never met and a wait for one always runs out. The same holds for <selfHostingCloudflare>Cloudflare Email</selfHostingCloudflare>.${docsServerNext(SITE_SERVER_CLOUDFLARE_VERSION)}`,
          'A condition tests what the contact really holds. The fallback of a property is never taken for its value.',
          '`not: true` turns a test around.',
          'A `value` can hold `{{name}}` slots. In a wait for an event that is how the event is tied to the run: `{ "kind": "data", "field": "order_id", "operator": "equals", "value": "{{order_id}}" }`.',
        ),
      ],
    },
    {
      id: 'emails',
      title: 'The emails of a run',
      blocks: [
        docsText(
          'A send step fills `{{name}}` slots in its subject, HTML and text. What goes into HTML is escaped.',
        ),
        docsTable(
          'Where a slot gets its value',
          ['Slot', 'Filled with'],
          [
            ['`{{first_name}}`, `{{last_name}}`', 'The names of the contact, or the same names in the data.'],
            ['`{{email}}`', 'The address of the person.'],
            ['`{{unsubscribe_url}}`', 'The unsubscribe link of the contact.'],
            [
              'A property of the contact',
              'Its value, by its name. A contact with no value, and an address that is no contact, get the fallback of the property.',
            ],
            ['A value in the data of the event', 'Its value, by its name. It wins over a property.'],
            ['A name in `variables` of the step', 'What you wrote there, which can hold slots itself.'],
          ],
        ),
        docsList(
          'A slot that nothing fills fails that one run with `missing_variable`, so nobody gets an email with a hole in it. A <broadcasts>property</broadcasts> with a fallback never does.',
          'With `template`, the step sends the published copy of a <templates>template</templates>. `variables` gives its values, and a default of the template comes before the fallback of a property.',
          'The slots of an `update_contact`, a `send_event` and a `wait_until` step are filled the same way, fallbacks included.',
          'An email that is due outside the sending hours waits until they open.',
          `An email the sending service cannot take right now is tried again after 5, 15 and 60 minutes, and then the run fails. ${docsServerFrom(SITE_SERVER_WAITS_VERSION)}, a service that says why, as at the limit of a day, is asked again every hour for about a day.`,
          'Every email a run sends is in <refEmails>the emails</refEmails>, with its status and events.',
        ),
        docsNote(
          `With \`respectUnsubscribes\` on, which is how an automation starts, a trigger and a backfill leave an unsubscribed contact out (\`automations.enroll\` still starts a run), a run ends at its next email once its contact has unsubscribed, and emails to contacts carry the unsubscribe link and count as marketing email. Switch it off for mail that always has to arrive, such as a receipt. On a server of your own that sends through <selfHostingCloudflare>Cloudflare Email</selfHostingCloudflare>, which takes transactional email only, an automation that has it on cannot be published. One that was published before the server sent that way stays on, and its runs fail at their first marketing email.${docsServerNext(SITE_SERVER_CLOUDFLARE_VERSION)}`,
        ),
        docsText(
          'Give a send step a `topicId` to send its email on a <broadcasts>topic</broadcasts>. A person who does not get the topic is skipped at that step, and the run goes on with the step after it. The run says so: the step is `skipped`, with the reason in its `detail`.',
        ),
        docsText(
          'Give a send step a `design` to build its email from blocks, the same blocks a template takes. Its HTML and plain text are made from the blocks each time the flow is saved, so what the step had in `html` and `text` is replaced. A step uses a template or a design of its own, not both. Images in it are copied like those of a template.',
        ),
        docsList(
          'A contact who opted out of the topic, who never opted in to one that asks for it, or who unsubscribed from everything, does not get it.',
          'A person who is no contact follows what the topic says for someone who never chose.',
          'A topic that was deleted sends to nobody.',
          'The email carries the unsubscribe link and the `List-Unsubscribe` headers of that topic, with `respectUnsubscribes` on or off, so one click takes the reader out of the topic and leaves them subscribed.',
          'A step with `to`, and a test run, send without the check.',
        ),
      ],
    },
    {
      id: 'rules',
      title: 'Rules',
      blocks: [
        docsTable(
          'The settings of an automation',
          ['Setting', 'What it decides'],
          [
            ['`timezone`', 'The time zone its times of day are read in. `UTC` to begin with.'],
            [
              '`reentry`',
              '`after_exit`, the default: a person can enter again once their run has ended. `once`: never again. `always`: every time, even while a run is going.',
            ],
            ['`reentryAfterDays`', 'With `after_exit`, how many days have to pass after a run ends.'],
            ['`window`', 'The sending hours: days of the week, and a time they open and close.'],
            ['`exitOn`', 'Events that take a person out of the automation the moment they arrive.'],
            ['`respectUnsubscribes`', 'Whether unsubscribed contacts are left alone.'],
            [
              '`frequencyCap`',
              'How many emails one person may get in a stretch of time before a send step of this automation holds back. `null` for none.',
            ],
            [
              '`timezoneProperty`',
              "The contact property that holds each person's own time zone. `null` reads every time in `timezone`.",
            ],
          ],
        ),
        docsCode(DOCS_JSON, shown(DASHBOARD_DOCS_CAP_SETTINGS), 'settings'),
        docsText(
          'A frequency cap counts the emails a person got in the last `within` `unit`s: the ones this automation sent them with `scope: automation`, the ones every automation of the workspace sent them with `scope: workspace`, or every email the workspace sent them, broadcasts and single emails too, with `scope: all`. A send step that would go over it skips its email with `action: skip`, and the run goes on, or holds the run until the person is under the cap again with `action: wait`.',
        ),
        docsList(
          `A cap takes 1 to ${DASHBOARD_CAP_EMAILS_MAX} emails in up to ${DASHBOARD_AUTOMATION_DAYS_MAX} days.`,
          'Only emails to the person of a run count, and only real ones: an email to another address in `to`, a test run and a test email do not.',
          'Broadcasts and single emails count only with `scope: all`. A single email scheduled for later counts from the moment it is due, and moves with it. One that is cancelled or fails does not count.',
          `Publishing an automation whose cap has \`scope: all\` counts what the workspace already sent in its stretch of time, from the latest ${DASHBOARD_CAP_PRIOR_MAX.toLocaleString('en-US')} emails at most, so the first email after it already keeps to the cap.`,
          'Two emails due in the same moment for the same person can both go out.',
        ),
        docsText(
          "With `timezoneProperty`, the sending hours and the times and dates of `wait_until` are read in the time zone the person's contact holds in that property, such as `Europe/Paris`, or in the data of the run under the same name. A person with no zone, or one that is not a time zone, uses `timezone`.",
        ),
        docsText(
          'A schedule or date trigger reads it too. The automation looks at its audience when the earliest time zone of the world reaches the time, and each person enters with a run that waits for that time on the same day in their own zone: a weekly letter at 09:00 on Monday reaches Tokyo at 09:00 in Tokyo and New York at 09:00 in New York. While it waits, the run is `waiting` and its `wakeAt` is the time it starts.',
        ),
        docsList(
          'A person whose time comes after the next look at the audience enters at that next look instead, so that a daily schedule gives everyone one run a day, also in the last time zones.',
          'A contact without a zone starts at the time in `timezone`.',
        ),
      ],
    },
    {
      id: 'control',
      title: 'Pause, resume and test',
      blocks: [
        docsText(
          'Pausing stops new people from entering. `runs` says what happens to the people already inside: `hold` keeps them where they are until you resume, `finish` lets them go on to the end, `cancel` ends their runs.',
        ),
        docsExample(DOCS_SAMPLE_AUTOMATIONS_PAUSE),
        docsText(
          'An automation also pauses itself, and holds its runs, when something it depends on stops working: a sender whose domain is no longer verified, a template that is gone, an audience or a webhook that was deleted, or no model for an AI step. Where sending stops at the limit of the plan, it does the same once the emails of the month are used up. `pausedReason` says which (`sender`, `template`, `audience`, `webhook`, `model` or `limit`, and `manual` when you paused it), and `pausedDetail` says it in words. Fix it and call `automations.resume`, and everybody goes on from where they stopped.',
        ),
        docsText(
          'With `limit` there is nothing to fix. The automation goes on by itself when the count of the month starts again, or at once when the workspace moves to a larger plan or pays an open invoice for extra emails. Call `automations.pause` while it waits if it should stay paused.',
        ),
        docsText(
          'A test walks the copy you are editing, now, for one address. Its emails are really sent, with "[Test]" before the subject. Waits are skipped, a wait for an event takes its `no` path, a loop goes round once, an AI step asks the model, and steps that change contacts, send events or call webhooks are skipped. Its emails count toward the emails of your plan and show in the metrics, and an AI step counts toward the asks of the day. The run stays out of the numbers of the automation. A test is refused with `automation_incomplete` while a problem blocks publishing.',
        ),
        docsExample(DOCS_SAMPLE_AUTOMATIONS_TEST),
      ],
    },
    {
      id: 'runs',
      title: 'Runs',
      blocks: [
        docsText(
          'A run is one person going through an automation. Each automation lists its own, and a run is kept forever with what each step did, the latest steps only for a very long run.',
        ),
        docsWalkthrough(
          'Follow a run in the dashboard',
          FEATURE_TONES.VIOLET,
          {
            id: 'runs',
            title: 'Open the runs',
            text: 'Open the automation and choose Runs. There is one line for each run, with where its person is now.',
            scene: DOCS_SCENES.AUTOMATION_RUNS,
            mark: DOCS_SCENE_MARKS.RUNS_LIST,
          },
          {
            id: 'run',
            title: 'Read one run',
            text: 'Choose a line to see each step the run took. A run that waits can be canceled there, and a failed one tried again.',
            scene: DOCS_SCENES.AUTOMATION_RUN,
            mark: DOCS_SCENE_MARKS.RUN_STEPS,
          },
        ),
        docsExample(DOCS_SAMPLE_RUNS_LIST),
        docsTable(
          'The status of a run',
          ['Status', 'Meaning'],
          [
            [coded(DASHBOARD_RUN_STATUSES.RUNNING), 'It is due to go on.'],
            [coded(DASHBOARD_RUN_STATUSES.WAITING), 'It is at a wait. `wakeAt` says until when.'],
            [coded(DASHBOARD_RUN_STATUSES.COMPLETED), 'It reached the end of its path.'],
            [
              coded(DASHBOARD_RUN_STATUSES.EXITED),
              `It left early. \`reason\` says why: ${[
                DASHBOARD_RUN_REASONS.EXIT_STEP,
                DASHBOARD_RUN_REASONS.GOAL,
                DASHBOARD_RUN_REASONS.UNSUBSCRIBED,
                DASHBOARD_RUN_REASONS.CONTACT_DELETED,
                DASHBOARD_RUN_REASONS.AUTOMATION_DELETED,
              ]
                .map(coded)
                .join(', ')}.`,
            ],
            [
              coded(DASHBOARD_RUN_STATUSES.FAILED),
              `A step failed: ${[
                DASHBOARD_RUN_REASONS.MISSING_VARIABLE,
                DASHBOARD_RUN_REASONS.SEND_REFUSED,
                DASHBOARD_RUN_REASONS.STEP_FAILED,
              ]
                .map(coded)
                .join(', ')}. \`detail\` has the sentence.`,
            ],
            [coded(DASHBOARD_RUN_STATUSES.CANCELED), 'You cancelled it (`reason` is `canceled`), or paused the automation with `runs: cancel` (`automation_stopped`).'],
          ],
        ),
        docsText('One run has the data that started it and what each step did.'),
        docsExample(DOCS_SAMPLE_RUNS_GET),
        docsText('Cancelling takes one person out. Emails already sent are not recalled.'),
        docsExample(DOCS_SAMPLE_RUNS_CANCEL),
        docsText(
          'A run that failed can be tried again once what broke it is fixed: a value that was missing is on the contact now, or the provider answers again. It goes on from the step that failed, on the version it entered with, and an email it failed to send is really sent this time. A run that did not fail is refused with `run_not_failed`.',
        ),
        docsExample(DOCS_SAMPLE_RUNS_RETRY),
        docsText(
          '<refAutomations>An automation</refAutomations> answers with the same numbers added up: how many entered, how many are inside now, and for each step how many it reached, sent, and saw opened and clicked.',
        ),
      ],
    },
    {
      id: 'versions',
      title: 'Versions',
      blocks: [
        docsText(
          'Each publish makes a new version, and every version is kept: a run follows the version it entered on until it ends. The list says which version runs now, and keeps what started a run in it and its rules.',
        ),
        docsExample(DOCS_SAMPLE_AUTOMATIONS_VERSIONS),
        docsText('One version has its steps as well.'),
        docsExample(DOCS_SAMPLE_AUTOMATIONS_VERSION),
        docsText(
          'Restoring copies a version into the copy you edit: its steps, and its trigger and rules when the version kept them. What runs stays as it is until you publish again, which makes it the next version.',
        ),
        docsExample(DOCS_SAMPLE_AUTOMATIONS_RESTORE),
        docsText(
          'In the dashboard, Version history draws each version as its flow and compares it with the copy you edit, or with another version: the steps only one of them has, and the ones that differ.',
        ),
      ],
    },
    {
      id: 'define',
      title: 'Define an event',
      blocks: [
        docsText(
          'An event needs no definition: a new name defines itself the first time it is sent. Defining it lets you fix the type of each value in its data.',
        ),
        docsExample(DOCS_SAMPLE_EVENTS_CREATE),
        docsList(
          'The types are `string`, `number`, `boolean` and `date`.',
          'A value that can be read as its type is converted: `"49"` becomes `49`, and a date becomes an ISO 8601 time.',
          '`event_data`: a value does not fit. The message names it.',
        ),
        docsText(
          'Every event you send is kept forever. An event answers with the latest times it was sent and what each one set off.',
        ),
        docsExample(DOCS_SAMPLE_EVENTS_GET),
      ],
    },
    {
      id: 'webhooks',
      title: 'Hear about runs',
      blocks: [
        docsText(
          'A <webhooks>webhook</webhooks> can ask for `automation.entered` and `automation.finished`, sent when a person enters and when their run ends, and for `automation.step`, sent by a webhook step.',
        ),
      ],
    },
    {
      id: 'limits',
      title: 'Limits',
      blocks: [
        docsList(
          `An automation takes up to ${DASHBOARD_AUTOMATION_STEPS_MAX} steps, and ${DOCS_FLOW_MB} MB in all. Keep long emails in templates.`,
          `A wait is at most ${DASHBOARD_AUTOMATION_DAYS_MAX} days.`,
          `A split takes ${DASHBOARD_AUTOMATION_SHARES_MAX} shares, a loop goes back ${DASHBOARD_AUTOMATION_LOOP_MAX} times, and an AI step takes ${DASHBOARD_AUTOMATION_CHOICES_MAX} choices at most.`,
          `A list of conditions takes ${DASHBOARD_AUTOMATION_CONDITIONS_MAX}, and so does a group. \`exitOn\` takes ${DASHBOARD_AUTOMATION_EXITS_MAX} events.`,
          `While the event is answered, the first ${DASHBOARD_RUN_INLINE_MAX} runs it starts or wakes go on to their first wait. After that a schedule moves runs along once a minute, ${DASHBOARD_RUNS_PER_TICK} at a time, so a step can start up to a minute after it is due.`,
          `Automations can start each other through the mail they send, the events they send and the contacts they change. Such a chain stops after ${DASHBOARD_AUTOMATION_DEPTH_MAX} links.`,
          `What automations set off for one person has a ceiling as well: ${DASHBOARD_CHAINED_PER_WINDOW} events and runs an hour. Past it a step that sends an event is skipped and says why. An event you send yourself is never held back by it.`,
          `An automation that answers received mail sends one address at most ${DASHBOARD_ANSWERS_PER_WINDOW} answers an hour and ${DASHBOARD_ANSWERS_PER_DAY} a day. After that the step is skipped and says why, so two automatic answers never write to each other without end. Such an email carries the header \`Auto-Submitted: auto-replied\`.`,
          `Filled in, a prompt holds ${DASHBOARD_AI_FILLED_MAX.toLocaleString('en')} characters at most, and an email as many as <limits>Limits</limits> says. A step that would pass it fails.`,
        ),
      ],
    },
  ],
}
