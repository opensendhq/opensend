import type { MockLanguageModelV3 } from 'ai/test'

export type DashboardDocsModelResult = Awaited<ReturnType<MockLanguageModelV3['doGenerate']>>
