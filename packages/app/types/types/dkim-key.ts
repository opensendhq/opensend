import type {
  DkimForms,
  DkimKeyErrors,
  DkimKeyTypes,
  DkimNameErrors,
  DkimServers,
} from '@/types/interfaces/dkim-key'

export type DkimKeyType = DkimKeyTypes[keyof DkimKeyTypes]

export type DkimKeyError = DkimKeyErrors[keyof DkimKeyErrors]

export type DkimNameError = DkimNameErrors[keyof DkimNameErrors]

export type DkimForm = DkimForms[keyof DkimForms]

export type DkimServer = DkimServers[keyof DkimServers]

export type DkimAlgorithm = RsaHashedKeyGenParams | Algorithm
