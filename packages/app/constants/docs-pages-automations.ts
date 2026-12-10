import {
  DASHBOARD_AUTOMATION_STARTERS,
  DASHBOARD_AUTOMATION_STARTER_IDS,
} from '@/constants/dashboard-automation-starters'
import {
  DOCS_TS,
  docsAnswer,
  docsCode,
  docsExample,
  docsList,
  docsNote,
  docsTable,
  docsText,
  docsWalkthrough,
} from '@/constants/docs'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import { DOCS_SCENE_MARKS, DOCS_SCENES } from '@/constants/docs-scenes'
import type { DashboardAutomationStarterId } from '@/types/types/dashboard-automations'
import type { DocsPage } from '@/types/interfaces/docs'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import {
  DASHBOARD_AUTOMATION_BRANCHES_MAX,
  DASHBOARD_AUTOMATION_DAYS_MAX,
  DASHBOARD_AUTOMATION_DEPTH_MAX,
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
import { valuesOf } from '@repo/api/constants/sets'

const BYTES_PER_KILOBYTE: number = 1_000

const BYTES_PER_MEGABYTE: number = 1_000_000

const coded = (value: string): string => `\`${value}\``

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

export const DOCS_BILLING_STARTER_ROWS: string[][] = DASHBOARD_AUTOMATION_STARTERS.filter(
  (starter) => DOCS_BILLING_STARTERS.includes(starter.id),
).map((starter) => {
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
  slug: 'automations',
  title: 'Automations',
  lede: 'An automation walks each person through a flow of emails, waits and conditions. Something starts it, such as an event from your app, and from there it runs by itself.',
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
        docsExample('automations.create'),
        docsText(
          'The answer lists `problems`: what is missing or wrong, with the step and the field each one is about. A draft can be saved with problems. It cannot be published while one of them is `blocking`.',
        ),
        docsExample('automations.publish'),
        docsList(
          'Publishing a draft also starts it. Publishing an active or a paused automation keeps its state.',
          '`automation_incomplete`: something blocks the publish. The message names the step and says what is missing.',
          'A sender has to be on a verified domain, a template has to be published, and an audience or a webhook a step names has to exist.',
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
        docsExample('events.send'),
        docsAnswer('events.send'),
        docsList(
          'Every active automation whose trigger names the event starts a run. The answer counts them as `started`.',
          'When a contact has the address, the run is for that contact: its names fill the email and its subscription is respected. Without one, the run is for the bare address.',
          `The data takes up to ${DOCS_EVENT_DATA_KB} KB. Its values fill \`{{name}}\` slots and can be tested by conditions.`,
          'With `idempotencyKey`, or the `Idempotency-Key` header, a repeat of the request answers with the first result and starts nothing.',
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
        docsText('These events are sent by the workspace itself. A trigger or a wait can name them.'),
        docsTable(
          'The built-in events',
          ['Event', 'Sent when'],
          [
            [
              coded(DASHBOARD_SYSTEM_EVENTS.CONTACT_CREATED),
              'A person becomes a contact of the workspace. It is sent once for an address.',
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
        docsExample('automations.enroll'),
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
          'The id the provider gives its event is the idempotency key, so a delivery it repeats starts nothing twice.',
          'With Polar, `subscription.past_due` is the payment that failed and `order.paid` the one that went through.',
        ),
        docsText(
          'The dashboard has a starter for each of these flows. A starter listens for the names below, which you can change to the ones your app sends.',
        ),
        docsTable(
          'The billing starters',
          ['Starter', 'Starts on', 'Also listens for', 'What it does'],
          DOCS_BILLING_STARTER_ROWS,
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
              'Sends an email to the person, or to the address in `to`. Written in the step, or built from a published template.',
            ],
            [
              coded(DASHBOARD_AUTOMATION_STEP_KINDS.DELAY),
              `Waits for an amount of minutes, hours, days or weeks, up to ${DASHBOARD_AUTOMATION_DAYS_MAX} days.`,
            ],
            [
              coded(DASHBOARD_AUTOMATION_STEP_KINDS.WAIT_UNTIL),
              'Waits until a time of day, on the days of the week you allow. With `date` it waits for a date in place of that: one you write, or one a slot holds, such as `{{starts_at}}`, with an `amount` of time `before` or after it. A date that has passed lets the run go on at once, and a run with no date there fails.',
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
              'Sends a share of people down `yes` and the rest down `no`. A person always lands on the same side.',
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
          'Paths can meet again: two steps may name the same `next`. A flow cannot loop back to a step it has passed.',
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
      id: 'conditions',
      title: 'Conditions',
      blocks: [
        docsText(
          'A condition step, a trigger and a wait for an event take a list of `conditions`. `match` says whether `all` of them have to hold or `any` one is enough.',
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
            ['A property of the contact', 'Its value, by its name.'],
            ['A value in the data of the event', 'Its value, by its name. It wins over a property.'],
            ['A name in `variables` of the step', 'What you wrote there, which can hold slots itself.'],
          ],
        ),
        docsList(
          'A slot with no value fails that one run with `missing_variable`, so nobody gets an email with a hole in it.',
          'With `template`, the step sends the published copy of a <templates>template</templates>. `variables` gives its values.',
          'An email that is due outside the sending hours waits until they open.',
          'Every email a run sends is in <refEmails>the emails</refEmails>, with its status and events.',
        ),
        docsNote(
          'With `respectUnsubscribes` on, which is how an automation starts, an unsubscribed contact does not enter, a run ends when its contact unsubscribes, and emails to contacts carry the unsubscribe link and count as marketing email. Switch it off for mail that always has to arrive, such as a receipt.',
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
              '`after_exit`: a person can enter again once their run has ended. `once`: never again. `always`: every time, even while a run is going.',
            ],
            ['`reentryAfterDays`', 'With `after_exit`, how many days have to pass after a run ends.'],
            ['`window`', 'The sending hours: days of the week, and a time they open and close.'],
            ['`exitOn`', 'Events that take a person out of the automation the moment they arrive.'],
            ['`respectUnsubscribes`', 'Whether unsubscribed contacts are left alone.'],
          ],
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
        docsExample('automations.pause'),
        docsText(
          'An automation also pauses itself, and holds its runs, when something it depends on stops working: a sender whose domain is no longer verified, a template that is gone, an audience or a webhook that was deleted. It does the same on a plan that stops at its limits, once the emails of the month are used up. `pausedReason` and `pausedDetail` say which. Fix it and resume, and everybody goes on from where they stopped.',
        ),
        docsText(
          'A test walks the copy you are editing, now, for one address. Its emails are really sent, with "[Test]" before the subject. Waits are skipped, a wait for an event takes its `no` path, and steps that change contacts or call webhooks are skipped. Nothing is counted.',
        ),
        docsExample('automations.test'),
      ],
    },
    {
      id: 'runs',
      title: 'Runs',
      blocks: [
        docsText(
          'A run is one person going through an automation. Each automation lists its own, and a run is kept forever with what each step did.',
        ),
        docsWalkthrough(
          'Follow a run in the dashboard',
          FEATURE_TONES.VIOLET,
          {
            id: 'runs',
            title: 'Open the runs',
            text: 'Open the automation and choose Runs. There is one line for each person, with where they are now.',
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
        docsExample('runs.list'),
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
            [coded(DASHBOARD_RUN_STATUSES.CANCELED), 'You cancelled it, or stopped the automation.'],
          ],
        ),
        docsText('One run has the data that started it and what each step did.'),
        docsExample('runs.get'),
        docsText('Cancelling takes one person out. Emails already sent are not recalled.'),
        docsExample('runs.cancel'),
        docsText(
          'A run that failed can be tried again once what broke it is fixed: a value that was missing is on the contact now, or the provider answers again. It goes on from the step that failed, on the version it entered with, and an email it failed to send is really sent this time. A run that did not fail is refused with `run_not_failed`.',
        ),
        docsExample('runs.retry'),
        docsText(
          '<refAutomations>An automation</refAutomations> answers with the same numbers added up: how many entered, how many are inside now, and for each step how many it reached, sent, and saw opened and clicked.',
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
        docsExample('events.create'),
        docsList(
          'The types are `string`, `number`, `boolean` and `date`.',
          'A value that can be read as its type is converted: `"49"` becomes `49`, and a date becomes an ISO 8601 time.',
          '`event_data`: a value does not fit. The message names it.',
        ),
        docsText(
          'Every event you send is kept forever. An event answers with the latest times it was sent and what each one set off.',
        ),
        docsExample('events.get'),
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
          `The first step of a run is done while the event is answered. After that a schedule moves runs along once a minute, ${DASHBOARD_RUNS_PER_TICK} at a time, so a step can start up to a minute after it is due.`,
          `Automations can start each other through the mail they send. Such a chain stops after ${DASHBOARD_AUTOMATION_DEPTH_MAX} links.`,
        ),
      ],
    },
  ],
}
