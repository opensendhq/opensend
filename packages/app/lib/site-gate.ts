import type { ReactElement } from 'react'

const shown = new Set<ReactElement['type']>()

export const siteViewShown = ({ type }: ReactElement): boolean => shown.has(type)

export const rememberSiteView = ({ type }: ReactElement): void => {
  shown.add(type)
}
