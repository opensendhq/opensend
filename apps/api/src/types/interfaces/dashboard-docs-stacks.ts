export interface DashboardDocsStackFile {
  path: string
  source: string
}

export interface DashboardDocsStack {
  id: string
  name: string
  version: string
  files: DashboardDocsStackFile[]
}

export interface DashboardDocsStackPrint {
  name: string
  version: string
  files: Record<string, string>
}
