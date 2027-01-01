import {
  DASHBOARD_MAIL_RESULT,
  DASHBOARD_MAIL_RESULT_HELO,
  DASHBOARD_MAIL_RESULT_METHODS,
  DASHBOARD_MAIL_RESULT_SENDER,
  DASHBOARD_MAIL_RESULTS_MAX,
  DASHBOARD_MAIL_RESULTS_WORD,
} from '#api/constants/dashboard-mail-results'
import { DASHBOARD_PLATFORM_VERDICTS } from '#api/constants/dashboard-platform'
import type { DashboardMailResult } from '#api/types/interfaces/dashboard-mail-results'
import type { DashboardPlatformVerdicts } from '#api/types/interfaces/dashboard-platform'

const piecesOf = (header: string): string[] => {
  const pieces: string[] = []
  let piece: string[] = []
  let depth = 0
  let quoted = false
  let escaped = false
  for (const letter of header) {
    if (escaped) {
      if (depth === 0) piece.push(letter)
      escaped = false
    } else if (letter === '\\' && (quoted || depth > 0)) escaped = true
    else if (letter === '"' && depth === 0) quoted = !quoted
    else if (quoted) piece.push(letter)
    else if (letter === '(') {
      piece.push(' ')
      depth += 1
    } else if (letter === ')' && depth > 0) depth -= 1
    else if (depth > 0) continue
    else if (letter === ';') {
      pieces.push(piece.join('').trim())
      piece = []
    } else piece.push(letter)
  }
  pieces.push(piece.join('').trim())
  return pieces
}

const resultsIn = (pieces: readonly string[]): DashboardMailResult[] =>
  pieces.flatMap((piece) => {
    const [, method, result] = DASHBOARD_MAIL_RESULT.exec(piece) ?? []
    return method && result
      ? [{ method: method.toLowerCase(), result: result.toLowerCase(), told: piece.toLowerCase() }]
      : []
  })

export const mailVerdictsIn = (
  header: string,
  authority: string,
): DashboardPlatformVerdicts | null => {
  const [named = '', ...pieces] = piecesOf(header.slice(0, DASHBOARD_MAIL_RESULTS_MAX))
  const [who = ''] = DASHBOARD_MAIL_RESULTS_WORD.exec(named) ?? []
  if (who.toLowerCase() !== authority) return null
  const results = resultsIn(pieces)
  const { SPF, DKIM, DMARC, ARC } = DASHBOARD_MAIL_RESULT_METHODS
  const of = (wanted: string): DashboardMailResult[] =>
    results.filter(({ method }) => method === wanted)
  const sender =
    of(SPF).find(({ told }) => told.includes(DASHBOARD_MAIL_RESULT_SENDER)) ??
    of(SPF).find(({ told }) => !told.includes(DASHBOARD_MAIL_RESULT_HELO))
  const signature =
    of(DKIM).find(({ result }) => result === DASHBOARD_PLATFORM_VERDICTS.PASS) ?? of(DKIM)[0]
  return {
    spf: sender?.result ?? null,
    dkim: signature?.result ?? null,
    dmarc: of(DMARC)[0]?.result ?? null,
    arc: of(ARC)[0]?.result ?? null,
  }
}
