import {
  SERVER_FILE_LINE,
  SERVER_FIRST_BOOT_CODE_LINE,
  SERVER_FIRST_BOOT_HEAD_LINES,
  SERVER_FIRST_BOOT_LINE,
} from '#server/constants/server-setup'

export const firstBootScript = (installer: string): string => {
  const lines = installer.split(SERVER_FILE_LINE)
  return [
    ...lines.slice(0, SERVER_FIRST_BOOT_HEAD_LINES),
    SERVER_FIRST_BOOT_LINE,
    SERVER_FIRST_BOOT_CODE_LINE,
    '',
    ...lines.slice(SERVER_FIRST_BOOT_HEAD_LINES),
  ].join(SERVER_FILE_LINE)
}
