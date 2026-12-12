import { existsSync, readFileSync } from 'node:fs'
import {
  ALIAS_EXEMPT_DIRS,
  ALIAS_TREES,
  APP_CLASSES,
  APP_CODE_SCOPE,
  APP_CONFIG_DOMAIN_FIELD,
  APP_CONFIG_MAIL_DOMAIN_FIELD,
  APP_CONFIG_SDK_NAME_FIELD,
  APP_CONFIG_FILE,
  APP_CONFIG_NAME_FIELD,
  APP_CONFIG_SOURCE,
  APP_ROOTS,
  APP_TREE_SCOPE,
  BACKSLASH,
  BRAND_SCOPE_ROOTS,
  CONSTANT_CONSTRUCTORS,
  DECLARATION_FILE,
  DOMAIN_END,
  ESCAPES_ALIAS,
  IMPORT_QUERY,
  IMPORT_SUFFIXES,
  PACKAGE_COMPONENTS_DIR,
  SHARED_CODE_DIRS,
  PRODUCT_APP_ROOTS,
  PRODUCT_PACKAGE,
  SHARED_PACKAGES,
  WEB_ALIAS,
  WEB_ROOT,
  WEB_UI_COMPONENTS_DIR,
  EXEMPT_FILES,
  EXEMPT_PREFIXES,
  EXEMPT_SCOPE,
  EXTENSION_SUFFIX,
  FILE_PATH_REGISTRIES,
  OUTSIDE_FILE_SERVICES,
  FRAMEWORK_ROUTE_DIRS,
  FUNCTION_SCOPES,
  GENERATED_MARKER,
  INITIAL_STATE_HOOKS,
  KEBAB_FILE,
  KEY_SELECTORS,
  LIBRARY_CONFIG_FILE,
  LIBRARY_ROOTS,
  LIST_ATTRIBUTE,
  LIST_INPUTS,
  LOADER_FILES,
  LOWER_INITIAL,
  MODULE_SPECIFIER_PARENTS,
  MUTATING_METHODS,
  NAMED_EXPORT_ROOTS,
  NATIVE_DROPDOWNS,
  NODE_MODULES_SEGMENT,
  OBJECT_ITERATORS,
  OUTER_TYPE_CONTAINERS,
  OUTSIDE_SCOPE,
  PASCAL_CASE,
  PATH_JOINER,
  PATH_LITERAL,
  PATH_REGISTRY_FILE,
  PATH_REGISTRY_OBJECT,
  PATH_SCOPE_EXEMPT_FILES,
  PATH_SCOPE_ROOTS,
  PATH_SEGMENT_BREAK,
  PLACEHOLDER_ATTRIBUTE,
  PLACEHOLDER_INPUTS,
  PLACEHOLDERLESS_TYPES,
  PREFIX_SUFFIX,
  READ_ONLY_ATTRIBUTE,
  TYPE_ATTRIBUTE,
  REACT_NAMESPACE,
  REDUCER_HOOKS,
  REGEX_CONSTRUCTOR,
  REGEX_SPECIALS,
  RELATIVE_PREFIXES,
  REQUIRE_CALLEE,
  ROUTE_MODULE_EXPORTS,
  SCOPE_KINDS,
  SLASH,
  SQL_EXTENSION,
  STATEFUL_REGEX_FLAGS,
  TABLE_CONSTRUCTORS,
  TABLE_HOMES,
  TREE_DIRS,
  TRIVIAL_LITERALS,
  TYPE_WRAPPERS,
  FUNCTION_VALUES,
  TYPED_INITIALIZERS,
  TOP_LEVEL_HOLDERS,
  CONST_ASSERTION,
  TYPED_SOURCE,
  UPPER_SNAKE,
  URL_PATTERN_GROUP,
} from './constants.mjs'

const normalize = (filename) => filename.replaceAll(BACKSLASH, SLASH)

const appPathOf = (filename) => {
  const normalized = normalize(filename)
  let best = null
  for (const root of APP_ROOTS) {
    const at = normalized.lastIndexOf(root)
    if (at === -1) continue
    if (best === null || at > best.at) best = { at, length: root.length }
  }
  if (best === null) return null
  return normalized.slice(best.at + best.length)
}

const isExemptAnywhere = (filename) => {
  const normalized = normalize(filename)
  return (
    normalized.includes(NODE_MODULES_SEGMENT) ||
    normalized.includes(GENERATED_MARKER) ||
    normalized.endsWith(DECLARATION_FILE)
  )
}

const classify = (filename) => {
  if (isExemptAnywhere(filename)) return APP_CLASSES.EXEMPT
  const path = appPathOf(filename)
  if (path === null) return APP_CLASSES.OUTSIDE
  if (EXEMPT_PREFIXES.some((prefix) => path.startsWith(prefix))) return APP_CLASSES.EXEMPT
  if (path.endsWith(DECLARATION_FILE) || path.includes(GENERATED_MARKER) || EXEMPT_FILES.has(path))
    return APP_CLASSES.EXEMPT
  if (TREE_DIRS.some((dir) => path.startsWith(dir))) return APP_CLASSES.TREE
  return APP_CLASSES.APP
}

const libraryOf = (normalized) => {
  for (const library of LIBRARY_ROOTS) {
    const at = normalized.lastIndexOf(library.marker)
    if (at !== -1) return { library, rest: normalized.slice(at + library.marker.length) }
  }
  return null
}

const scopeOf = (filename) => {
  const appClass = classify(filename)
  if (appClass === APP_CLASSES.EXEMPT) return EXEMPT_SCOPE
  if (appClass === APP_CLASSES.TREE) return APP_TREE_SCOPE
  if (appClass === APP_CLASSES.APP) return APP_CODE_SCOPE
  const found = libraryOf(normalize(filename))
  if (found === null) return OUTSIDE_SCOPE
  const { library, rest } = found
  if ((library.exempt ?? []).some((prefix) => rest.startsWith(prefix))) return EXEMPT_SCOPE
  if (LIBRARY_CONFIG_FILE.test(rest)) return EXEMPT_SCOPE
  const base = rest.slice(rest.lastIndexOf(SLASH) + 1)
  const inTree =
    (library.treeDirs ?? []).some((dir) => rest.startsWith(dir)) ||
    (library.treeFiles ?? []).includes(base) ||
    PATH_REGISTRY_FILE.test(SLASH + rest)
  return {
    kind: inTree ? SCOPE_KINDS.TREE : SCOPE_KINDS.CODE,
    hint: library,
    pascal: library.pascal === true,
  }
}

