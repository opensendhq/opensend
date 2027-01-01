import {
  ROBOTS_CLOSED,
  ROBOTS_EVERYONE,
  ROBOTS_GROUP_PARTS,
  ROBOTS_KEYED_PATHS,
} from '#api/constants/robots'
import type { DashboardMethod } from '#api/types/interfaces/dashboard'

const groupOf = (path: string): string => path.split('/').slice(0, ROBOTS_GROUP_PARTS).join('/')

export const apiRobots = (methods: readonly DashboardMethod[]): string => {
  const keyed = new Set([...ROBOTS_KEYED_PATHS, ...methods.map(({ http }) => groupOf(http.path))])
  const closed = [...keyed].sort().map((path) => `${ROBOTS_CLOSED} ${path}`)
  return [ROBOTS_EVERYONE, ...closed, ''].join('\n')
}
