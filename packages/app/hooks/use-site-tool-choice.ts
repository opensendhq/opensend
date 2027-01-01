import { useHydrated } from '@repo/ui/hooks/use-hydrated'
import { useSearchParams } from 'react-router'

export function useSiteToolChoice<T extends string>(
  name: string,
  choices: T[],
  usual: T,
): [T, (next: T) => void] {
  const [params, setParams] = useSearchParams()
  const hydrated = useHydrated()
  const asked = hydrated ? params.get(name) : null

  const choose = (next: T) =>
    setParams(
      (current) => {
        const changed = new URLSearchParams(current)
        if (next === usual) changed.delete(name)
        else changed.set(name, next)
        return changed
      },
      { replace: true, preventScrollReset: true },
    )

  return [choices.find((choice) => choice === asked) ?? usual, choose]
}