const isUpperConstName = (name) => name.length > 1 && UPPER_SNAKE.test(name)

const hasAncestor = (node, types) => {
  for (let parent = node.parent; parent; parent = parent.parent) {
    if (types.has(parent.type)) return true
  }
  return false
}

const isInsideFunction = (node) => hasAncestor(node, FUNCTION_SCOPES)

const findVariable = (context, name, anchor) => {
  for (let scope = context.sourceCode.getScope(anchor); scope; scope = scope.upper) {
    const variable = scope.set.get(name)
    if (variable) return variable
  }
  return null
}

const unwrap = (node) => {
  let current = node
  while (current && TYPE_WRAPPERS.has(current.type)) current = current.expression
  return current
}

const outerOf = (node) => {
  let child = node
  let parent = node.parent
  while (parent && TYPE_WRAPPERS.has(parent.type)) {
    child = parent
    parent = parent.parent
  }
  return { child, parent }
}

const isEmptyAccumulator = (node) => {
  const value = unwrap(node)
  if (!value) return false
  if (value.type === 'ArrayExpression' || value.type === 'ObjectExpression') {
    return (value.elements ?? value.properties).length === 0
  }
  if (value.type === 'NewExpression' && value.callee.type === 'Identifier') {
    return value.arguments.length === 0
  }
  return false
}

const isAlias = (node) => {
  const value = unwrap(node)
  return value?.type === 'Identifier' || value?.type === 'MemberExpression'
}

const holdsEmptyContainer = (node) => {
  const value = unwrap(node)
  if (!value) return false
  if (value.type === 'ArrayExpression') {
    return value.elements.some(
      (element) => element && (isEmptyAccumulator(element) || holdsEmptyContainer(element)),
    )
  }
  if (value.type === 'ObjectExpression') {
    return value.properties.some(
      (property) =>
        property.type === 'Property' &&
        (isEmptyAccumulator(property.value) || holdsEmptyContainer(property.value)),
    )
  }
  return false
}

const isStatefulRegex = (node) => {
  const value = unwrap(node)
  return (
    value?.type === 'Literal' &&
    value.regex !== undefined &&
    STATEFUL_REGEX_FLAGS.test(value.regex.flags)
  )
}

const isRawLiteral = (raw) => {
  const node = unwrap(raw)
  if (!node) return false
  if (node.type === 'Literal') return node.value !== null || node.regex !== undefined
  if (node.type === 'TemplateLiteral') return node.expressions.length === 0
  return (
    node.type === 'UnaryExpression' &&
    node.operator === '-' &&
    node.argument.type === 'Literal' &&
    typeof node.argument.value === 'number'
  )
}

const isTrivialLiteral = (raw) => {
  const node = unwrap(raw)
  if (!node) return false
  if (node.type === 'Literal') return node.regex === undefined && TRIVIAL_LITERALS.has(node.value)
  if (node.type === 'TemplateLiteral') {
    return node.expressions.length === 0 && node.quasis.every((quasi) => quasi.value.cooked === '')
  }
  return (
    node.type === 'UnaryExpression' &&
    node.operator === '-' &&
    node.argument.type === 'Literal' &&
    TRIVIAL_LITERALS.has(-node.argument.value)
  )
}

const containsRawLiteral = (raw) => {
  const node = unwrap(raw)
  if (!node) return false
  if (isRawLiteral(node)) return true
  switch (node.type) {
    case 'ArrayExpression':
      return node.elements.some(
        (element) =>
          element !== null &&
          containsRawLiteral(element.type === 'SpreadElement' ? element.argument : element),
      )
    case 'ObjectExpression':
      return node.properties.some((property) =>
        containsRawLiteral(property.type === 'Property' ? property.value : property.argument),
      )
    case 'NewExpression':
      return node.arguments.some(containsRawLiteral)
    case 'BinaryExpression':
      return containsRawLiteral(node.left) || containsRawLiteral(node.right)
    case 'UnaryExpression':
      return containsRawLiteral(node.argument)
    case 'TemplateLiteral':
      return (
        node.quasis.some((quasi) => quasi.value.cooked !== '') ||
        node.expressions.some(containsRawLiteral)
      )
    default:
      return false
  }
}

const containsDataLiteral = (raw) => {
  const node = unwrap(raw)
  if (!node) return false
  if (isRawLiteral(node)) return !isTrivialLiteral(node)
  switch (node.type) {
    case 'ArrayExpression':
      return node.elements.some(
        (element) =>
          element !== null &&
          containsDataLiteral(element.type === 'SpreadElement' ? element.argument : element),
      )
    case 'ObjectExpression':
      return node.properties.some((property) =>
        containsDataLiteral(property.type === 'Property' ? property.value : property.argument),
      )
    case 'NewExpression':
      return node.arguments.some(containsDataLiteral)
    default:
      return containsRawLiteral(node)
  }
}

const holdsLiteralData = (raw) => {
  const node = unwrap(raw)
  if (!node) return false
  if (isRawLiteral(node)) return !isTrivialLiteral(node)
  return containsRawLiteral(node)
}

const isMutableContainer = (init) => {
  const value = unwrap(init)
  return (
    value?.type === 'NewExpression' &&
    value.callee.type === 'Identifier' &&
    TABLE_CONSTRUCTORS.has(value.callee.name)
  )
}

const isHandedOver = (identifier) => {
  const holder = identifier.parent
  return (
    (holder?.type === 'CallExpression' || holder?.type === 'NewExpression') &&
    holder.arguments.includes(identifier)
  )
}

const isMutated = (variable, container = false) =>
  variable.references.some((reference) => {
    if (reference.isWrite() && reference.init !== true) return true
    const identifier = reference.identifier
    if (container && isHandedOver(identifier)) return true
    const member = identifier.parent
    if (member?.type === 'CallExpression' && member.arguments[0] === identifier) {
      const callee = member.callee
      return (
        callee.type === 'MemberExpression' &&
        callee.object.type === 'Identifier' &&
        callee.object.name === 'Object' &&
        callee.property.name === 'assign'
      )
    }
    if (member?.type !== 'MemberExpression' || member.object !== identifier) return false
    const holder = member.parent
    if (holder?.type === 'AssignmentExpression' && holder.left === member) return true
    if (holder?.type === 'UpdateExpression') return true
    if (holder?.type === 'UnaryExpression' && holder.operator === 'delete') return true
    return (
      holder?.type === 'CallExpression' &&
      holder.callee === member &&
      !member.computed &&
      MUTATING_METHODS.has(member.property.name)
    )
  })

