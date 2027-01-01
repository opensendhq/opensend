export const isLately = (at: number, now: number, most: number): boolean =>
  Math.abs(now - at) < most

export const isStillAhead = (until: number, now: number, most: number): boolean =>
  until > now && until - now <= most
