export const virtualTime = (from: number = Date.now()) => {
  const clock = { now: from }
  const timers: { at: number; done: () => void }[] = []
  const wait = (ms: number) =>
    new Promise<void>((done) => {
      timers.push({ at: clock.now + ms, done })
    })
  const run = async <Answer>(work: Promise<Answer>): Promise<Answer> => {
    const state = { isOver: false }
    const over = () => {
      state.isOver = true
    }
    work.then(over, over)
    while (!state.isOver) {
      await Bun.sleep(2)
      const next = timers.toSorted((one, other) => one.at - other.at)[0]
      if (state.isOver || !next) continue
      timers.splice(timers.indexOf(next), 1)
      clock.now = Math.max(clock.now, next.at)
      next.done()
    }
    return work
  }
  return { clock, wait, run }
}
