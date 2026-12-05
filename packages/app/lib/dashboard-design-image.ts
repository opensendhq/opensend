import {
  DASHBOARD_DESIGN_IMAGE_NONE,
  DASHBOARD_DESIGN_IMAGE_SCHEME,
  DASHBOARD_DESIGN_IMAGE_STATES,
  DASHBOARD_DESIGN_NEW_IMAGE,
} from '@/constants/dashboard-design'
import { designFlatten } from '@/lib/dashboard-design'
import type { DashboardDesignImagePlace } from '@/types/interfaces/dashboard-design'
import {
  DASHBOARD_DESIGN_KINDS,
  DASHBOARD_DESIGN_WHOLE_SLOT,
} from '@repo/api/constants/dashboard-design'
import type { DashboardDesignBlock } from '@repo/api/types/interfaces/dashboard-design'
import { createContext } from 'react'

export const DashboardDesignImageHostingContext = createContext<boolean>(false)

const placeOf = (address: string): URL | null => {
  try {
    return new URL(address)
  } catch {
    return null
  }
}

export const designImagePlace = (src: string | undefined): DashboardDesignImagePlace => {
  const address = (src ?? '').trim()
  if (!address || address === DASHBOARD_DESIGN_NEW_IMAGE) return DASHBOARD_DESIGN_IMAGE_NONE
  if (DASHBOARD_DESIGN_WHOLE_SLOT.test(address)) {
    return { ...DASHBOARD_DESIGN_IMAGE_NONE, state: DASHBOARD_DESIGN_IMAGE_STATES.VARIABLE }
  }
  const place = placeOf(address)
  if (!place?.hostname) return DASHBOARD_DESIGN_IMAGE_NONE
  return {
    state:
      place.protocol === DASHBOARD_DESIGN_IMAGE_SCHEME
        ? DASHBOARD_DESIGN_IMAGE_STATES.HTTPS
        : DASHBOARD_DESIGN_IMAGE_STATES.OTHER,
    host: place.hostname.toLowerCase(),
    src: address,
  }
}

export const designImagesOf = (body: DashboardDesignBlock[], except: string): string[] => [
  ...new Set(
    designFlatten(body).flatMap(({ block }) =>
      block.kind === DASHBOARD_DESIGN_KINDS.IMG &&
      block.src &&
      block.id !== except &&
      block.src !== DASHBOARD_DESIGN_NEW_IMAGE &&
      placeOf(block.src)?.hostname
        ? [block.src]
        : [],
    ),
  ),
]
