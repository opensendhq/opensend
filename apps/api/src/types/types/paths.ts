import type { AppPaths } from '#api/types/interfaces/app-paths'

export type AppPath = AppPaths[keyof AppPaths]

export type PathParamValue = string | number

export type PathParamTable = Partial<Record<string, PathParamValue>>

export type PathParamName<Segment extends string> = Segment extends `${infer Name}{${string}}`
  ? PathParamName<Name>
  : Segment extends `${infer Name}.${string}`
    ? PathParamName<Name>
    : Segment extends `${infer Name}?`
      ? Name
      : Segment

export type RequiredPathParams<Pattern extends string> = Pattern extends `${string}:${infer Rest}`
  ? Rest extends `${infer Segment}/${infer Tail}`
    ? (Segment extends `${string}?` ? never : PathParamName<Segment>) | RequiredPathParams<`/${Tail}`>
    : Rest extends `${string}?`
      ? never
      : PathParamName<Rest>
  : never

export type OptionalPathParams<Pattern extends string> = Pattern extends `${string}:${infer Rest}`
  ? Rest extends `${infer Segment}/${infer Tail}`
    ? (Segment extends `${string}?` ? PathParamName<Segment> : never) | OptionalPathParams<`/${Tail}`>
    : Rest extends `${string}?`
      ? PathParamName<Rest>
      : never
  : never

export type PathParams<Pattern extends string> = Record<RequiredPathParams<Pattern>, PathParamValue> &
  Partial<Record<OptionalPathParams<Pattern>, PathParamValue>>

export type OpenApiParam<Segment extends string> = Segment extends `${infer Name}{${string}}`
  ? `{${Name}}`
  : Segment extends `${infer Name}?`
    ? `{${Name}}?`
    : `{${Segment}}`

export type OpenApiPath<Pattern extends string> = Pattern extends `${infer Head}:${infer Rest}`
  ? Rest extends `${infer Segment}/${infer Tail}`
    ? `${Head}${OpenApiParam<Segment>}/${OpenApiPath<Tail>}`
    : `${Head}${OpenApiParam<Rest>}`
  : Pattern
