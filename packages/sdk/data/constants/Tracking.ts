export interface HitKinds {
  HUMAN: 'human'
  PROXY: 'proxy'
  MACHINE: 'machine'
}

export const HIT_KINDS: HitKinds = {
    HUMAN: 'human',
    PROXY: 'proxy',
    MACHINE: 'machine'
}

export interface TrackingGrains {
  MINUTE: 'minute'
  HOUR: 'hour'
  DAY: 'day'
}

export const TRACKING_GRAINS: TrackingGrains = {
    MINUTE: 'minute',
    HOUR: 'hour',
    DAY: 'day'
}