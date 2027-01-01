import type { FakeCloudflareSubdomainAnswers } from '#api/types/interfaces/fake-cloudflare-email'

export type FakeCloudflareReach = (request: Request) => Promise<Response>

export type FakeCloudflareSubdomainAnswer =
  FakeCloudflareSubdomainAnswers[keyof FakeCloudflareSubdomainAnswers]
