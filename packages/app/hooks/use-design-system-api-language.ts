import {
  DESIGN_SYSTEM_API_DEFAULT_LANGUAGE,
  DESIGN_SYSTEM_API_LANGUAGE_LIST,
  DESIGN_SYSTEM_API_LANGUAGE_STORE,
} from '@/constants/design-system-api'
import type { DesignSystemApiState } from '@/types/interfaces/design-system-api'
import type { DesignSystemApiLanguage } from '@/types/types/design-system-api'
import { useState } from 'react'

const storedLanguage = (): DesignSystemApiLanguage => {
  try {
    const stored = localStorage.getItem(DESIGN_SYSTEM_API_LANGUAGE_STORE)
    const known = DESIGN_SYSTEM_API_LANGUAGE_LIST().find((entry) => entry.value === stored)
    return known?.value ?? DESIGN_SYSTEM_API_DEFAULT_LANGUAGE
  } catch {
    return DESIGN_SYSTEM_API_DEFAULT_LANGUAGE
  }
}

export function useDesignSystemApiLanguage(): DesignSystemApiState {
  const [language, setOwnLanguage] = useState<DesignSystemApiLanguage>(storedLanguage)

  const setLanguage = (next: DesignSystemApiLanguage) => {
    setOwnLanguage(next)
    try {
      localStorage.setItem(DESIGN_SYSTEM_API_LANGUAGE_STORE, next)
    } catch {
      return
    }
  }

  return { language, setLanguage }
}