const createConstantJudge = (context, scope) => {
  const memo = new Map()

  const isModuleConstant = (variable) => {
    if (memo.has(variable)) return memo.get(variable)
    memo.set(variable, false)
    const definition = variable.defs[0]
    let verdict = false
    if (definition?.type === 'ImportBinding') {
      verdict = !(scope.pascal && PASCAL_CASE.test(variable.name))
    } else if (
      definition?.type === 'Variable' &&
      definition.parent?.kind === 'const' &&
      definition.node.id.type === 'Identifier' &&
      definition.node.init &&
      !isInsideFunction(definition.node)
    ) {
      verdict = isConstant(definition.node.init, true)
    }
    memo.set(variable, verdict)
    return verdict
  }

  const isConstantName = (name, anchor) => {
    if (name === 'undefined') return false
    const variable = findVariable(context, name, anchor)
    if (!variable) return false
    return isModuleConstant(variable)
  }

  const isConstantJsx = (node) => {
    if (node.type === 'JSXText') return true
    if (node.type === 'JSXExpressionContainer') {
      return node.expression.type === 'JSXEmptyExpression' || isConstant(node.expression, true)
    }
    if (node.type === 'JSXFragment') return node.children.every(isConstantJsx)
    if (node.type !== 'JSXElement') return false
    const name = node.openingElement.name
    const nameIsConstant =
      name.type === 'JSXIdentifier'
        ? LOWER_INITIAL.test(name.name) || isConstantName(name.name, node)
        : false
    if (!nameIsConstant) return false
    const attributesAreConstant = node.openingElement.attributes.every((attribute) => {
      if (attribute.type !== 'JSXAttribute') return false
      if (!attribute.value) return true
      if (attribute.value.type === 'Literal') return true
      return isConstantJsx(attribute.value)
    })
    return attributesAreConstant && node.children.every(isConstantJsx)
  }

  const isConstant = (raw, allowJsx) => {
    const node = unwrap(raw)
    if (!node) return false
    switch (node.type) {
      case 'Literal':
        return node.value !== null || node.regex !== undefined
      case 'TemplateLiteral':
        return node.expressions.every((expression) => isConstant(expression, false))
      case 'ArrayExpression':
        return node.elements.every(
          (element) =>
            element !== null &&
            (element.type === 'SpreadElement'
              ? isConstant(element.argument, allowJsx)
              : isConstant(element, allowJsx)),
        )
      case 'ObjectExpression':
        return node.properties.every((property) => {
          if (property.type === 'SpreadElement') return isConstant(property.argument, allowJsx)
          if (property.method || property.kind !== 'init') return false
          if (property.computed && !isConstant(property.key, false)) return false
          return isConstant(property.value, allowJsx)
        })
      case 'UnaryExpression':
        return (
          node.operator !== 'delete' &&
          node.operator !== 'void' &&
          node.operator !== 'typeof' &&
          isConstant(node.argument, false)
        )
      case 'BinaryExpression':
        return isConstant(node.left, false) && isConstant(node.right, false)
      case 'Identifier':
        return isConstantName(node.name, node)
      case 'MemberExpression':
        return (
          isConstant(node.object, false) && (!node.computed || isConstant(node.property, false))
        )
      case 'NewExpression':
        return (
          node.callee.type === 'Identifier' &&
          CONSTANT_CONSTRUCTORS.has(node.callee.name) &&
          node.arguments.length > 0 &&
          node.arguments.every((argument) => isConstant(argument, allowJsx))
        )
      case 'CallExpression':
        return (
          node.callee.type === 'MemberExpression' &&
          node.callee.object.type === 'Identifier' &&
          node.callee.object.name === 'Object' &&
          node.callee.property.name === 'freeze' &&
          node.arguments.length === 1 &&
          isConstant(node.arguments[0], allowJsx)
        )
      case 'JSXElement':
      case 'JSXFragment':
        return allowJsx && isConstantJsx(node)
      default:
        return false
    }
  }

  return isConstant
}

const isRouteModuleExport = (declarator) => {
  const declaration = declarator.parent
  return (
    declaration?.parent?.type === 'ExportNamedDeclaration' &&
    declarator.id.type === 'Identifier' &&
    ROUTE_MODULE_EXPORTS.has(declarator.id.name)
  )
}

const isStringLiteralType = (node) =>
  node.type === 'TSLiteralType' &&
  node.literal.type === 'Literal' &&
  typeof node.literal.value === 'string'

const isKeySelection = (union) => {
  const instantiation = union.parent
  if (instantiation?.type !== 'TSTypeParameterInstantiation') return false
  const reference = instantiation.parent
  const selector =
    reference?.type === 'TSTypeReference'
      ? reference.typeName
      : reference?.type === 'TSInterfaceHeritage' || reference?.type === 'TSClassImplements'
        ? reference.expression
        : null
  return (
    selector?.type === 'Identifier' &&
    KEY_SELECTORS.has(selector.name) &&
    instantiation.params[1] === union
  )
}

const typesHint = (scope) => scope.hint.types
const constantsHint = (scope) => scope.hint.constants

const typesLiveInTypes = {
  meta: {
    type: 'problem',
    docs: {
      description: 'types, interfaces and enums live in the types tree of their app or package, never inline',
    },
  },
  create(context) {
    const scope = scopeOf(context.filename)
    if (scope.kind !== SCOPE_KINDS.CODE) return {}
    const report = (node, what) =>
      context.report({
        node,
        message: `${what} declared outside the types tree. Move it to ${typesHint(scope)} and import it.`,
      })
    const reportLiteral = (node) => {
      if (hasAncestor(node, OUTER_TYPE_CONTAINERS)) return
      report(node, 'Inline object type')
    }
    return {
      TSTypeAliasDeclaration: (node) => report(node.id, `Type "${node.id.name}"`),
      TSInterfaceDeclaration: (node) => report(node.id, `Interface "${node.id.name}"`),
      TSEnumDeclaration: (node) => report(node.id, `Enum "${node.id.name}"`),
      TSModuleDeclaration: (node) => report(node, 'Module or global declaration'),
      TSTypeLiteral: reportLiteral,
      TSMappedType: reportLiteral,
    }
  },
}

