import type {
  CloudflareEmailAnswer,
  CloudflareEmailMethods,
  CloudflareEmailReceivings,
  CloudflareEmailRequest,
  CloudflareRelayAnswer,
  CloudflareRelayDelivery,
  DashboardCloudflareEmailDeps,
} from '#api/types/interfaces/cloudflare-email'

export type CloudflareEmailMethod = CloudflareEmailMethods[keyof CloudflareEmailMethods]

export type CloudflareEmailReceiving = CloudflareEmailReceivings[keyof CloudflareEmailReceivings]

export type CloudflareEmailAsk = (request: CloudflareEmailRequest) => Promise<CloudflareEmailAnswer>

export type CloudflareRelayReceiver = (
  delivery: CloudflareRelayDelivery,
  deps: DashboardCloudflareEmailDeps,
) => Promise<CloudflareRelayAnswer>
