import { isMac } from '#ui/lib/platform'

export const subscribe = () => () => {}

export const getSnapshot = () => isMac

export const getServerSnapshot = () => false
