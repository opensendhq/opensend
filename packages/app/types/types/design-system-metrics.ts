import type {
  DesignSystemMetricsEvents,
  DesignSystemMetricsSteps,
} from '@/types/interfaces/design-system-metrics'

export type DesignSystemMetricsEvent = DesignSystemMetricsEvents[keyof DesignSystemMetricsEvents]

export type DesignSystemMetricsStep = DesignSystemMetricsSteps[keyof DesignSystemMetricsSteps]
