import type { OpenApiPath, PathParamTable, PathParams } from '#api/types/types/paths'

export const PATH_PARAM: RegExp = /:([A-Za-z0-9_]+)(?:\{[^}]*\})?/g

export const OPTIONAL_PATH_PARAM: RegExp = /\/:([A-Za-z0-9_]+)\?/g

export const fillPath = <Pattern extends string>(
  pattern: Pattern,
  params: PathParams<Pattern>,
): string => {
  const values = params as PathParamTable
  return pattern
    .replace(OPTIONAL_PATH_PARAM, (_, name: string) => {
      const value = values[name]
      return value === undefined || value === '' ? '' : `/${encodeURIComponent(String(value))}`
    })
    .replace(PATH_PARAM, (_, name: string) => encodeURIComponent(String(values[name] ?? '')))
}

export const openApiPath = <Pattern extends string>(pattern: Pattern): OpenApiPath<Pattern> =>
  pattern.replace(PATH_PARAM, '{$1}') as OpenApiPath<Pattern>