const constantsLiveInConstants = {
  meta: {
    type: 'problem',
    docs: {
      description:
        'constant values live in the constants tree of their app or package, never inline, whether declared with const, let or var, or destructured',
    },
  },
  create(context) {
    const scope = scopeOf(context.filename)
    if (scope.kind !== SCOPE_KINDS.CODE) return {}
    const isConstant = createConstantJudge(context, scope)
    const where = constantsHint(scope)
    const variableOf = (node, name) =>
      context.sourceCode.getDeclaredVariables(node).find((candidate) => candidate.name === name)
    const reportDestructured = (node) => {
      if (!isConstant(node.init, false) || !containsRawLiteral(node.init)) return
      context.report({
        node: node.id,
        message: `Destructured constant data. Name each value in ${where} and import it.`,
      })
    }
    const reportUnchanging = (node) => {
      const name = node.id.name
      if (isEmptyAccumulator(node.init) || !containsRawLiteral(node.init)) return
      if (!isConstant(node.init, !isInsideFunction(node))) return
      const variable = variableOf(node, name)
      if (!variable || isMutated(variable, isMutableContainer(node.init))) return
      context.report({
        node: node.id,
        message: `"${name}" is declared with ${node.parent.kind} but never changes, so it is a constant value. Move it to ${where} as UPPER_SNAKE and import it.`,
      })
    }
    return {
      VariableDeclarator(node) {
        if (!node.init) return
        if (node.id.type !== 'Identifier') {
          reportDestructured(node)
          return
        }
        if (node.parent?.kind !== 'const') {
          reportUnchanging(node)
          return
        }
        const name = node.id.name
        if (isRouteModuleExport(node)) return
        if (isUpperConstName(name)) {
          context.report({
            node: node.id,
            message: `Constant "${name}" declared outside the constants tree. Move it to ${where} and import it.`,
          })
          return
        }
        if (isEmptyAccumulator(node.init) || isAlias(node.init)) return
        const nested = isInsideFunction(node)
        if (nested && (holdsEmptyContainer(node.init) || isStatefulRegex(node.init))) return
        if (!isConstant(node.init, !nested)) return
        const variable = variableOf(node, name)
        if (variable && isMutated(variable, isMutableContainer(node.init))) return
        context.report({
          node: node.id,
          message: `"${name}" is a constant value. Move it to ${where} as UPPER_SNAKE and import it.`,
        })
      },
    }
  },
}

const hookNameOf = (callee) => {
  if (callee.type === 'Identifier') return callee.name
  if (
    callee.type === 'MemberExpression' &&
    !callee.computed &&
    callee.object.type === 'Identifier' &&
    callee.object.name === REACT_NAMESPACE
  ) {
    return callee.property.name
  }
  return null
}

const defaultsAreConstants = {
  meta: {
    type: 'problem',
    docs: {
      description:
        'a default or initial value (a parameter or destructuring default, or the initial state of useState, useRef or useReducer) is a named constant or a set member, never a literal written inline',
    },
  },
  create(context) {
    const scope = scopeOf(context.filename)
    if (scope.kind !== SCOPE_KINDS.CODE) return {}
    const isConstant = createConstantJudge(context, scope)
    const where = constantsHint(scope)
    const inline = (node) => isConstant(node, false) && holdsLiteralData(node)
    return {
      AssignmentPattern(node) {
        if (!inline(node.right)) return
        context.report({
          node: node.right,
          message: `Default value written inline. Name it in ${where} (or use the member of the set it belongs to) and default to the constant.`,
        })
      },
      CallExpression(node) {
        const hook = hookNameOf(node.callee)
        if (hook === null) return
        const initial = REDUCER_HOOKS.has(hook)
          ? node.arguments[1]
          : INITIAL_STATE_HOOKS.has(hook)
            ? node.arguments[0]
            : undefined
        if (!initial || initial.type === 'SpreadElement' || !inline(initial)) return
        context.report({
          node: initial,
          message: `Initial ${hook} value written inline. Name it in ${where} (or use the member of the set it belongs to) and pass the constant.`,
        })
      },
    }
  },
}

const isTableConstructor = (node) =>
  node.type === 'NewExpression' &&
  node.callee.type === 'Identifier' &&
  TABLE_CONSTRUCTORS.has(node.callee.name)

const isTableShape = (node) => {
  if (node.type === 'ArrayExpression') return node.elements.length > 0
  if (node.type === 'ObjectExpression') return node.properties.length > 0
  return isTableConstructor(node) && node.arguments.length > 0
}

const isLookupUse = (child, parent) =>
  (parent.type === 'MemberExpression' && parent.object === child && parent.computed) ||
  parent.type === 'ForInStatement' ||
  (parent.type === 'CallExpression' &&
    parent.callee.type === 'MemberExpression' &&
    parent.callee.object.type === 'Identifier' &&
    parent.callee.object.name === 'Object' &&
    !parent.callee.computed &&
    OBJECT_ITERATORS.has(parent.callee.property.name))

const createLiteralData = (isConstant) => {
  const isLiteralTable = (node) => isConstant(node, false) && containsDataLiteral(node)
  const collectionAround = (child, parent) => {
    if (parent.type === 'ArrayExpression' || isTableConstructor(parent)) return parent
    if (parent.type === 'SpreadElement' && parent.parent?.type === 'ArrayExpression') {
      return parent.parent
    }
    if (
      parent.type === 'Property' &&
      parent.value === child &&
      parent.parent?.type === 'ObjectExpression'
    ) {
      return parent.parent
    }
    return null
  }
  const literalContainerOf = (child, parent) => {
    const collection = collectionAround(child, parent)
    return collection !== null && isLiteralTable(collection) ? collection : null
  }
  const topOf = (node) => {
    let current = node
    for (;;) {
      const { child, parent } = outerOf(current)
      if (!parent) return { top: child, parent: null }
      const container = literalContainerOf(child, parent)
      if (container === null) return { top: child, parent }
      current = container
    }
  }
  const reportsInPlace = (node, child, parent) => {
    if (TABLE_HOMES.has(parent.type)) return false
    if (parent.type === 'Property') return isTableConstructor(node)
    if (node.type === 'ObjectExpression') return isLookupUse(child, parent)
    return true
  }
  const handledAbove = (node) => {
    const { top, parent } = topOf(node)
    if (parent === null) return true
    if (top === node || unwrap(top) === node) return false
    if (TABLE_HOMES.has(parent.type)) return true
    return reportsInPlace(unwrap(top), top, parent)
  }
  return { isLiteralTable, literalContainerOf, reportsInPlace, handledAbove }
}

