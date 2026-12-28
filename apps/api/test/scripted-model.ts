import { MockLanguageModelV3 } from 'ai/test'

export type Turn = { text?: string; calls?: Array<{ name: string; args: unknown }>; fail?: boolean }

type Generated = Awaited<ReturnType<MockLanguageModelV3['doGenerate']>>

export const scripted = (turns: Turn[], modelId?: string) => {
  const seen: any[] = []
  const model = new MockLanguageModelV3({
    modelId,
    doGenerate: async (options): Promise<Generated> => {
      const turn = turns[Math.min(seen.length, turns.length - 1)]!
      seen.push(options)
      if (turn.fail) throw new Error('the provider is down')
      const content: Generated['content'] = []
      if (turn.text) content.push({ type: 'text', text: turn.text })
      for (const [index, call] of (turn.calls ?? []).entries()) {
        content.push({
          type: 'tool-call',
          toolCallId: `call_${seen.length}_${index}`,
          toolName: call.name,
          input: JSON.stringify(call.args),
        })
      }
      return {
        content,
        finishReason: { unified: turn.calls?.length ? 'tool-calls' : 'stop', raw: undefined },
        usage: {
          inputTokens: { total: 1, noCache: 1, cacheRead: 0, cacheWrite: 0 },
          outputTokens: { total: 1, text: 1, reasoning: 0 },
        },
        warnings: [],
      }
    },
  })
  return { model, seen }
}
