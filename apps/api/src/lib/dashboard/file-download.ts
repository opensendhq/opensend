import { DASHBOARD_LOCATION_HEADER } from '#api/constants/dashboard-auth'
import {
  DASHBOARD_IMAGE_REDIRECT_STATUSES,
  DASHBOARD_IMAGE_REDIRECTS_MAX,
} from '#api/constants/dashboard-images'
import {
  DASHBOARD_INBOUND_FAULTS,
  DASHBOARD_INBOUND_REQUEST_HEADERS,
} from '#api/constants/dashboard-inbound'
import { publicAddressOf } from '#api/lib/dashboard/public-address'
import type { DashboardInboundFetchFailure } from '#api/types/interfaces/dashboard-inbound'
import type { DashboardImageFetch } from '#api/types/types/dashboard-images'
import type {
  DashboardFileFetch,
  DashboardInboundFault,
  DashboardInboundFetched,
} from '#api/types/types/dashboard-inbound'

const failed = (fault: DashboardInboundFault): DashboardInboundFetchFailure => ({ ok: false, fault })

const dropped = async (answer: Response): Promise<void> => {
  await answer.body?.cancel().catch(() => undefined)
}

const direct: DashboardImageFetch = (url, init) => fetch(url, init)

export const fileDownload =
  (send: DashboardImageFetch = direct): DashboardFileFetch =>
  async (url: string, timeoutMs: number): Promise<DashboardInboundFetched> => {
    const signal = AbortSignal.timeout(timeoutMs)
    let address = url
    try {
      for (let hop = 0; hop <= DASHBOARD_IMAGE_REDIRECTS_MAX; hop += 1) {
        if (!publicAddressOf(address)) return failed(DASHBOARD_INBOUND_FAULTS.ADDRESS)
        const answer = await send(address, {
          redirect: 'manual',
          signal,
          headers: DASHBOARD_INBOUND_REQUEST_HEADERS,
        })
        if (!DASHBOARD_IMAGE_REDIRECT_STATUSES.includes(answer.status)) {
          if (answer.ok && answer.body) return { ok: true, body: answer.body }
          await dropped(answer)
          return failed(
            answer.ok ? DASHBOARD_INBOUND_FAULTS.EMPTY : DASHBOARD_INBOUND_FAULTS.REFUSED,
          )
        }
        const next = answer.headers.get(DASHBOARD_LOCATION_HEADER)
        await dropped(answer)
        if (!next) return failed(DASHBOARD_INBOUND_FAULTS.UNREACHABLE)
        address = new URL(next, address).toString()
      }
      return failed(DASHBOARD_INBOUND_FAULTS.REDIRECTS)
    } catch {
      return failed(
        signal.aborted ? DASHBOARD_INBOUND_FAULTS.SLOW : DASHBOARD_INBOUND_FAULTS.UNREACHABLE,
      )
    }
  }
