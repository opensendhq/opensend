import type { DesignSystemEmptyState } from '@/types/interfaces/design-system-empty-pages'
import {
  EnvelopeSimple,
  Globe,
  Key,
  Layout,
  ListMagnifyingGlass,
  Megaphone,
  TreeStructure,
  UsersThree,
  WebhooksLogo,
} from '@phosphor-icons/react'

export const DESIGN_SYSTEM_EMPTY_STATES: DesignSystemEmptyState[] = [
  {
    icon: EnvelopeSimple,
    title: 'No emails yet',
    description: 'Send your first message.',
    action: 'Send a test email',
  },
  {
    icon: Megaphone,
    title: 'No broadcasts yet',
    description: 'Send one message to everyone.',
    action: 'Create a broadcast',
  },
  {
    icon: UsersThree,
    title: 'No audiences yet',
    description: 'Group contacts who opted in.',
    action: 'Create an audience',
  },
  {
    icon: Layout,
    title: 'No templates yet',
    description: 'Save a layout, reuse it.',
    action: 'Create a template',
  },
  {
    icon: TreeStructure,
    title: 'No automations yet',
    description: 'Send messages on a trigger.',
    action: 'Create an automation',
  },
  {
    icon: Globe,
    title: 'No domains yet',
    description: 'Verify a domain to send.',
    action: 'Add a domain',
  },
  {
    icon: Key,
    title: 'No API keys yet',
    description: 'Create a key to send.',
    action: 'Create a key',
  },
  {
    icon: WebhooksLogo,
    title: 'No webhooks yet',
    description: 'Get delivery events as requests.',
    action: 'Add an endpoint',
  },
  {
    icon: ListMagnifyingGlass,
    title: 'No requests yet',
    description: 'API calls will appear here.',
  },
]
