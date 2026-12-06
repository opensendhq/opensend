import type { Ref } from 'react'
import type { LinkProps } from 'react-router'

export interface CurrentPagePlace {
  pathname: string
  search: string
}

export interface PageLinkProps extends LinkProps {
  current?: boolean
  ref?: Ref<HTMLAnchorElement>
}
