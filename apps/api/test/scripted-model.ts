import { MockLanguageModelV3 } from 'ai/test'

export type Turn = { text?: string; calls?: Array<{ name: string; args: unknown }>; open?: string[]; fail?: boolean }

type Generated = Awaited<ReturnType<MockLanguageModelV3['doGenerate']>>

export const scripted = (turns: Turn[], modelId?: string) => {
  const seen: any[] = []
  let opens = 0
  const tried = new Set<string>()
  const model = new MockLanguageModelV3({
    modelId,
    doGenerate: async (options): Promise<Generated> => {
      const turn = turns[Math.min(seen.length, turns.length - 1)]!
      const offered = new Set((options.tools ?? []).map((tool) => tool.name))
      const closed = [...new Set([...(turn.open ?? []), ...(turn.calls ?? []).map((call) => call.name)])].filter((name) => !offered.has(name) && !tried.has(name))
      if (closed.length > 0 && offered.has('open_tools')) {
        opens += 1
        for (const name of closed) tried.add(name)
        return {
          content: [
            {
              type: 'tool-call',
              toolCallId: `open_${opens}`,
              toolName: 'open_tools',
              input: JSON.stringify({ names: closed }),
            },
          ],
          finishReason: { unified: 'tool-calls', raw: undefined },
          usage: {
            inputTokens: { total: 1, noCache: 1, cacheRead: 0, cacheWrite: 0 },
            outputTokens: { total: 1, text: 1, reasoning: 0 },
          },
          warnings: [],
        }
      }
      seen.push(options)
      tried.clear()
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
