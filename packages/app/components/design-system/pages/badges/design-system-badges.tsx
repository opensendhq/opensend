import { DesignSystemExample } from '@/components/design-system/design-system-example'
import {
  DESIGN_SYSTEM_CATEGORY_BADGES,
  DESIGN_SYSTEM_COMMAND_HINTS,
  DESIGN_SYSTEM_KBD_EXAMPLES,
  DESIGN_SYSTEM_METHODS,
  DESIGN_SYSTEM_OUTLINE_BADGES,
  DESIGN_SYSTEM_SCOPES,
  DESIGN_SYSTEM_STATUS_BADGES,
} from '@/constants/design-system'
import { Funnel } from '@phosphor-icons/react'
import { Badge } from '@repo/ui/components/badge'
import { FilterChip } from '@repo/ui/components/filter-chip'
import { Kbd } from '@repo/ui/components/kbd'
import { KeyHints } from '@repo/ui/components/key-hints'
import { MetaChip } from '@repo/ui/components/meta-chip'
import { MethodTag } from '@repo/ui/components/method-tag'
import { ScopeChip } from '@repo/ui/components/scope-chip'
import { StatusDot } from '@repo/ui/components/status-dot'
import { STATUS_KINDS, STATUS_STATES } from '@repo/ui/constants/status'
import { useMemo } from 'react'

export function DesignSystemBadges() {
  const designSystemCommandHints = useMemo(() => DESIGN_SYSTEM_COMMAND_HINTS(), [])
  return (
    <>
      <DesignSystemExample title="Status badges" uses={['badge']} note="<Badge variant> success · info · warning · danger · neutral">
        {DESIGN_SYSTEM_STATUS_BADGES.map(({ variant, label }) => (
          <Badge key={variant} variant={variant}>
            {label}
          </Badge>
        ))}
      </DesignSystemExample>
      <DesignSystemExample title="Outline badges" uses={['badge']}>
        {DESIGN_SYSTEM_OUTLINE_BADGES.map(({ variant, label }) => (
          <Badge key={variant} variant={variant}>
            {label}
          </Badge>
        ))}
      </DesignSystemExample>
      <DesignSystemExample title="Category badges" uses={['badge']}>
        {DESIGN_SYSTEM_CATEGORY_BADGES.map(({ variant, label }) => (
          <Badge key={variant} variant={variant}>
            {label}
          </Badge>
        ))}
      </DesignSystemExample>
      <DesignSystemExample title="Status dots" uses={['status-dot']}>
        <span className="flex items-center gap-2 text-sm">
          <StatusDot status={STATUS_STATES[STATUS_KINDS.OPERATIONAL]} />
          {STATUS_STATES[STATUS_KINDS.OPERATIONAL].label()}
        </span>
        <span className="flex items-center gap-2 text-sm">
          <StatusDot status={STATUS_STATES[STATUS_KINDS.DEGRADED]} />
          {STATUS_STATES[STATUS_KINDS.DEGRADED].label()}
        </span>
        <span className="flex items-center gap-2 text-sm">
          <StatusDot status={STATUS_STATES[STATUS_KINDS.OUTAGE]} />
          {STATUS_STATES[STATUS_KINDS.OUTAGE].label()}
        </span>
        <span className="flex items-center gap-2 text-sm">
          <StatusDot status={STATUS_STATES[STATUS_KINDS.MAINTENANCE]} />
          {STATUS_STATES[STATUS_KINDS.MAINTENANCE].label()}
        </span>
      </DesignSystemExample>
      <DesignSystemExample title="Tags and chips" uses={['method-tag', 'scope-chip', 'meta-chip', 'filter-chip']}>
        {DESIGN_SYSTEM_METHODS.map((method) => (
          <MethodTag key={method} method={method} size="bar" />
        ))}
        {DESIGN_SYSTEM_SCOPES.map((scope) => (
          <ScopeChip key={scope} scope={scope} />
        ))}
        <MetaChip>12 recipients</MetaChip>
        <MetaChip>3 attachments</MetaChip>
        <FilterChip
          icon={Funnel}
          label="Status"
          value="Delivered"
          removeLabel="Remove the status filter"
          onRemove={() => undefined}
        />
      </DesignSystemExample>
      <DesignSystemExample title="Keys" uses={['kbd']} note="<Kbd keys>">
        {DESIGN_SYSTEM_KBD_EXAMPLES.map(({ keys, label }) => (
          <span key={label} className="text-muted-foreground flex items-center gap-2 text-sm">
            {label}
            <Kbd keys={keys} />
          </span>
        ))}
      </DesignSystemExample>
      <DesignSystemExample
        title="Key hints"
        uses={['key-hints']}
        note="<KeyHints hints> the keys of a dialog or a menu, a word beside each"
      >
        <KeyHints hints={designSystemCommandHints} />
      </DesignSystemExample>
    </>
  )
}
