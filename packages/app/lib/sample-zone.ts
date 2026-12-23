let pinned: string | undefined

export const pinSampleZone = (zone: string): void => {
  pinned = zone
}

export const sampleZone = (): string | undefined => pinned
