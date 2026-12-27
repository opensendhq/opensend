import type { LinkDescriptor } from 'react-router'

export const withStyles = (href: string, links: LinkDescriptor[]): LinkDescriptor[] => [
  { rel: 'stylesheet', href },
  ...links,
]
