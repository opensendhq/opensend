export const gridRest = (count: number, columns: number): number =>
  (columns - (count % columns)) % columns
