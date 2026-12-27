export interface WantedChange<Input extends object> {
  isPending: boolean
  variables: Input | undefined
}
