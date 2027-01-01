import {
  DASHBOARD_STARTER_OWN_SAMPLES,
  DASHBOARD_STARTER_SAMPLE_LINK,
  DASHBOARD_STARTER_SAMPLE_LINK_HUMP,
  DASHBOARD_STARTER_SAMPLE_LINK_SUFFIX,
  DASHBOARD_STARTER_SAMPLES,
} from '#api/constants/dashboard-starter-samples'
import type {
  DashboardStarterSpec,
  DashboardStarterVariable,
} from '#api/types/interfaces/dashboard-starters'
import { DASHBOARD_STARTER_VARIABLE_KINDS } from '#api/constants/dashboard-starter-kit'

const linkOf = (name: string): string =>
  `${DASHBOARD_STARTER_SAMPLE_LINK}${name
    .replace(DASHBOARD_STARTER_SAMPLE_LINK_SUFFIX, '')
    .replace(DASHBOARD_STARTER_SAMPLE_LINK_HUMP, (letter) => `-${letter.toLowerCase()}`)}`

export const starterSampleOf = (
  spec: DashboardStarterSpec,
  variable: DashboardStarterVariable,
): string => {
  const sample =
    DASHBOARD_STARTER_OWN_SAMPLES[spec.slug]?.[variable.name] ??
    DASHBOARD_STARTER_SAMPLES[variable.name] ??
    variable.default ??
    ''
  return sample === '' && variable.kind === DASHBOARD_STARTER_VARIABLE_KINDS.URL
    ? linkOf(variable.name)
    : sample
}
