import { SiteToolWide } from '@/components/site/site-tool-wide'
import { DKIM_FORMS } from '@/constants/dkim-key'
import {
  SITE_TOOL_DKIM_FILE_TYPE,
  SITE_TOOL_DKIM_FORM_FACES,
} from '@/constants/site-tool-dkim-key-generator'
import { SITE_TOOL_WIDE_LINE_CLASS } from '@/constants/site-tool-wide'
import { dkimFileName } from '@/lib/dkim-key'
import { dkimMasked } from '@/lib/dkim-key-text'
import type { SiteToolDkimMadeProps } from '@/types/interfaces/site-tool-dkim-key-generator'
import type { DkimForm } from '@/types/types/dkim-key'
import { DownloadSimple, Eye, EyeSlash } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { CodeFigure } from '@repo/ui/components/code-figure'
import { CopyButton } from '@repo/ui/components/copy-button'
import { SegmentedTabs } from '@repo/ui/components/segmented-tabs'
import { SEGMENTED_TABS_SIZES } from '@repo/ui/constants/ui'
import { saveFile } from '@repo/ui/lib/save-file'
import { useState } from 'react'

export function DkimKeyGeneratorPrivate({ made }: SiteToolDkimMadeProps) {
  const [shown, setShown] = useState(false)
  const [form, setForm] = useState<DkimForm>(DKIM_FORMS.PKCS8)
  const { key, names } = made
  const faces = SITE_TOOL_DKIM_FORM_FACES.filter(({ value }) => key[value])
  const face = faces.find(({ value }) => value === form)
  const text = key[form] ?? key.pkcs8
  const name = dkimFileName(names, form)

  return (
    <SiteToolWide
      title={m['site.tools.dkimKeyGenerator.private.title']()}
      line={m['site.tools.dkimKeyGenerator.private.line']({ domain: names.domain })}
      actions={
        <>
          <Button type="button" variant="outline" size="sm" onClick={() => setShown(!shown)}>
            {shown ? <EyeSlash /> : <Eye />}
            {shown
              ? m['site.tools.dkimKeyGenerator.private.hide']()
              : m['site.tools.dkimKeyGenerator.private.show']()}
          </Button>
          <CopyButton value={text} face="outline">
            {m['common.actions.copy']()}
          </CopyButton>
          <Button
            type="button"
            size="sm"
            onClick={() => saveFile(new Blob([text], { type: SITE_TOOL_DKIM_FILE_TYPE }), name)}
          >
            <DownloadSimple />
            {m['site.tools.dkimKeyGenerator.private.download']()}
          </Button>
        </>
      }
    >
      <SegmentedTabs
        size={SEGMENTED_TABS_SIZES.PANEL}
        aria-label={m['site.tools.dkimKeyGenerator.private.forms']()}
        items={faces.map(({ value, label, icon }) => ({ value, label: label(), icon }))}
        value={form}
        onValueChange={setForm}
      />
      <p className={SITE_TOOL_WIDE_LINE_CLASS}>{face?.line(key.type)}</p>
      {shown ? null : (
        <p className="sr-only">{m['site.tools.dkimKeyGenerator.private.hidden']()}</p>
      )}
      <div aria-hidden={shown ? undefined : true} className="min-w-0">
        <CodeFigure plain caption={name} code={shown ? text.trimEnd() : dkimMasked(text)} />
      </div>
    </SiteToolWide>
  )
}
