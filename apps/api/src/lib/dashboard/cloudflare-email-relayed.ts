import { CLOUDFLARE_RELAY_CLOCK_MS } from '#api/constants/cloudflare-email'
import {
  CLOUDFLARE_RELAY_AT_HEADER,
  CLOUDFLARE_RELAY_DIGEST_HEADER,
  CLOUDFLARE_RELAY_FACTS_HEADER,
  CLOUDFLARE_RELAY_SIGNATURE_HEADER,
  CLOUDFLARE_RELAY_SIGNED_JOIN,
} from '#api/constants/cloudflare-relay'
import { DASHBOARD_PLATFORM_OUTCOMES } from '#api/constants/dashboard-sets'
import { hashOfBytes, sameText, signedWith } from '#api/lib/dashboard/seal'
import type {
  CloudflareRelayBody,
  CloudflareRelayDelivery,
  DashboardCloudflareEmail,
} from '#api/types/interfaces/cloudflare-email'

export const cloudflareRelayAhead = (
  { tools }: DashboardCloudflareEmail,
  { headers }: CloudflareRelayDelivery,
): number => tools.now() - Number(headers.get(CLOUDFLARE_RELAY_AT_HEADER) ?? '')

export const cloudflareRelaySigned = async (
  link: DashboardCloudflareEmail,
  delivery: CloudflareRelayDelivery,
): Promise<boolean> => {
  const { headers } = delivery
  const given = headers.get(CLOUDFLARE_RELAY_SIGNATURE_HEADER) ?? ''
  const at = headers.get(CLOUDFLARE_RELAY_AT_HEADER) ?? ''
  const fresh = Math.abs(cloudflareRelayAhead(link, delivery)) <= CLOUDFLARE_RELAY_CLOCK_MS
  if (!given || !fresh) return false
  const signed = [
    at,
    headers.get(CLOUDFLARE_RELAY_FACTS_HEADER) ?? '',
    headers.get(CLOUDFLARE_RELAY_DIGEST_HEADER) ?? '',
  ].join(CLOUDFLARE_RELAY_SIGNED_JOIN)
  return sameText(given, await signedWith(await link.relaySecret(), signed))
}

export const cloudflareRelayBody = async ({
  headers,
  read,
}: CloudflareRelayDelivery): Promise<CloudflareRelayBody> => {
  const { TOO_LARGE, UNVERIFIED } = DASHBOARD_PLATFORM_OUTCOMES
  const bytes = await read()
  if (!bytes) return { bytes, refused: TOO_LARGE }
  const told = headers.get(CLOUDFLARE_RELAY_DIGEST_HEADER) ?? ''
  const whole = sameText(told, await hashOfBytes(bytes))
  return { bytes: whole ? bytes : null, refused: UNVERIFIED }
}
