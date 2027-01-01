import { DASHBOARD_IMAGE_SAVING_METHODS } from '#api/constants/dashboard-images'
import { DASHBOARD_NAMESPACES } from '#api/constants/dashboard-sets'
import type {
  DashboardToolNote,
  DashboardToolRewrite,
  DashboardToolWording,
} from '#api/types/interfaces/dashboard-surfaces'
import type { DashboardNamespace } from '#api/types/types/dashboard-sets'

export const CHATGPT_WITHHELD_NAMESPACES: DashboardNamespace[] = [
  DASHBOARD_NAMESPACES.API_KEYS,
  DASHBOARD_NAMESPACES.BILLING,
  DASHBOARD_NAMESPACES.IMPORTS,
  DASHBOARD_NAMESPACES.METHODS,
  DASHBOARD_NAMESPACES.SERVER,
]

export const CHATGPT_WITHHELD_METHODS: string[] = [
  'webhooks.create',
  'members.invite',
  'members.update',
  'members.remove',
  'workspace.update',
  'images.upload',
]

export const isChatgptTool = (method: string): boolean =>
  !CHATGPT_WITHHELD_METHODS.includes(method) &&
  !CHATGPT_WITHHELD_NAMESPACES.some((namespace) => method.startsWith(`${namespace}.`))

export const CHATGPT_ADDING_METHODS: string[] = [
  'audiences.create',
  'automations.create',
  'automations.duplicate',
  'broadcasts.create',
  'broadcasts.duplicate',
  'contactProperties.create',
  'domains.connect',
  'domains.create',
  'domains.verify',
  'drafts.create',
  'events.create',
  'images.add',
  'inboxes.create',
  'labels.create',
  'notes.create',
  'suppressions.create',
  'templates.create',
  'templates.duplicate',
  'topics.create',
]

export const CHATGPT_STARTING_METHODS: string[] = [
  'audiences.join',
  'audiences.leave',
  'contacts.create',
  'contacts.update',
]

export const CHATGPT_ATTACHING_METHODS: string[] = ['drafts.create', 'drafts.update']

export const CHATGPT_SHOWING_METHODS: string[] = ['topics.create', 'topics.update']

export const CHATGPT_REACHING_METHODS: string[] = [
  ...CHATGPT_STARTING_METHODS,
  ...DASHBOARD_IMAGE_SAVING_METHODS,
  ...CHATGPT_ATTACHING_METHODS,
  ...CHATGPT_SHOWING_METHODS,
  'automations.publish',
  'automations.resume',
  'emails.update',
  'webhooks.update',
]

export const CHATGPT_STARTS_NOTE: string =
  'If an active automation listens for this, it starts for the person and can email them.'

export const CHATGPT_COPIES_NOTE: string =
  'Saving it fetches the images and fonts it links from their addresses on the internet and keeps a copy, unless there is one already.'

export const CHATGPT_ATTACHES_NOTE: string =
  'A file given by its address is fetched from the internet.'

export const CHATGPT_SHOWS_NOTE: string =
  'Readers see a public topic, with its name and description, on the page where they manage their mail.'

export const CHATGPT_TOOL_NOTES: DashboardToolNote[] = [
  { methods: CHATGPT_STARTING_METHODS, note: CHATGPT_STARTS_NOTE },
  { methods: DASHBOARD_IMAGE_SAVING_METHODS, note: CHATGPT_COPIES_NOTE },
  { methods: CHATGPT_ATTACHING_METHODS, note: CHATGPT_ATTACHES_NOTE },
  { methods: CHATGPT_SHOWING_METHODS, note: CHATGPT_SHOWS_NOTE },
]

const CHATGPT_TEST_SHAPE: string =
  'Each is shaped like a test in the `trigger.conditions` of `automations_update`.'

export const CHATGPT_TOOL_WORDING: Record<string, Partial<DashboardToolWording>> = {
  'automations.create': {
    brief: {
      'trigger.conditions': CHATGPT_TEST_SHAPE,
      'steps.conditions': CHATGPT_TEST_SHAPE,
      'steps.branches.conditions': CHATGPT_TEST_SHAPE,
      'steps.design': 'It is shaped like the `design` of `templates_create`.',
      settings: 'They are shaped like the `settings` of `automations_update`.',
    },
  },
  'automations.update': {
    brief: {
      'trigger.conditions.conditions':
        'Each has the fields of a test outside a group, without `match` and `conditions`.',
      steps:
        'Each is shaped like a step of `automations_create`, and `automations_get` shows what is saved now.',
    },
    fields: {
      trigger:
        'What starts a run, as it should be saved. `automations_get` shows what is saved now.',
      settings:
        'The rules to change. What you leave out stays as it is, and `automations_get` shows what is saved now.',
    },
  },
}

export const CHATGPT_REWRITES: DashboardToolRewrite[] = [
  { from: ', or move to a larger plan.', to: ' first.' },
  { from: ', and a larger plan has more room now.', to: '.' },
  { from: ' A paid plan has no such limit.', to: '' },
  { from: ' Its owner chooses a paid plan for it, or closes it.', to: '' },
  {
    from: ' Its owner can choose one once the open invoice for its extra emails is paid, or close the workspace.',
    to: '',
  },
  { from: ' A larger plan has room for more people.', to: '' },
  {
    from: ' A larger plan can be chosen once the open invoice for its extra emails is paid.',
    to: '',
  },
]

export const CHATGPT_TOOL_BYTES_MAX: number = 16_000
