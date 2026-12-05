import { DASHBOARD_CREATE_PARAM } from '@/constants/dashboard-actions'
import { useSearchParams } from 'react-router'

export function useDesignSystemCreate() {
  const [params, setParams] = useSearchParams()
  const creating = params.has(DASHBOARD_CREATE_PARAM)

  const setCreating = (next: boolean) => {
    setParams(
      (current) => {
        const copy = new URLSearchParams(current)
        if (next) copy.set(DASHBOARD_CREATE_PARAM, '1')
        else copy.delete(DASHBOARD_CREATE_PARAM)
        return copy
      },
      { replace: true },
    )
  }

  return { creating, setCreating }
}
