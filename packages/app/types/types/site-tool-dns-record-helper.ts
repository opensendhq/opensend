import type {
  DnsHelperFacts,
  DnsHelperFields,
  DnsHelperHostWays,
  DnsHelperKinds,
  DnsHelperNotes,
  DnsHelperProblems,
  DnsHelperRowFields,
  SpfTermSources,
} from '@/types/interfaces/site-tool-dns-record-helper'

export type DnsHelperField = DnsHelperFields[keyof DnsHelperFields]

export type DnsHelperProblem = DnsHelperProblems[keyof DnsHelperProblems]

export type DnsHelperTroubles = Partial<Record<DnsHelperField, DnsHelperProblem>>

export type DnsHelperKind = DnsHelperKinds[keyof DnsHelperKinds]

export type DnsHelperHostWay = DnsHelperHostWays[keyof DnsHelperHostWays]

export type DnsHelperNote = DnsHelperNotes[keyof DnsHelperNotes]

export type DnsHelperRowField = DnsHelperRowFields[keyof DnsHelperRowFields]

export type DnsHelperSay = (facts: DnsHelperFacts) => string

export type SpfTermSource = SpfTermSources[keyof SpfTermSources]
