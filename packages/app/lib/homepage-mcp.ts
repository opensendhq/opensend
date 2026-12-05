import {
  HOMEPAGE_MCP_BOUNCED_ROWS,
  HOMEPAGE_MCP_EFFECTS,
  HOMEPAGE_MCP_MOMENTS,
  HOMEPAGE_MCP_QUEUED_ROW,
  HOMEPAGE_MCP_RECORDS,
  HOMEPAGE_MCP_ROWS,
  HOMEPAGE_MCP_SENT_ROW,
} from '@/constants/homepage-agents'
import type { HomepageMcpScript, HomepageMcpView } from '@/types/interfaces/homepage-agents'

export const homepageMcpView = (script: HomepageMcpScript, step: number): HomepageMcpView => {
  if (step < HOMEPAGE_MCP_MOMENTS.RESULT) return { emails: HOMEPAGE_MCP_ROWS }
  if (script.effect === HOMEPAGE_MCP_EFFECTS.RECORDS) return { records: HOMEPAGE_MCP_RECORDS }
  if (script.effect === HOMEPAGE_MCP_EFFECTS.FILTER) return { emails: HOMEPAGE_MCP_BOUNCED_ROWS }
  const fresh =
    step >= HOMEPAGE_MCP_MOMENTS.ANSWER ? HOMEPAGE_MCP_SENT_ROW : HOMEPAGE_MCP_QUEUED_ROW
  return { emails: [fresh, ...HOMEPAGE_MCP_ROWS.slice(0, -1)] }
}
