export interface LinkPrefetchProps {
  onPage?: (page: string) => void
}

export interface NavigatorConnection {
  saveData?: boolean
  effectiveType?: string
}

export interface NavigatorWithConnection extends Navigator {
  connection?: NavigatorConnection
}
