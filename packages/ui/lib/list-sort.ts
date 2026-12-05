export const toggled = (values: readonly string[], value: string, checked: boolean): string[] =>
  checked ? [...values.filter((one) => one !== value), value] : values.filter((one) => one !== value)
