export const DESIGN_SYSTEM_INVENTORY_CHECK_FLAG: string = '--check'

export const DESIGN_SYSTEM_COMPONENT_EXTENSION: string = '.tsx'

export const DESIGN_SYSTEM_USES_PATTERN: RegExp = /uses=\{\[([^\]]*)\]\}/g

export const DESIGN_SYSTEM_QUOTED_PATTERN: RegExp = /'([^']+)'/g

export const DESIGN_SYSTEM_EXPORT_DECLARATION_PATTERN: RegExp =
  /^export (?:async )?(?:function|const|class) ([A-Za-z0-9_]+)/gm

export const DESIGN_SYSTEM_EXPORT_LIST_PATTERN: RegExp = /^export \{([^}]*)\}/gm

export const DESIGN_SYSTEM_COMPONENT_NAME_PATTERN: RegExp = /^[A-Z][A-Za-z0-9]*[a-z][A-Za-z0-9]*$/

export const DESIGN_SYSTEM_TYPE_EXPORT_PREFIX: string = 'type '

export const DESIGN_SYSTEM_EXPORT_ALIAS_SEPARATOR: string = ' as '

export const DESIGN_SYSTEM_INVENTORY_COMMAND: string = 'bun run design-system'
