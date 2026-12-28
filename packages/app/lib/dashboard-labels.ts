import type { DashboardApiInboxLabel } from '@/types/types/dashboard-api'
import { DASHBOARD_LABEL_COLORS } from '@repo/api/constants/dashboard-inboxes'

const spelled = (text: string): string => text.trim().toLowerCase()

export const labelTaken = (
  labels: readonly DashboardApiInboxLabel[],
  name: string,
  own?: string,
): boolean => labels.some((label) => label.id !== own && spelled(label.name) === spelled(name))

export const nextLabelColor = (labels: readonly DashboardApiInboxLabel[]): string => {
  const used = new Set(labels.map(({ color }) => spelled(color)))
  const free = DASHBOARD_LABEL_COLORS.find((color) => !used.has(spelled(color)))
  return free ?? DASHBOARD_LABEL_COLORS[labels.length % DASHBOARD_LABEL_COLORS.length] ?? ''
}

export const labelSwatchesOf = (colors: readonly string[], own: string | undefined): string[] =>
  own === undefined || colors.includes(own) ? [...colors] : [own, ...colors]

export const labelsInOrder = <Label extends Pick<DashboardApiInboxLabel, 'name'>>(
  labels: readonly Label[],
): Label[] =>
  [...labels].sort((left, right) => left.name.localeCompare(right.name))
