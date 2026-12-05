export const valuesOf = <T extends object>(set: T): T[keyof T][] => Object.values(set) as T[keyof T][]
