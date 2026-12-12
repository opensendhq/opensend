import type {
  DashboardImageCopyStates,
  DashboardImageSent,
  DashboardImageUnsent,
} from '@/types/interfaces/dashboard-images'

export type DashboardImageCopyState = DashboardImageCopyStates[keyof DashboardImageCopyStates]

export type DashboardImageTaken = DashboardImageSent | DashboardImageUnsent
