import { AWS_TURN_MS, AWS_TURNS_MAX } from '#api/constants/aws'
import type { AwsClientOptions, AwsTurns } from '#api/types/interfaces/aws'

export const awsTurns = (wait: AwsClientOptions['wait']): AwsTurns => {
  let last: Promise<unknown> = Promise.resolve()
  let waiting = 0
  return {
    isBusy: () => waiting > 0,
    taken: async () => {
      if (waiting >= AWS_TURNS_MAX) return false
      waiting += 1
      last = last.then(() => wait(AWS_TURN_MS))
      try {
        await last
      } finally {
        waiting -= 1
      }
      return true
    },
  }
}
