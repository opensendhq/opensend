export const DASHBOARD_STARTER_FIELD: string = 'starter'

export const DASHBOARD_STARTER_STYLE_FIELD: string = 'style'

export const DASHBOARD_STARTER_CACHE_MAX: number = 128

export const DASHBOARD_STARTER_SAMPLE_ID: string = 'verify-code'

export const DASHBOARD_STARTER_STYLE_ALONE_MESSAGE: string =
  'A style is the look of a starter. Send starter with it, or leave style out.'

export const dashboardStarterBesideMessage = (holder: string): string =>
  `Leave design, html and text out when you send starter. A ${holder} made from a starter is built from the blocks of that starter.`

export const dashboardStarterMissingMessage = (id: string): string =>
  `There is no starter with the id ${id}. templates.starters lists the ones there are.`

export const DASHBOARD_STARTER_NOTE: string =
  'The id of a ready-made template to start from, such as `welcome`, in place of `design`, `html` and `text`. `templates.starters` lists them. The template gets its blocks, and its subject and defaults when you give none.'

export const DASHBOARD_BROADCAST_STARTER_NOTE: string =
  'The id of a ready-made template to start from, such as `announcement`, in place of `design`, `html` and `text`. `templates.starters` lists them. The broadcast gets its blocks, and its subject when you give none. A broadcast holds no defaults, so the variables of the starter are written out: each becomes its default, or its label when it has none, and a link or a picture with no default gets an example address to replace. The names a broadcast fills for each contact stay variables: `first_name`, `last_name`, `email`, `unsubscribe_url` and the keys of your contact properties.'

export const DASHBOARD_STARTER_STYLE_NOTE: string =
  'The look the starter is drawn in: `minimal`, `modern`, `bold`, `classic`, `dark` or `soft`. Without it, the default style of the starter. It goes with `starter` only.'
