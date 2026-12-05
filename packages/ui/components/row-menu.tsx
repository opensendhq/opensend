import { DropdownMenu, DropdownMenuTrigger } from '#ui/components/dropdown-menu'
import type { RowDropdownMenuProps, RowMenuPointer } from '#ui/types/interfaces/ui'
import { MenuPointContext, RowMenuContext } from '#ui/lib/row-menu-context'
import { useRowContextMenu } from '#ui/hooks/use-row-context-menu'
import { pinAnchorTo } from '#ui/lib/menu-anchor'
import * as React from 'react'

export function RowDropdownMenu({ open, onOpenChange, modal, children }: RowDropdownMenuProps) {
  const [ownOpen, setOwnOpen] = React.useState(false)
  const [pointer, setPointer] = React.useState<RowMenuPointer | null>(null)
  const isOpen = open ?? ownOpen
  const [wasOpen, setWasOpen] = React.useState(isOpen)
  if (isOpen !== wasOpen) {
    setWasOpen(isOpen)
    if (pointer?.fresh) setPointer({ ...pointer, fresh: false })
    else if (isOpen && pointer) setPointer(null)
  }
  const setOpen = (next: boolean) => {
    setOwnOpen(next)
    onOpenChange?.(next)
  }
  const register = useRowContextMenu((trigger, point) => {
    setPointer(point ? { trigger, point, fresh: true } : null)
    setOpen(true)
  })

  React.useLayoutEffect(() => {
    if (!isOpen || !pointer) return
    return pinAnchorTo(pointer.trigger, pointer.point)
  }, [isOpen, pointer])

  return (
    <RowMenuContext value={register}>
      <MenuPointContext value={pointer?.point ?? null}>
        <DropdownMenu
          open={isOpen}
          onOpenChange={(next) => {
            if (next) setPointer(null)
            setOpen(next)
          }}
          modal={modal}
        >
          {children}
        </DropdownMenu>
      </MenuPointContext>
    </RowMenuContext>
  )
}

export const RowDropdownTrigger = React.forwardRef<
  React.ElementRef<typeof DropdownMenuTrigger>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuTrigger>
>((props, ref) => {
  const register = React.use(RowMenuContext)
  const setRefs = React.useCallback(
    (node: HTMLButtonElement | null) => {
      register?.(node)
      if (typeof ref === 'function') ref(node)
      else if (ref) ref.current = node
    },
    [register, ref],
  )

  return <DropdownMenuTrigger ref={setRefs} {...props} />
})
RowDropdownTrigger.displayName = 'RowDropdownTrigger'
