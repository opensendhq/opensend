import type { DesignSystemPlanCard } from '@/types/interfaces/design-system'

export const DESIGN_SYSTEM_PLAN_CARDS: DesignSystemPlanCard[] = [
  {
    id: 'small',
    name: 'Small',
    tag: 'Current plan',
    price: '$10',
    caption: 'per month, paid monthly',
    other: '$8 per month, paid yearly',
    lines: ['1,000 emails a month', '1 domain', 'Sending stops at the limit'],
    action: 'Your plan',
    current: true,
  },
  {
    id: 'large',
    name: 'Large',
    price: '$40',
    caption: 'per month, paid monthly',
    other: '$32 per month, paid yearly',
    lines: ['50,000 emails a month', 'Unlimited domains', '$1 for every 1,000 emails more'],
    action: 'Upgrade to Large',
    current: false,
  },
]
