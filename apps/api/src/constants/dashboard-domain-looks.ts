export const DASHBOARD_DOMAIN_LOOKS_LOG_SCOPE: string = 'dashboard-domain-looks'

export const DASHBOARD_DOMAIN_LOOKS: readonly [number, number][] = [
  [3_600_000, 120_000],
  [86_400_000, 900_000],
  [345_600_000, 3_600_000],
]

export const DASHBOARD_DOMAIN_LOOK_SETTLED_MS: number = 43_200_000

export const DASHBOARD_DOMAIN_LOOKS_AT_ONCE: number = 3

export const DASHBOARD_DOMAIN_LOOK_AHEAD_MS: number = 60_000

export const DASHBOARD_DOMAIN_REFUSED_SUFFIX: string = '_refused'

export const DASHBOARD_DOMAIN_REFUSED_TITLE: string = 'The check was refused'

export const DASHBOARD_DOMAIN_REFUSALS_MAX: number = 5
