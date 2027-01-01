import { SiteToolReference } from '@/components/site/site-tool-reference'
import {
  SITE_TOOL_DKIM_RFC,
  siteToolDkimTagsHead,
  siteToolDkimTagsRows,
  siteToolDkimTypesHead,
  siteToolDkimTypesRows,
} from '@/constants/site-tool-dkim-key-reference'
import { SITE_TOOL_DKIM_TYPES_REST } from '@/constants/site-tool-dkim-key-generator'
import { Key, Tag } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'

export function DkimKeyGeneratorReference() {
  return (
    <>
      <SiteToolReference
        icon={Key}
        label={m['site.tools.dkimKeyGenerator.typesTag']()}
        lead={m['site.tools.dkimKeyGenerator.typesLead']()}
        rest={SITE_TOOL_DKIM_TYPES_REST()}
        table={m['site.tools.dkimKeyGenerator.typesLabel']()}
        head={siteToolDkimTypesHead()}
        rows={siteToolDkimTypesRows()}
      />
      <SiteToolReference
        code
        icon={Tag}
        label={m['site.tools.dkimKeyGenerator.tagsTag']()}
        lead={m['site.tools.dkimKeyGenerator.tagsLead']()}
        rest={m['site.tools.dkimKeyGenerator.tagsRest']()}
        source={{
          to: SITE_TOOL_DKIM_RFC,
          label: m['site.tools.dkimKeyGenerator.tagsSource'](),
        }}
        table={m['site.tools.dkimKeyGenerator.tagsLabel']()}
        head={siteToolDkimTagsHead()}
        rows={siteToolDkimTagsRows()}
      />
    </>
  )
}
