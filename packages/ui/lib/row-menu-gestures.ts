import {
  ROW_MENU_LONG_PRESS_MS,
  ROW_MENU_LONG_PRESS_SLOP_PX,
  ROW_MENU_MOUSE_POINTER,
  ROW_MENU_NATIVE_SELECTOR,
  ROW_MENU_RELEASE_GUARD_MS,
  ROW_MENU_SCOPE_SELECTOR,
} from '#ui/constants/ui'
import type { RefObject } from 'react'
import type { RowContextMenuOpen } from '#ui/types/types/ui'
import { pointInside } from '#ui/lib/menu-anchor'
import { selectionInside } from '#ui/lib/row-context-menu'

const claimedPresses = new WeakSet<Event>()

const rowClickGuard = () => {
  let guardTimer = 0

  const swallowTouchEnd = (event: TouchEvent) => {
    if (event.cancelable) event.preventDefault()
  }

  const end = () => {
    window.clearTimeout(guardTimer)
    window.removeEventListener('click', swallowClick, true)
    window.removeEventListener('touchend', swallowTouchEnd, true)
    window.removeEventListener('pointerdown', end, true)
  }

  const swallowClick = (event: MouseEvent) => {
    event.preventDefault()
    event.stopPropagation()
    end()
  }

  const arm = () => {
    end()
    window.addEventListener('click', swallowClick, true)
    window.addEventListener('touchend', swallowTouchEnd, { capture: true, passive: false })
    window.addEventListener('pointerdown', end, true)
  }

  const endSoon = () => {
    guardTimer = window.setTimeout(end, ROW_MENU_RELEASE_GUARD_MS)
  }

  return { arm, end, endSoon }
}

const rowSelectionHold = (row: HTMLElement) => {
  let selectTimer = 0
  let heldSelect: string | null = null
  let heldWebkitSelect = ''

  const hold = () => {
    window.clearTimeout(selectTimer)
    if (heldSelect !== null) return
    heldSelect = row.style.getPropertyValue('user-select')
    heldWebkitSelect = row.style.getPropertyValue('-webkit-user-select')
    row.style.setProperty('user-select', 'none')
    row.style.setProperty('-webkit-user-select', 'none')
  }

  const restore = () => {
    window.clearTimeout(selectTimer)
    if (heldSelect === null) return
    row.style.setProperty('user-select', heldSelect)
    row.style.setProperty('-webkit-user-select', heldWebkitSelect)
    heldSelect = null
  }

  const restoreSoon = () => {
    window.clearTimeout(selectTimer)
    selectTimer = window.setTimeout(restore, ROW_MENU_RELEASE_GUARD_MS)
  }

  return { hold, restore, restoreSoon }
}

const rowPressTracker = (
  row: HTMLElement,
  triggerReady: () => boolean,
  openAt: (x: number, y: number) => void,
) => {
  let pressId: number | null = null
  let pressX = 0
  let pressY = 0
  let pressTimer = 0
  let fired = false
  const guard = rowClickGuard()
  const selection = rowSelectionHold(row)

  const fire = (x: number, y: number) => {
    window.clearTimeout(pressTimer)
    if (fired || !row.isConnected || !triggerReady()) return
    fired = true
    guard.arm()
    openAt(x, y)
  }

  const onPointerMove = (event: PointerEvent) => {
    if (event.pointerId !== pressId || fired) return
    const moved = Math.hypot(event.clientX - pressX, event.clientY - pressY)
    if (moved > ROW_MENU_LONG_PRESS_SLOP_PX) endPress()
  }

  const onPointerEnd = (event: PointerEvent) => {
    if (event.pointerId === pressId) endPress()
  }

  const onScroll = () => {
    if (!fired) endPress()
  }

  const stopTracking = () => {
    window.clearTimeout(pressTimer)
    pressId = null
    window.removeEventListener('pointermove', onPointerMove, true)
    window.removeEventListener('pointerup', onPointerEnd, true)
    window.removeEventListener('pointercancel', onPointerEnd, true)
    window.removeEventListener('scroll', onScroll, true)
  }

  const endPress = () => {
    if (pressId === null) return
    stopTracking()
    selection.restoreSoon()
    if (fired) guard.endSoon()
  }

  const startPress = (event: PointerEvent) => {
    stopTracking()
    guard.end()
    pressId = event.pointerId
    pressX = event.clientX
    pressY = event.clientY
    fired = false
    selection.hold()
    pressTimer = window.setTimeout(() => fire(pressX, pressY), ROW_MENU_LONG_PRESS_MS)
    window.addEventListener('pointermove', onPointerMove, true)
    window.addEventListener('pointerup', onPointerEnd, true)
    window.addEventListener('pointercancel', onPointerEnd, true)
    window.addEventListener('scroll', onScroll, { capture: true, passive: true })
  }

  const idle = () => pressId === null

  const dispose = () => {
    stopTracking()
    guard.end()
    selection.restore()
  }

  return { fire, startPress, idle, dispose }
}

export const attachRowContextMenu = (
  trigger: HTMLElement,
  row: HTMLElement,
  openRef: RefObject<RowContextMenuOpen>,
): (() => void) => {
  const triggerReady = () =>
    trigger.isConnected && !trigger.matches(':disabled') && trigger.getClientRects().length > 0

  const menuTarget = (target: EventTarget | null): Element | null => {
    const element = target instanceof Element ? target : null
    if (!element || element.closest(ROW_MENU_SCOPE_SELECTOR) !== row) return null
    if (element.closest(ROW_MENU_NATIVE_SELECTOR)) return null
    return triggerReady() ? element : null
  }

  const openAt = (x: number, y: number) => {
    const point = { x, y }
    openRef.current(trigger, pointInside(row.getBoundingClientRect(), point) ? point : null)
  }

  const press = rowPressTracker(row, triggerReady, openAt)

  const onPointerDown = (event: PointerEvent) => {
    if (event.pointerType === ROW_MENU_MOUSE_POINTER) return
    if (!event.isPrimary || event.button !== 0 || claimedPresses.has(event)) return
    const target = menuTarget(event.target)
    if (!target || trigger.contains(target)) return
    claimedPresses.add(event)
    press.startPress(event)
  }

  const onContextMenu = (event: MouseEvent) => {
    if (event.defaultPrevented) return
    if (!menuTarget(event.target)) return
    if (selectionInside(row)) return
    event.preventDefault()
    if (press.idle()) openAt(event.clientX, event.clientY)
    else press.fire(event.clientX, event.clientY)
  }

  row.addEventListener('contextmenu', onContextMenu)
  row.addEventListener('pointerdown', onPointerDown)
  return () => {
    row.removeEventListener('contextmenu', onContextMenu)
    row.removeEventListener('pointerdown', onPointerDown)
    press.dispose()
  }
}
