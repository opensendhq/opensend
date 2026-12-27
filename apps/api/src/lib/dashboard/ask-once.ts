export const begun = <Answer>(work: Promise<Answer>): Promise<Answer> => {
  work.catch(() => undefined)
  return work
}

export const askedOnce = <Answer>(
  held: Map<string, Promise<Answer>>,
  key: string,
  ask: () => Promise<Answer>,
): Promise<Answer> => {
  const known = held.get(key)
  if (known) return known
  const asking = begun(ask())
  held.set(key, asking)
  return asking
}
