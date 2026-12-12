import { DashboardDesignFontHosted } from '@/components/dashboard/dashboard-design-font-hosted'
import { DashboardDesignFontState } from '@/components/dashboard/dashboard-design-font-state'
import { DashboardDesignFontUpload } from '@/components/dashboard/dashboard-design-font-upload'
import { DashboardDesignInspectorRow } from '@/components/dashboard/dashboard-design-inspector-row'
import {
  DASHBOARD_DESIGN_FONT_ADD,
  DASHBOARD_DESIGN_FONT_DRAFT,
  DASHBOARD_DESIGN_FONT_FALLBACK_LABEL,
  DASHBOARD_DESIGN_FONT_FULL,
  DASHBOARD_DESIGN_FONT_NAME_LABEL,
  DASHBOARD_DESIGN_FONT_NAME_PLACEHOLDER,
  DASHBOARD_DESIGN_FONT_STYLE_LABEL,
  DASHBOARD_DESIGN_FONT_STYLE_OPTIONS,
  DASHBOARD_DESIGN_FONT_URL_LABEL,
  DASHBOARD_DESIGN_FONT_URL_PLACEHOLDER,
  DASHBOARD_DESIGN_FONT_WEIGHT_LABEL,
  DASHBOARD_DESIGN_FONTS_EMPTY,
  DASHBOARD_DESIGN_FONTS_EMPTY_HINT,
  DASHBOARD_DESIGN_FONTS_HINT,
  designFontLine,
  designFontRemove,
} from '@/constants/dashboard-design'
import {
  DASHBOARD_DESIGN_FONT_STACKS,
  DASHBOARD_DESIGN_INSPECTOR_INPUT_CLASS,
  DASHBOARD_DESIGN_INSPECTOR_NOTE_CLASS,
  DASHBOARD_DESIGN_INSPECTOR_SELECT_CLASS,
  DASHBOARD_DESIGN_WEIGHTS,
} from '@/constants/dashboard-design-panels-inspector'
import {
  designFontFamilyOf,
  designFontFault,
  designFontOf,
  designFontStyle,
  designFontWeight,
} from '@/lib/dashboard-design-fonts'
import { DashboardDesignImageHostingContext } from '@/lib/dashboard-design-image'
import type {
  DashboardDesignFontDraft,
  DashboardDesignFontsProps,
} from '@/types/interfaces/dashboard-design'
import { Plus, TextAa, X } from '@phosphor-icons/react'
import {
  DASHBOARD_DESIGN_FONT_STYLES,
  DASHBOARD_DESIGN_FONTS_MAX,
} from '@repo/api/constants/dashboard-design'
import { valuesOf } from '@repo/api/constants/sets'
import { Button } from '@repo/ui/components/button'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { Hint } from '@repo/ui/components/hint'
import { Input } from '@repo/ui/components/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@repo/ui/components/select'
import { EMPTY_SLOT_SIZES, FIELD_ERROR_COMPACT_CLASS } from '@repo/ui/constants/ui'
import { use, useState } from 'react'

