import { ShellContext } from '#ui/lib/shell-context'
import { useContext } from 'react'

export function useShell() {
  return useContext(ShellContext)
}
