export const panelSize = (size: number | string | undefined): string | undefined =>
  typeof size === 'number' ? `${size}%` : size
