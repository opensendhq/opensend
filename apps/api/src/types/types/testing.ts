import type { TestingAnswer } from '#api/types/interfaces/testing'

export type TestingCall = (method: string, path: string, body?: unknown) => Promise<TestingAnswer>
