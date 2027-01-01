export const inChunks = <Item>(items: readonly Item[], size: number): Item[][] =>
  Array.from({ length: Math.ceil(items.length / size) }, (_, place) =>
    items.slice(place * size, (place + 1) * size),
  )

export const inLanes = async <Item, Answer>(
  items: readonly Item[],
  lanes: number,
  work: (item: Item) => Promise<Answer>,
): Promise<Answer[]> => {
  const answers: Answer[] = []
  const waiting = items.entries()
  let failed = false
  const lane = async (): Promise<void> => {
    try {
      for (const [place, item] of waiting) {
        if (failed) return
        answers[place] = await work(item)
      }
    } catch (error) {
      failed = true
      throw error
    }
  }
  await Promise.all(Array.from({ length: Math.min(Math.max(1, lanes), items.length) }, lane))
  return answers
}
