import { SiteWindow } from '@/components/site/site-window'
import { TEMPLATE_DEVICE_CLASSES, TEMPLATE_DEVICES, TEMPLATE_FRAME_CLASS } from '@/constants/templates'
import { siteTemplateLooks, templateLookLabel, templatePreviewPath } from '@/lib/templates'
import type { TemplatePreviewProps } from '@/types/interfaces/templates'
import type { TemplateDevice } from '@/types/types/templates'
import { m } from '@repo/messages/paraglide/messages'
import { ChoiceChips } from '@repo/ui/components/choice-chips'
import { cn } from '@repo/ui/lib/utils'
import { useState } from 'react'

export function TemplatePreview({ template }: TemplatePreviewProps) {
  const [look, setLook] = useState(template.style)
  const [device, setDevice] = useState<TemplateDevice>(TEMPLATE_DEVICES.DESKTOP)

  return (
    <div className="grid min-w-0 gap-5">
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
        <ChoiceChips
          aria-label={m['templates.look']()}
          value={look}
          onValueChange={setLook}
          options={siteTemplateLooks().map((entry) => ({
            value: entry,
            label: templateLookLabel(entry),
          }))}
        />
        <ChoiceChips
          aria-label={m['templates.device']()}
          value={device}
          onValueChange={(next) =>
            setDevice(
              next === TEMPLATE_DEVICES.PHONE ? TEMPLATE_DEVICES.PHONE : TEMPLATE_DEVICES.DESKTOP,
            )
          }
          options={[
            { value: TEMPLATE_DEVICES.DESKTOP, label: m['templates.desktop']() },
            { value: TEMPLATE_DEVICES.PHONE, label: m['templates.phone']() },
          ]}
        />
      </div>
      <SiteWindow label={m['templates.previewLabel']({ name: template.name })} title={template.subject}>
        <div className="bg-gray-a3 p-4 sm:p-6">
          <iframe
            key={look}
            src={templatePreviewPath(template, look)}
            title={m['templates.previewFrame']({ name: template.name })}
            sandbox=""
            loading="lazy"
            className={cn(TEMPLATE_FRAME_CLASS, TEMPLATE_DEVICE_CLASSES[device])}
          />
        </div>
      </SiteWindow>
    </div>
  )
}
