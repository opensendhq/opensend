import { ADMIN_PAGE_PARAMS } from '@/constants/admin-data'
import { useAdminParams } from '@/hooks/use-admin-params'
import { adminChoiceOf } from '@/lib/admin-params'
import type { AdminTabState } from '@/types/interfaces/admin-data'

export function useAdminTab<Value extends string>(
  values: readonly Value[],
  fallback: Value,
  kept: readonly string[] = [],
): AdminTabState<Value> {
  const { params, change } = useAdminParams()

  return {
    tab: adminChoiceOf(params.get(ADMIN_PAGE_PARAMS.TAB), values, fallback),
    setTab: (value) =>
      change({
        ...Object.fromEntries(
          [...params.keys()]
            .filter((name) => !kept.includes(name))
            .map((name): [string, string] => [name, '']),
        ),
        [ADMIN_PAGE_PARAMS.TAB]: value === fallback ? '' : value,
      }),
  }
}