const tablesAreConstants = {
  meta: {
    type: 'problem',
    docs: {
      description:
        'a table of literal values (an array, Set or Map, or an object looked up or iterated in place) is a named constant, never written inline in an expression',
    },
  },
  create(context) {
    const scope = scopeOf(context.filename)
    if (scope.kind !== SCOPE_KINDS.CODE) return {}
    const isConstant = createConstantJudge(context, scope)
    const where = constantsHint(scope)
    const { isLiteralTable, literalContainerOf, reportsInPlace, handledAbove } =
      createLiteralData(isConstant)
    const visit = (node) => {
      if (!isTableShape(node) || !isLiteralTable(node)) return
      const { child, parent } = outerOf(node)
      if (!parent) return
      if (literalContainerOf(child, parent) !== null) {
        if (!isTableConstructor(node) || handledAbove(node)) return
      } else if (!reportsInPlace(node, child, parent)) {
        return
      }
      context.report({
        node,
        message: `Table of literal values written inline. Name it in ${where} and use the constant (spread a copy where the receiver changes it).`,
      })
    }
    return { ArrayExpression: visit, ObjectExpression: visit, NewExpression: visit }
  },
}

const regexesAreConstants = {
  meta: {
    type: 'problem',
    docs: {
      description:
        'a regular expression without the g or y flag is a named constant, never written inline',
    },
  },
  create(context) {
    const scope = scopeOf(context.filename)
    if (scope.kind !== SCOPE_KINDS.CODE) return {}
    const isConstant = createConstantJudge(context, scope)
    const where = constantsHint(scope)
    const { handledAbove } = createLiteralData(isConstant)
    const report = (node) =>
      context.report({
        node,
        message: `Regular expression written inline. Name it in ${where} and use the constant. Only a g or y regex inside a function stays inline, because it carries lastIndex.`,
      })
    const stays = (node, flags) => STATEFUL_REGEX_FLAGS.test(flags) && isInsideFunction(node)
    const declared = (node) => {
      const { child, parent } = outerOf(node)
      return parent?.type === 'VariableDeclarator' && parent.init === child
    }
    return {
      Literal(node) {
        if (node.regex === undefined || stays(node, node.regex.flags)) return
        if (declared(node) || handledAbove(node)) return
        report(node)
      },
      NewExpression(node) {
        if (node.callee.type !== 'Identifier' || node.callee.name !== REGEX_CONSTRUCTOR) return
        if (node.arguments.length === 0 || !isConstant(node, false)) return
        const flags = unwrap(node.arguments[1])
        if (flags?.type === 'Literal' && stays(node, String(flags.value))) return
        if (declared(node) || handledAbove(node)) return
        report(node)
      },
    }
  },
}

const stringSetsAreNamed = {
  meta: {
    type: 'problem',
    docs: {
      description:
        'a set of string members is an interface X of its members in types/interfaces/<domain>.ts, a constant typed with X in constants/<domain>.ts and the union X[keyof X] in types/types/<domain>.ts (outside the apps, all three in the owning module), never a hand-written union or z.enum([...])',
    },
  },
  create(context) {
    const scope = classify(context.filename)
    if (scope === APP_CLASSES.EXEMPT) return {}
    const shape =
      scope === APP_CLASSES.OUTSIDE
        ? 'Declare the members once in the owning module: an interface X, then the union X[keyof X], then a constant typed with X.'
        : 'Declare the members once as an interface X in types/interfaces/<domain>.ts, type a constant with it in constants/<domain>.ts, and derive the union X[keyof X] in types/types/<domain>.ts.'
    return {
      TSUnionType(node) {
        if (node.parent?.type === 'TSUnionType') return
        if (!node.types.some(isStringLiteralType)) return
        if (isKeySelection(node)) return
        context.report({
          node,
          message: `Hand-written string union. ${shape}`,
        })
      },
      CallExpression(node) {
        if (
          node.callee.type === 'MemberExpression' &&
          !node.callee.computed &&
          node.callee.property.name === 'enum' &&
          node.arguments[0]?.type === 'ArrayExpression'
        ) {
          context.report({
            node,
            message: 'Inline z.enum([...]). Use a named keyed set with z.nativeEnum(SET).',
          })
        }
      },
    }
  },
}

const treeOf = (filename) => {
  const normalized = normalize(filename)
  if (ALIAS_EXEMPT_DIRS.some((dir) => normalized.includes(dir))) return null
  if (normalized.includes(GENERATED_MARKER) || normalized.endsWith(DECLARATION_FILE)) return null
  for (const tree of ALIAS_TREES) {
    const at = normalized.lastIndexOf(tree.marker)
    if (at === -1) continue
    return {
      ...tree,
      root: normalized.slice(0, at + tree.marker.length),
      inside: normalized.slice(at + tree.marker.length),
    }
  }
  return null
}

const joinSegments = (fromDirectory, source) => {
  const segments = fromDirectory.split(SLASH).filter(Boolean)
  for (const part of source.split(SLASH)) {
    if (part === '.' || part === '') continue
    if (part === '..') segments.pop()
    else segments.push(part)
  }
  return (fromDirectory.startsWith(SLASH) ? SLASH : '') + segments.join(SLASH)
}

const aliasSuggestion = (tree, filename, source) => {
  const normalized = normalize(filename)
  const directory = normalized.slice(0, normalized.lastIndexOf(SLASH))
  const resolved = joinSegments(directory, source)
  if (!resolved.startsWith(tree.root + tree.from)) return null
  const rest = resolved.slice((tree.root + tree.from).length).replace(EXTENSION_SUFFIX, '')
  return tree.prefix + rest
}