export function DashboardDesignFonts({ fonts, onFonts }: DashboardDesignFontsProps) {
  const [draft, setDraft] = useState<DashboardDesignFontDraft>(DASHBOARD_DESIGN_FONT_DRAFT)
  const [tried, setTried] = useState(false)
  const hosted = use(DashboardDesignImageHostingContext)
  const full = fonts.length >= DASHBOARD_DESIGN_FONTS_MAX
  const fault = designFontFault(draft, fonts)
  const shown = tried ? fault : null
  const set = (change: Partial<DashboardDesignFontDraft>) => setDraft({ ...draft, ...change })

  return (
    <>
      <p className={DASHBOARD_DESIGN_INSPECTOR_NOTE_CLASS}>{DASHBOARD_DESIGN_FONTS_HINT()}</p>
      {fonts.length === 0 ? (
        <EmptySlot
          framed
          size={EMPTY_SLOT_SIZES.COMPACT}
          icon={TextAa}
          title={DASHBOARD_DESIGN_FONTS_EMPTY()}
          description={DASHBOARD_DESIGN_FONTS_EMPTY_HINT()}
        />
      ) : (
        <ul className="bg-card divide-y rounded-lg border">
          {fonts.map((font) => (
            <li
              key={`${font.family}:${designFontWeight(font)}:${designFontStyle(font)}`}
              className="flex items-center gap-2 py-1.5 pl-2.5 pr-1"
            >
              <div className="min-w-0 flex-1">
                <p className="text-foreground text-caption truncate font-medium">{font.family}</p>
                <p className="text-muted-foreground truncate text-[11px] leading-tight">
                  {designFontLine(designFontWeight(font), designFontStyle(font))}
                </p>
                {hosted ? <DashboardDesignFontState url={font.url} /> : null}
              </div>
              <Hint label={designFontRemove(font.family)}>
                <Button
                  type="button"
                  variant="quiet"
                  size="iconCompact"
                  aria-label={designFontRemove(font.family)}
                  onClick={() => onFonts(fonts.filter((other) => other !== font))}
                >
                  <X />
                </Button>
              </Hint>
            </li>
          ))}
        </ul>
      )}
      <DashboardDesignFontHosted fonts={fonts} onFonts={onFonts} />
      <form
        noValidate
        className="flex flex-col gap-2"
        onSubmit={(event) => {
          event.preventDefault()
          setTried(true)
          if (full || fault) return
          onFonts([...fonts, designFontOf(draft)])
          setDraft(DASHBOARD_DESIGN_FONT_DRAFT)
          setTried(false)
        }}
      >
        <DashboardDesignInspectorRow label={DASHBOARD_DESIGN_FONT_NAME_LABEL()}>
          <Input
            value={draft.family}
            placeholder={DASHBOARD_DESIGN_FONT_NAME_PLACEHOLDER()}
            aria-label={DASHBOARD_DESIGN_FONT_NAME_LABEL()}
            aria-invalid={shown?.field === 'family' || undefined}
            autoComplete="off"
            spellCheck={false}
            onChange={(event) => set({ family: event.target.value })}
            className={DASHBOARD_DESIGN_INSPECTOR_INPUT_CLASS}
          />
        </DashboardDesignInspectorRow>
        <DashboardDesignInspectorRow label={DASHBOARD_DESIGN_FONT_URL_LABEL()}>
          <Input
            value={draft.url}
            placeholder={DASHBOARD_DESIGN_FONT_URL_PLACEHOLDER}
            aria-label={DASHBOARD_DESIGN_FONT_URL_LABEL()}
            aria-invalid={shown?.field === 'url' || undefined}
            autoComplete="off"
            spellCheck={false}
            onChange={(event) => set({ url: event.target.value })}
            className={DASHBOARD_DESIGN_INSPECTOR_INPUT_CLASS}
          />
        </DashboardDesignInspectorRow>
        {hosted ? (
          <DashboardDesignFontUpload
            onUploaded={(font) =>
              setDraft((now) => ({
                ...now,
                url: font.url ?? now.url,
                family: now.family || designFontFamilyOf(font.source),
              }))
            }
          />
        ) : null}
        <DashboardDesignInspectorRow label={DASHBOARD_DESIGN_FONT_FALLBACK_LABEL()}>
          <Select value={draft.fallback} onValueChange={(fallback) => set({ fallback })}>
            <SelectTrigger
              size="sm"
              aria-label={DASHBOARD_DESIGN_FONT_FALLBACK_LABEL()}
              className={DASHBOARD_DESIGN_INSPECTOR_SELECT_CLASS}
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {DASHBOARD_DESIGN_FONT_STACKS().map((stack) => (
                <SelectItem key={stack.value} value={stack.value}>
                  {stack.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </DashboardDesignInspectorRow>
        <DashboardDesignInspectorRow label={DASHBOARD_DESIGN_FONT_WEIGHT_LABEL()}>
          <Select value={draft.weight} onValueChange={(weight) => set({ weight })}>
            <SelectTrigger
              size="sm"
              aria-label={DASHBOARD_DESIGN_FONT_WEIGHT_LABEL()}
              className={DASHBOARD_DESIGN_INSPECTOR_SELECT_CLASS}
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {DASHBOARD_DESIGN_WEIGHTS().map((weight) => (
                <SelectItem key={weight.value} value={weight.value}>
                  {weight.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </DashboardDesignInspectorRow>
        <DashboardDesignInspectorRow label={DASHBOARD_DESIGN_FONT_STYLE_LABEL()}>
          <Select
            value={draft.style}
            onValueChange={(next) => {
              const style = valuesOf(DASHBOARD_DESIGN_FONT_STYLES).find((known) => known === next)
              if (style) set({ style })
            }}
          >
            <SelectTrigger
              size="sm"
              aria-label={DASHBOARD_DESIGN_FONT_STYLE_LABEL()}
              className={DASHBOARD_DESIGN_INSPECTOR_SELECT_CLASS}
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {DASHBOARD_DESIGN_FONT_STYLE_OPTIONS().map((style) => (
                <SelectItem key={style.value} value={style.value}>
                  {style.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </DashboardDesignInspectorRow>
        {shown ? <p className={FIELD_ERROR_COMPACT_CLASS}>{shown.message}</p> : null}
        {full ? (
          <p className={DASHBOARD_DESIGN_INSPECTOR_NOTE_CLASS}>{DASHBOARD_DESIGN_FONT_FULL()}</p>
        ) : null}
        <Button type="submit" size="sm" variant="outline" disabled={full} className="self-start">
          <Plus />
          {DASHBOARD_DESIGN_FONT_ADD()}
        </Button>
      </form>
    </>
  )
}
