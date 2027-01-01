import {
  DNS_HELPER_FIND_LINKS,
  DNS_HELPER_OPTIONS,
  DNS_HELPER_PAIR_CLASS,
  DNS_HELPER_TYPE_FACES,
  dnsHelperExamples,
} from '@/constants/site-tool-dns-record-helper'
import type { DnsRecordHelperPartProps } from '@/types/interfaces/site-tool-dns-record-helper'
import { DnsRecordHelperField } from '@/components/site/tools/dns-record-helper-field'
import { DNS_HELPER_FIELDS, DNS_HELPER_KINDS } from '@/constants/dns-helper'
import { SiteToolExamples } from '@/components/site/site-tool-examples'
import { SegmentedTabs } from '@repo/ui/components/segmented-tabs'
import { SearchSelect } from '@repo/ui/components/search-select'
import { SEGMENTED_TABS_SIZES } from '@repo/ui/constants/ui'
import { DNS_MX, DNS_TXT } from '@/constants/dns-names'
import { DocsText } from '@/components/docs/docs-text'
import { m } from '@repo/messages/paraglide/messages'
import { Field } from '@repo/ui/components/field'
import { useId } from 'react'

export function DnsRecordHelperInputs({ tool }: DnsRecordHelperPartProps) {
  const id = useId()
  const { texts, reading, provider } = tool
  const face = DNS_HELPER_TYPE_FACES.find(({ value }) => value === texts.type)

  return (
    <div className="grid gap-5">
      <SegmentedTabs
        size={SEGMENTED_TABS_SIZES.PANEL}
        aria-label={m['site.tools.dnsRecordHelper.type']()}
        items={DNS_HELPER_TYPE_FACES.map(({ value, icon }) => ({ value, icon, label: value }))}
        value={texts.type}
        onValueChange={tool.setType}
      />
      <DnsRecordHelperField
        row
        tool={tool}
        field={DNS_HELPER_FIELDS.HOST}
        label={m['site.tools.dnsRecordHelper.host']()}
        hint={m['site.tools.dnsRecordHelper.rowHint']()}
        placeholder={face?.host() ?? ''}
      />
      <DnsRecordHelperField
        row
        long
        brief={texts.type !== DNS_TXT}
        tool={tool}
        field={DNS_HELPER_FIELDS.VALUE}
        label={m['site.tools.dnsRecordHelper.value']()}
        placeholder={face?.sample() ?? ''}
      />
      {texts.type === DNS_MX ? (
        <DnsRecordHelperField
          numeric
          tool={tool}
          field={DNS_HELPER_FIELDS.PRIORITY}
          label={m['site.tools.dnsRecordHelper.priority']()}
          placeholder={m['site.tools.dnsRecordHelper.priorityPlaceholder']()}
        />
      ) : null}
      <div className={DNS_HELPER_PAIR_CLASS}>
        <DnsRecordHelperField
          tool={tool}
          field={DNS_HELPER_FIELDS.DOMAIN}
          label={m['site.tools.dnsRecordHelper.domain']()}
          placeholder={
            reading.domainGuessed
              ? reading.domain
              : m['site.tools.dnsRecordHelper.domainPlaceholder']()
          }
        />
        <DnsRecordHelperField
          tool={tool}
          field={DNS_HELPER_FIELDS.ZONE}
          label={m['site.tools.dnsRecordHelper.zone']()}
          placeholder={
            reading.zoneGuessed && reading.zone.includes('.')
              ? reading.zone
              : m['site.tools.dnsRecordHelper.zonePlaceholder']()
          }
        />
      </div>
      <Field
        label={m['site.tools.dnsRecordHelper.provider']()}
        hint={
          <span className="text-muted-foreground text-xs">
            <DocsText
              text={m['site.tools.dnsRecordHelper.providerHint']()}
              links={DNS_HELPER_FIND_LINKS}
            />
          </span>
        }
        htmlFor={id}
        collapseError
      >
        <SearchSelect
          id={id}
          value={provider?.id ?? ''}
          options={DNS_HELPER_OPTIONS}
          onChange={tool.setProvider}
          placeholder={m['site.tools.dnsRecordHelper.providerPlaceholder']()}
          ariaLabel={m['site.tools.dnsRecordHelper.provider']()}
          className="w-full"
        />
      </Field>
      {reading.kind === DNS_HELPER_KINDS.SPF ? (
        <DnsRecordHelperField
          long
          tool={tool}
          field={DNS_HELPER_FIELDS.HELD}
          label={m['site.tools.dnsRecordHelper.held']()}
          hint={
            reading.domain.includes('.')
              ? m['site.tools.dnsRecordHelper.heldHint']({ name: reading.host.full })
              : undefined
          }
          placeholder={m['site.tools.dnsRecordHelper.heldPlaceholder']()}
        />
      ) : null}
      <SiteToolExamples items={dnsHelperExamples()} onPick={tool.pickExample} />
    </div>
  )
}