const packageImportOf = (tree, source) => {
  const webRoot = tree.root
  const path = source.slice(WEB_ALIAS.length).split(IMPORT_QUERY)[0]
  const found = (base) => IMPORT_SUFFIXES.some((suffix) => existsSync(base + suffix))
  if (found(webRoot + path)) return null
  const repo = webRoot.slice(0, webRoot.length - tree.marker.length + 1)
  if (PRODUCT_APP_ROOTS.includes(tree.marker) && found(repo + PRODUCT_PACKAGE + path))
    return `@repo/${PRODUCT_PACKAGE.split(SLASH)[1]}/${path}`
  const relative = path.startsWith(WEB_UI_COMPONENTS_DIR)
    ? PACKAGE_COMPONENTS_DIR + path.slice(WEB_UI_COMPONENTS_DIR.length)
    : path
  const owner = SHARED_PACKAGES.find((root) => found(repo + root + relative))
  return owner ? `@repo/${owner.split(SLASH)[1]}/${relative}` : null
}

const importsUseAlias = {
  meta: {
    type: 'problem',
    docs: {
      description: 'every import goes through the tree alias, never a relative path',
    },
  },
  create(context) {
    const normalized = normalize(context.filename)
    const loaderFile = [...LOADER_FILES].find((file) => normalized.endsWith(SLASH + file))
    const tree = treeOf(context.filename)
    if (!loaderFile && !tree) return {}
    const inspect = (node, source) => {
      if (typeof source !== 'string') return
      if (loaderFile) {
        if (source.startsWith('@/'))
          context.report({
            node,
            message: `${loaderFile} is loaded without path aliases. Import this relatively.`,
          })
        return
      }
      if (tree.strict && source.startsWith(WEB_ALIAS)) {
        context.report({
          node,
          message: `"${source}" reaches into an app, and a package never does. Use "${tree.prefix}" for this package, or the package name of another one.`,
        })
        return
      }
      if (
        (tree.marker === WEB_ROOT || PRODUCT_APP_ROOTS.includes(tree.marker)) &&
        source.startsWith(WEB_ALIAS)
      ) {
        const moved = packageImportOf(tree, source)
        if (moved) {
          context.report({
            node,
            message: `"${source}" moved into a shared package. Import "${moved}".`,
          })
          return
        }
      }
      if (ESCAPES_ALIAS.test(source)) {
        context.report({
          node,
          message: `"${source}" is a relative path wearing an alias. Reach another tree through its package name.`,
        })
        return
      }
      if (!RELATIVE_PREFIXES.some((prefix) => source.startsWith(prefix))) return
      if (source.endsWith(SQL_EXTENSION)) return
      const suggestion = aliasSuggestion(tree, context.filename, source)
      context.report({
        node,
        message: suggestion
          ? `Relative import "${source}". Use "${suggestion}".`
          : `Relative import "${source}". Reach another tree through its package name, not a relative path.`,
      })
    }
    const fromSource = (node) => inspect(node.source, node.source?.value)
    const fromLiteral = (node, literal) => {
      const value = literal?.type === 'TSLiteralType' ? literal.literal : literal
      if (value?.type === 'Literal') inspect(value, value.value)
    }
    return {
      ImportDeclaration: fromSource,
      ExportNamedDeclaration: fromSource,
      ExportAllDeclaration: fromSource,
      ImportExpression: fromSource,
      TSImportType: (node) => fromLiteral(node, node.argument ?? node.parameter ?? node.source),
      TSExternalModuleReference: (node) => fromLiteral(node, node.expression),
      CallExpression: (node) => {
        if (node.callee?.type === 'Identifier' && node.callee.name === REQUIRE_CALLEE)
          fromLiteral(node, node.arguments[0])
      },
    }
  },
}

const isFrameworkRoute = (filename) => {
  const normalized = normalize(filename)
  return FRAMEWORK_ROUTE_DIRS.some((dir) => normalized.includes(dir))
}

const sharedFilesLiveOnce = {
  meta: {
    type: 'problem',
    docs: { description: 'a file that lives in a shared package is never written again in the product code' },
  },
  create(context) {
    const normalized = normalize(context.filename)
    const at = normalized.lastIndexOf(WEB_ROOT)
    if (at === -1) return {}
    const inside = normalized.slice(at + WEB_ROOT.length)
    if (!SHARED_CODE_DIRS.some((dir) => inside.startsWith(dir))) return {}
    const repo = normalized.slice(0, at + 1)
    const relative = inside.startsWith(WEB_UI_COMPONENTS_DIR)
      ? PACKAGE_COMPONENTS_DIR + inside.slice(WEB_UI_COMPONENTS_DIR.length)
      : inside
    const twin = SHARED_PACKAGES.map((root) => root + relative).find((file) => existsSync(repo + file))
    if (!twin) return {}
    return {
      Program(node) {
        context.report({
          node,
          message: `This file already lives at ${twin}. Edit that one, import it by its package name, and delete this one.`,
        })
      },
    }
  },
}

const fileNamesAreKebabCase = {
  meta: {
    type: 'problem',
    docs: { description: 'source file names are kebab-case' },
  },
  create(context) {
    const scope = classify(context.filename)
    if (scope !== APP_CLASSES.APP && scope !== APP_CLASSES.TREE) return {}
    const normalized = normalize(context.filename)
    const base = normalized.slice(normalized.lastIndexOf(SLASH) + 1)
    if (KEBAB_FILE.test(base)) return {}
    return {
      Program(node) {
        context.report({
          node,
          message: `File name "${base}" is not kebab-case. Rename it (and its imports) to kebab-case.`,
        })
      },
    }
  },
}

const exportsAreNamed = {
  meta: {
    type: 'problem',
    docs: {
      description: 'modules export named bindings; default exports only where a framework requires one',
    },
  },
  create(context) {
    const scope = classify(context.filename)
    if (scope !== APP_CLASSES.APP && scope !== APP_CLASSES.TREE) return {}
    const normalized = normalize(context.filename)
    if (!NAMED_EXPORT_ROOTS.some((root) => normalized.includes(root))) return {}
    if (isFrameworkRoute(context.filename)) return {}
    return {
      ExportDefaultDeclaration(node) {
        context.report({
          node,
          message: 'Default export. Export the binding by name and import it by name.',
        })
      },
    }
  },
}

