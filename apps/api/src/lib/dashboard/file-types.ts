import { DASHBOARD_FILE_TYPES, DASHBOARD_RAW_EXTENSION } from '#api/constants/dashboard-raw'

export const fileTypeOf = (filename: string): string | null => {
  const extension = DASHBOARD_RAW_EXTENSION.exec(filename.trim())?.[1]?.toLowerCase() ?? ''
  return DASHBOARD_FILE_TYPES[extension] ?? null
}
