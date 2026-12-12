import { DashboardDesignInspectorRow } from '@/components/dashboard/dashboard-design-inspector-row'
import {
  DASHBOARD_DESIGN_FONT_ADD,
  DASHBOARD_DESIGN_FONTS_HOSTED_LABEL,
  DASHBOARD_DESIGN_FONTS_HOSTED_PLACEHOLDER,
} from '@/constants/dashboard-design'
import { DASHBOARD_DESIGN_INSPECTOR_SELECT_CLASS } from '@/constants/dashboard-design-panels-inspector'
import { hostedDesignFont } from '@/lib/dashboard-design-fonts'
import type { DashboardDesignFontsProps } from '@/types/interfaces/dashboard-design'
import { Plus } from '@phosphor-icons/react'
import { DASHBOARD_DESIGN_FONTS_MAX } from '@repo/api/constants/dashboard-design'
import { DASHBOARD_HOSTED_FONTS } from '@repo/api/constants/dashboard-images'
import { Button } from '@repo/ui/components/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@repo/ui/components/select'
import { useState } from 'react'

export function DashboardDesignFontHosted({ fonts, onFonts }: DashboardDesignFontsProps) {
  const [family, setFamily] = useState('')
  const taken = new Set(fonts.map((font) => font.family.toLowerCase()))
  const offered = DASHBOARD_HOSTED_FONTS.filter((font) => !taken.has(font.family.toLowerCase()))
  const chosen = offered.find((font) => font.family === family)
  const full = fonts.length >= DASHBOARD_DESIGN_FONTS_MAX

  return (
    <form
      noValidate
      className="flex flex-col gap-2"
      onSubmit={(event) => {
        event.preventDefault()
        if (!chosen || full) return
        onFonts([...fonts, hostedDesignFont(chosen)])
        setFamily('')
      }}
    >
      <DashboardDesignInspectorRow label={DASHBOARD_DESIGN_FONTS_HOSTED_LABEL()}>
        <Select value={family} onValueChange={setFamily} disabled={full || offered.length === 0}>
          <SelectTrigger
            size="sm"
            aria-label={DASHBOARD_DESIGN_FONTS_HOSTED_LABEL()}
            className={DASHBOARD_DESIGN_INSPECTOR_SELECT_CLASS}
          >
            <SelectValue placeholder={DASHBOARD_DESIGN_FONTS_HOSTED_PLACEHOLDER()} />
          </SelectTrigger>
          <SelectContent>
            {offered.map((font) => (
              <SelectItem key={font.family} value={font.family}>
                {font.family}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </DashboardDesignInspectorRow>
      <Button
        type="submit"
        size="sm"
        variant="outline"
        disabled={!chosen || full}
        className="self-start"
      >
        <Plus />
        {DASHBOARD_DESIGN_FONT_ADD()}
      </Button>
    </form>
  )
}