const inPathScope = (filename) => {
  const normalized = normalize(filename)
  if (isExemptAnywhere(normalized) || PATH_REGISTRY_FILE.test(normalized)) return false
  if (!PATH_SCOPE_ROOTS.some((root) => normalized.includes(root))) return false
  if (PATH_SCOPE_EXEMPT_FILES.has(normalized.slice(normalized.lastIndexOf(SLASH) + 1))) return false
  const app = appPathOf(normalized)
  if (app !== null && EXEMPT_PREFIXES.some((prefix) => app.startsWith(prefix))) return false
  return true
}

const isModuleSpecifier = (node) => {
  const parent = node.parent
  if (!parent) return false
  if (MODULE_SPECIFIER_PARENTS.has(parent.type)) return true
  if (parent.type === 'TSLiteralType' && parent.parent?.type === 'TSImportType') return true
  return (
    parent.type === 'CallExpression' &&
    parent.callee?.type === 'Identifier' &&
    parent.callee.name === REQUIRE_CALLEE
  )
}

const isPathLiteral = (value) => PATH_LITERAL.test(value) && !URL_PATTERN_GROUP.test(value)

const isRegexSource = (node) =>
  (node.parent?.type === 'NewExpression' || node.parent?.type === 'CallExpression') &&
  node.parent.callee?.type === 'Identifier' &&
  node.parent.callee.name === REGEX_CONSTRUCTOR

const isUrlRegistryMember = (node) =>
  node?.type === 'MemberExpression' &&
  node.object?.type === 'Identifier' &&
  PATH_REGISTRY_OBJECT.test(node.object.name) &&
  !FILE_PATH_REGISTRIES.has(node.object.name)

const pathsAreConstants = {
  meta: {
    type: 'problem',
    docs: {
      description:
        'every path is a constant in a *-paths.ts registry (APP_PATHS, API_PATHS, DOCS_PATHS, ...), built with fillPath when it has params',
    },
  },
  create(context) {
    if (!inPathScope(context.filename)) return {}
    const report = (node, value) =>
      context.report({
        node,
        message: `Path "${value}" written inline. Use the registry key (APP_PATHS, API_PATHS, DOCS_PATHS, fillPath for params), or add a role-named key to the right *-paths.ts registry.`,
      })
    return {
      Literal(node) {
        if (typeof node.value !== 'string' || !isPathLiteral(node.value)) return
        if (isModuleSpecifier(node)) return
        report(node, node.value)
      },
      TemplateLiteral(node) {
        const head = node.quasis[0]?.value?.cooked ?? ''
        if (isPathLiteral(head)) {
          report(node, head)
          return
        }
        const index = node.expressions.findIndex(isUrlRegistryMember)
        if (index === -1 || isRegexSource(node)) return
        const rest = node.quasis
          .slice(index + 1)
          .map((quasi) => quasi.value?.cooked ?? '')
          .join(PATH_JOINER)
        const appended = rest.split(PATH_SEGMENT_BREAK)[0] ?? ''
        if (PREFIX_SUFFIX.test(appended) || !appended.includes(SLASH)) return
        context.report({
          node,
          message: `Path segments "${appended}" appended to a registry path. Add a pattern key for the full path to its *-paths.ts registry and build it with fillPath.`,
        })
      },
    }
  },
}

const readAppConfig = () => {
  try {
    const source = readFileSync(APP_CONFIG_SOURCE, 'utf8')
    const domains = [
      APP_CONFIG_DOMAIN_FIELD.exec(source)?.[1],
      APP_CONFIG_MAIL_DOMAIN_FIELD.exec(source)?.[1],
    ].filter(Boolean)
    return {
      name: APP_CONFIG_NAME_FIELD.exec(source)?.[1] ?? null,
      sdkName: APP_CONFIG_SDK_NAME_FIELD.exec(source)?.[1] ?? null,
      domains: [...new Set(domains)],
    }
  } catch {
    return { name: null, sdkName: null, domains: [] }
  }
}

const appConfig = readAppConfig()

const escapeForRegex = (text) => text.replace(REGEX_SPECIALS, '\\$&')

const appNamePattern = appConfig.name ? new RegExp(`\\b${escapeForRegex(appConfig.name)}\\b`) : null

const appSdkNamePattern =
  appConfig.sdkName && appConfig.sdkName !== appConfig.name
    ? new RegExp(`\\b${escapeForRegex(appConfig.sdkName)}\\b`)
    : null

const appDomainPattern = appConfig.domains.length
  ? new RegExp(`(?:${appConfig.domains.map(escapeForRegex).join('|')})${DOMAIN_END}`, 'i')
  : null

const inBrandScope = (filename) => {
  const normalized = normalize(filename)
  if (isExemptAnywhere(normalized) || normalized.endsWith(APP_CONFIG_FILE)) return false
  if (!BRAND_SCOPE_ROOTS.some((root) => normalized.includes(root))) return false
  const app = appPathOf(normalized)
  return !(app !== null && EXEMPT_PREFIXES.some((prefix) => app.startsWith(prefix)))
}

const namesComeFromConfig = {
  meta: {
    type: 'problem',
    docs: {
      description:
        'the product name and the domain are read from apps/api/src/constants/app-config.ts, never written inline, so a rename is one change',
    },
  },
  create(context) {
    if (!inBrandScope(context.filename) || (!appNamePattern && !appDomainPattern)) return {}
    const check = (node, text) => {
      if (typeof text !== 'string' || text === '') return
      if (appNamePattern?.test(text) || appSdkNamePattern?.test(text)) {
        const written = appNamePattern?.test(text) ? appConfig.name : appConfig.sdkName
        context.report({
          node,
          message: `The product name "${written}" is written inline. Read it from app-config: APP_NAME for the product, APP_CONFIG.SDK_NAME for the name the published SDKs carry (a class, namespace or module in a code sample), or write {product} in copy and pass { product: APP_NAME }, so a rename stays one change in apps/api/src/constants/app-config.ts.`,
        })
        return
      }
      const domain = appDomainPattern?.exec(text)?.[0]
      if (domain) {
        context.report({
          node,
          message: `The domain "${domain}" is written inline. Use a value from app-config: APP_DOMAIN or a host built from it (APP_ORIGIN, APP_API_ORIGIN, ...) for the web app, APP_MAIL_DOMAIN for mail, or write {appDomain} or {mailDomain} in copy.`,
        })
      }
    }
    return {
      Literal(node) {
        if (typeof node.value === 'string') check(node, node.value)
      },
      TemplateLiteral(node) {
        for (const quasi of node.quasis) check(quasi, quasi.value?.cooked ?? quasi.value?.raw)
      },
      JSXText(node) {
        check(node, node.value)
      },
    }
  },
}

