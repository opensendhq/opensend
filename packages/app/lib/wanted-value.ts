import type { WantedChange } from '@/types/interfaces/wanted-value'

export const wantedValue = <Input extends object, Key extends keyof Input>(
  { isPending, variables }: WantedChange<Input>,
  key: Key,
  held: NonNullable<Input[Key]>,
): NonNullable<Input[Key]> => (isPending ? variables?.[key] : undefined) ?? held
