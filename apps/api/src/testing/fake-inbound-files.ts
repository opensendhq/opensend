import { DASHBOARD_LOCATION_HEADER } from '#api/constants/dashboard-auth'
import {
  FAKE_INBOUND_ABORTED,
  FAKE_INBOUND_BYTE_SPAN,
  FAKE_INBOUND_MISSING,
  FAKE_INBOUND_OK,
  FAKE_INBOUND_REDIRECT,
} from '#api/constants/fake-inbound-files'
import { fileDownload } from '#api/lib/dashboard/file-download'
import type {
  FakeInboundAnswer,
  FakeInboundFiles,
} from '#api/types/interfaces/fake-inbound-files'
import type { DashboardBytes, DashboardImageFetch } from '#api/types/types/dashboard-images'

export const fakeInboundBytes = (size: number): DashboardBytes =>
  Uint8Array.from({ length: size }, (_, index) => index % FAKE_INBOUND_BYTE_SPAN)

const stalled = (signal: AbortSignal | null | undefined): Promise<Response> =>
  new Promise<Response>((_resolve, reject) => {
    signal?.addEventListener('abort', () => reject(new Error(FAKE_INBOUND_ABORTED)))
  })

export const fakeInboundFiles = (): FakeInboundFiles => {
  const calls: string[] = []
  const answers = new Map<string, FakeInboundAnswer>()
  const send: DashboardImageFetch = (url, init) => {
    calls.push(url)
    const answer = answers.get(url)
    if (!answer) return Promise.resolve(new Response(null, { status: FAKE_INBOUND_MISSING }))
    if (answer.stalls) return stalled(init.signal)
    return Promise.resolve(
      new Response(answer.bytes, {
        status: answer.status,
        headers: answer.location ? { [DASHBOARD_LOCATION_HEADER]: answer.location } : {},
      }),
    )
  }
  return {
    calls,
    answers,
    hold: (url, bytes) => {
      answers.set(url, { status: FAKE_INBOUND_OK, bytes, location: null, stalls: false })
    },
    refuse: (url, status) => {
      answers.set(url, { status, bytes: null, location: null, stalls: false })
    },
    redirect: (url, location) => {
      answers.set(url, { status: FAKE_INBOUND_REDIRECT, bytes: null, location, stalls: false })
    },
    stall: (url) => {
      answers.set(url, { status: FAKE_INBOUND_OK, bytes: null, location: null, stalls: true })
    },
    send,
    downloadFile: fileDownload(send),
  }
}
