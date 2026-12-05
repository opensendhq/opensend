import { UiSettingsContext } from '#ui/components/context/ui-settings-context'
import { useContext } from 'react'

export const useUiSettings = () => useContext(UiSettingsContext)
