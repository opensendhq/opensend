import { DesignSystemExample } from '@/components/design-system/design-system-example'
import {
  DESIGN_SYSTEM_BUTTON_SIZES,
  DESIGN_SYSTEM_BUTTON_VARIANTS,
  DESIGN_SYSTEM_ICON_BUTTON_SIZES,
} from '@/constants/design-system'
import {
  ArrowRight,
  DotsThree,
  DownloadSimple,
  PaperPlaneTilt,
  Plus,
  Trash,
} from '@phosphor-icons/react'
import { Button } from '@repo/ui/components/button'

export function DesignSystemButtons() {
  return (
    <>
      <DesignSystemExample title="Variants" uses={['button']} note="<Button variant>">
        {DESIGN_SYSTEM_BUTTON_VARIANTS.map(({ variant, label }) => (
          <Button key={variant} variant={variant}>
            {label}
          </Button>
        ))}
      </DesignSystemExample>
      <DesignSystemExample title="Sizes" uses={['button']} note="tiny 24 · sm 32 · md 36 · lg 44">
        {DESIGN_SYSTEM_BUTTON_SIZES.map(({ size, label }) => (
          <Button key={size} size={size}>
            {label}
          </Button>
        ))}
        {DESIGN_SYSTEM_BUTTON_SIZES.map(({ size, label }) => (
          <Button key={size} size={size} variant="outline">
            {label}
          </Button>
        ))}
      </DesignSystemExample>
      <DesignSystemExample title="With icons" uses={['button']}>
        <Button>
          <Plus />
          Create API key
        </Button>
        <Button variant="secondary">
          <PaperPlaneTilt />
          Send test
        </Button>
        <Button variant="outline">
          <DownloadSimple />
          Export
        </Button>
        <Button variant="ghost">
          Read the docs
          <ArrowRight />
        </Button>
        <Button variant="destructiveOutline">
          <Trash />
          Delete domain
        </Button>
      </DesignSystemExample>
      <DesignSystemExample title="Icon only" uses={['button']} note="iconTiny 24 · iconCompact 28 · icon 36">
        {DESIGN_SYSTEM_ICON_BUTTON_SIZES.map(({ size, label }) => (
          <Button key={size} size={size} variant="outline" aria-label={label}>
            <DotsThree weight="bold" />
          </Button>
        ))}
        {DESIGN_SYSTEM_ICON_BUTTON_SIZES.map(({ size, label }) => (
          <Button key={size} size={size} variant="ghost" aria-label={label}>
            <Plus />
          </Button>
        ))}
        <Button size="icon" aria-label="Add">
          <Plus />
        </Button>
      </DesignSystemExample>
      <DesignSystemExample title="States" uses={['button']} note="disabled · isLoading">
        <Button disabled>Disabled</Button>
        <Button variant="secondary" disabled>
          Disabled
        </Button>
        <Button variant="outline" disabled>
          Disabled
        </Button>
        <Button isLoading>Saving</Button>
        <Button variant="secondary" isLoading>
          Verifying
        </Button>
        <Button variant="outline" size="icon" isLoading aria-label="Loading">
          <Plus />
        </Button>
      </DesignSystemExample>
    </>
  )
}
