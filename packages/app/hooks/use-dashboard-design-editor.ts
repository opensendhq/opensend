import {
  DASHBOARD_EDITOR_UNDO_GAP_MS,
  DASHBOARD_EDITOR_UNDO_MAX,
} from '@/constants/dashboard-automation-editor'
import { designPathOfId, designUpdateAt } from '@/lib/dashboard-design'
import type {
  DashboardDesignEditorOptions,
  DashboardDesignEditorState,
} from '@/types/interfaces/dashboard-design'
import type { DashboardDesignChange } from '@/types/types/dashboard-design'
import type {
  DashboardDesign,
  DashboardDesignBlock,
  DashboardDesignFont,
} from '@repo/api/types/interfaces/dashboard-design'
import type { DashboardDesignStyle } from '@repo/api/types/types/dashboard-design'
import { useRef, useState } from 'react'

export function useDashboardDesignEditor({
  design,
  read,
  write,
}: DashboardDesignEditorOptions): DashboardDesignEditorState {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [revision, setRevision] = useState(0)
  const [past, setPast] = useState<DashboardDesign[]>([])
  const [future, setFuture] = useState<DashboardDesign[]>([])
  const [seen, setSeen] = useState<DashboardDesign | null>(design)
  const [own, setOwn] = useState<DashboardDesign | null>(null)
  const stamped = useRef(0)
  const written = useRef<DashboardDesign | null>(null)

  if (design !== seen) {
    setSeen(design)
    if (design === null) {
      setPast([])
      setFuture([])
      setSelectedId(null)
    } else if (seen !== null && design !== own && JSON.stringify(seen) !== JSON.stringify(design)) {
      setPast((held) => [...held, seen].slice(-DASHBOARD_EDITOR_UNDO_MAX))
      setFuture([])
      setSelectedId((id) => (id && designPathOfId(design.body, id) ? id : null))
      setRevision((count) => count + 1)
    }
  }

  const place = (next: DashboardDesign) => {
    written.current = next
    setOwn(next)
    write(next)
  }

  const change = (current: DashboardDesign, next: DashboardDesign) => {
    const now = Date.now()
    const continued =
      current === written.current && now - stamped.current <= DASHBOARD_EDITOR_UNDO_GAP_MS
    if (!continued) setPast((held) => [...held, current].slice(-DASHBOARD_EDITOR_UNDO_MAX))
    stamped.current = now
    setFuture([])
    place(next)
  }

  const step = (target: DashboardDesign | undefined, back: boolean) => {
    const current = read()
    if (!current || !target) return
    if (back) {
      setPast((held) => held.slice(0, -1))
      setFuture((held) => [...held, current])
    } else {
      setFuture((held) => held.slice(0, -1))
      setPast((held) => [...held, current])
    }
    stamped.current = 0
    place(target)
    setSelectedId((id) => (id && designPathOfId(target.body, id) ? id : null))
    setRevision((count) => count + 1)
  }

  return {
    selectedId,
    select: setSelectedId,
    setBody: (body: DashboardDesignBlock[], focus?: string) => {
      const current = read()
      if (!current) return
      change(current, { ...current, body })
      setSelectedId((id) => focus ?? (id && designPathOfId(body, id) ? id : null))
    },
    patch: (id: string, alter: DashboardDesignChange) => {
      const current = read()
      const path = current ? designPathOfId(current.body, id) : null
      if (!current || !path) return
      change(current, { ...current, body: designUpdateAt(current.body, path, alter) })
    },
    setPage: (style: DashboardDesignStyle | undefined) => {
      const current = read()
      if (!current) return
      const { style: _style, ...rest } = current
      change(current, style && Object.keys(style).length > 0 ? { ...rest, style } : rest)
    },
    setPreview: (preview: string) => {
      const current = read()
      if (!current) return
      const { preview: _preview, ...rest } = current
      change(current, preview ? { ...rest, preview } : rest)
    },
    setFonts: (fonts: DashboardDesignFont[]) => {
      const current = read()
      if (!current) return
      const { fonts: _fonts, ...rest } = current
      change(current, fonts.length > 0 ? { ...rest, fonts } : rest)
    },
    setDark: (dark: DashboardDesignStyle | undefined) => {
      const current = read()
      if (!current) return
      const { dark: _dark, ...rest } = current
      change(current, dark && Object.keys(dark).length > 0 ? { ...rest, dark } : rest)
    },
    setCss: (css: string) => {
      const current = read()
      if (!current) return
      const { css: _css, ...rest } = current
      change(current, css.trim() === '' ? rest : { ...rest, css })
    },
    canUndo: past.length > 0,
    canRedo: future.length > 0,
    undo: () => step(past.at(-1), true),
    redo: () => step(future.at(-1), false),
    revision,
  }
}