const filesAreOurOwn = {
  meta: {
    type: 'problem',
    docs: {
      description:
        'every font, picture and file the product shows is ours, served from our own address, never loaded from another company',
    },
  },
  create(context) {
    if (isExemptAnywhere(context.filename)) return {}
    const check = (node, text) => {
      if (typeof text !== 'string' || text === '') return
      const service = OUTSIDE_FILE_SERVICES.exec(text)?.[0]
      if (!service) return
      context.report({
        node,
        message: `A file is loaded from ${service.split(SLASH)[0]}, another company's server, which then learns the network address of everyone who opens the page or the mail. Every font, picture and file the product shows is ours: a font is its npm package (@fontsource) imported in a style sheet, or a copy under /brand for mail; a picture of a person or a workspace is copied into our storage and served from /v1/files (copiedPicture in lib/dashboard/pictures.ts); a picture of our own is a file under apps/web/public (the owner's rule of 2026-12-12, AGENTS.md).`,
      })
    }
    return {
      Literal(node) {
        if (typeof node.value === 'string') check(node, node.value)
      },
      TemplateLiteral(node) {
        for (const quasi of node.quasis) check(quasi, quasi.value?.cooked ?? quasi.value?.raw)
      },
      JSXText(node) {
        check(node, node.value)
      },
    }
  },
}

const isConstAssertion = (node) =>
  node.type === 'TSAsExpression' && node.typeAnnotation?.typeName?.name === CONST_ASSERTION

const constantsHaveTypes = {
  meta: {
    type: 'problem',
    docs: {
      description: 'every constant in a constants tree carries an explicit type',
    },
  },
  create(context) {
    const scope = scopeOf(context.filename)
    if (scope.kind !== SCOPE_KINDS.TREE || !TYPED_SOURCE.test(context.filename)) return {}
    return {
      VariableDeclarator(node) {
        const declaration = node.parent
        if (declaration?.kind !== 'const' || !TOP_LEVEL_HOLDERS.has(declaration.parent?.type)) return
        if (node.id.type !== 'Identifier' || node.id.typeAnnotation || !node.init) return
        let init = node.init
        while (init.type === 'ParenthesizedExpression') init = init.expression
        if (FUNCTION_VALUES.has(init.type)) return
        if (TYPED_INITIALIZERS.has(init.type) && !isConstAssertion(init)) return
        context.report({
          node: node.id,
          message: `Constant "${node.id.name}" has no explicit type. Write one after its name: a named interface or alias from the types trees, a library type, or a plain annotation such as : number or : string[] (rule 5).`,
        })
      },
    }
  },
}

const dropdownsAreShared = {
  meta: {
    type: 'problem',
    docs: {
      description: 'a dropdown is the shared Select, never the browser\'s own select or datalist',
    },
  },
  create(context) {
    return {
      JSXOpeningElement(node) {
        if (node.name.type !== 'JSXIdentifier') return
        const { name } = node.name
        if (NATIVE_DROPDOWNS.has(name)) {
          context.report({
            node,
            message: `<${name}> opens the browser's own dropdown. Use Select from the shared components, or SearchSelect for a list of options: it adds a search field by itself from eight options, and takes custom when a person may also type a value of their own (rule 1).`,
          })
          return
        }
        if (!LIST_INPUTS.has(name)) return
        const listed = node.attributes.some(
          (attribute) =>
            attribute.type === 'JSXAttribute' && attribute.name.name === LIST_ATTRIBUTE,
        )
        if (!listed) return
        context.report({
          node,
          message:
            'An input with list= opens the browser\'s own dropdown of suggestions. Use SearchSelect with custom, which lists the suggestions and still takes a typed value (rule 1).',
        })
      },
    }
  },
}

const attributeOf = (node, name) =>
  node.attributes.find(
    (attribute) => attribute.type === 'JSXAttribute' && attribute.name.name === name,
  )

const literalOf = (attribute) =>
  attribute?.value?.type === 'Literal' && typeof attribute.value.value === 'string'
    ? attribute.value.value
    : null

const inputsHavePlaceholders = {
  meta: {
    type: 'problem',
    docs: {
      description:
        'every text input shows a placeholder: an example of what goes in it, and for a secret its masked or prefixed shape',
    },
  },
  create(context) {
    return {
      JSXOpeningElement(node) {
        if (node.name.type !== 'JSXIdentifier' || !PLACEHOLDER_INPUTS.has(node.name.name)) return
        if (node.attributes.some((attribute) => attribute.type === 'JSXSpreadAttribute')) return
        if (attributeOf(node, READ_ONLY_ATTRIBUTE)) return
        if (PLACEHOLDERLESS_TYPES.has(literalOf(attributeOf(node, TYPE_ATTRIBUTE)) ?? '')) return
        const placeholder = attributeOf(node, PLACEHOLDER_ATTRIBUTE)
        if (placeholder && literalOf(placeholder) !== '') return
        context.report({
          node,
          message: `<${node.name.name}> has no placeholder. Every input shows one: an example of what goes in it, as a message key, and for a password or a key its masked shape or its prefix (the owner's rule of 2026-12-12).`,
        })
      },
    }
  },
}

export default {
  meta: { name: 'house' },
  rules: {
    'types-live-in-types': typesLiveInTypes,
    'constants-live-in-constants': constantsLiveInConstants,
    'defaults-are-constants': defaultsAreConstants,
    'tables-are-constants': tablesAreConstants,
    'regexes-are-constants': regexesAreConstants,
    'string-sets-are-named': stringSetsAreNamed,
    'imports-use-alias': importsUseAlias,
    'shared-files-live-once': sharedFilesLiveOnce,
    'file-names-are-kebab-case': fileNamesAreKebabCase,
    'exports-are-named': exportsAreNamed,
    'paths-are-constants': pathsAreConstants,
    'names-come-from-config': namesComeFromConfig,
    'files-are-our-own': filesAreOurOwn,
    'constants-have-types': constantsHaveTypes,
    'dropdowns-are-shared': dropdownsAreShared,
    'inputs-have-placeholders': inputsHavePlaceholders,
  },
}
