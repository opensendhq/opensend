import {
  HOMEPAGE_DELIVERY_STATES,
  HOMEPAGE_DOOR_ENTRIES,
  HOMEPAGE_DOOR_ORDER,
} from '@/constants/homepage'
import {
  HOMEPAGE_SEND_KIND_ENTRIES,
  HOMEPAGE_SEND_KIND_ORDER,
  HOMEPAGE_SEND_KINDS,
} from '@/constants/homepage-send'
import { designSystemApiSections } from '@/lib/design-system-api'
import type {
  HomepageDeliveryRun,
  HomepageDoorEntry,
  HomepageDoorSample,
} from '@/types/interfaces/homepage'
import type { HomepageSendKindEntry } from '@/types/interfaces/homepage-send'
import type { HomepageDeliveryState } from '@/types/types/homepage'
import { DASHBOARD_NAMESPACES } from '@repo/api/constants/dashboard-sets'

export const homepageDoorSample = (
  door: HomepageDoorEntry,
  kind: HomepageSendKindEntry = HOMEPAGE_SEND_KIND_ENTRIES[HOMEPAGE_SEND_KINDS.TRANSACTIONAL],
): HomepageDoorSample => {
  const operation = kind.operation()
  const section = designSystemApiSections(
    {
      id: kind.id,
      title: operation.title,
      namespace: DASHBOARD_NAMESPACES.EMAILS,
      operations: [operation],
    },
    door.language,
  ).find((entry) => entry.id === operation.id)

  return { code: section?.code ?? '', language: section?.language }
}

export const homepageDeliveryState = (
  sent: boolean,
  still: boolean,
  last: HomepageDeliveryState,
  reached: HomepageDeliveryRun | null,
  run: string,
): HomepageDeliveryState => {
  if (!sent) return HOMEPAGE_DELIVERY_STATES.WAITING
  if (still) return last
  return reached?.run === run ? reached.state : HOMEPAGE_DELIVERY_STATES.WAITING
}

export const homepageDoorLines = (): number =>
  Math.max(
    ...HOMEPAGE_DOOR_ORDER.flatMap((door) =>
      HOMEPAGE_SEND_KIND_ORDER.map(
        (kind) =>
          homepageDoorSample(HOMEPAGE_DOOR_ENTRIES[door], HOMEPAGE_SEND_KIND_ENTRIES[kind]).code.split(
            '\n',
          ).length,
      ),
    ),
  )

export const homepageSendRun = (door: HomepageDoorEntry, kind: HomepageSendKindEntry): string =>
  `${door.id}:${kind.id}`
