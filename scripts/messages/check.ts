import * as ts from 'typescript'

import {
  MESSAGES_COPY_PROP_SUFFIX,
  MESSAGES_COPY_PROPS,
  MESSAGES_FALLBACK_OPERATORS,
  MESSAGES_FINDING_KINDS,
  MESSAGES_JSX_ENTITY,
  MESSAGES_KEY_GROUP,
  MESSAGES_KEY_LITERAL,
  MESSAGES_KEY_PREFIX,
  MESSAGES_KEY_SEPARATOR,
  MESSAGES_MIME_TYPE,
  MESSAGES_SCHEMA_KEY,
  MESSAGES_WORD,
} from '@/messages/constants'
import type {
  MessagesCatalog,
  MessagesFinding,
  MessagesFindingKind,
  MessagesKeyReads,
  MessagesSource,
} from '@/messages/types'

export const catalogKeys = (catalog: MessagesCatalog, prefix: string = ''): string[] =>
  Object.entries(catalog).flatMap(([name, value]) => {
    if (!prefix && name === MESSAGES_SCHEMA_KEY) return []
    const key = prefix ? `${prefix}${MESSAGES_KEY_SEPARATOR}${name}` : name
    return typeof value === 'string' ? [key] : catalogKeys(value, key)
  })

export const keyReads = (text: string): MessagesKeyReads => ({
  literals: [...text.matchAll(MESSAGES_KEY_LITERAL)].map((match) => match[MESSAGES_KEY_GROUP] ?? ''),
  prefixes: [...text.matchAll(MESSAGES_KEY_PREFIX)].map((match) => match[MESSAGES_KEY_GROUP] ?? ''),
})

export const unusedKeys = (keys: string[], sources: string[]): string[] => {
  const literals = new Set<string>()
  const prefixes = new Set<string>()
  for (const text of sources) {
    const reads = keyReads(text)
    for (const literal of reads.literals) literals.add(literal)
    for (const prefix of reads.prefixes) prefixes.add(prefix)
  }
  const starts = [...prefixes]
  return keys.filter((key) => !literals.has(key) && !starts.some((start) => key.startsWith(start)))
}

export const looksLikeEnglish = (text: string): boolean => {
  const words = text.replace(MESSAGES_JSX_ENTITY, ' ').trim()
  return MESSAGES_WORD.test(words) && !MESSAGES_MIME_TYPE.test(words)
}

export const isCopyProp = (name: string): boolean =>
  MESSAGES_COPY_PROPS.has(name) || MESSAGES_COPY_PROP_SUFFIX.test(name)

const textsIn = (node: ts.Node): ts.Node[] => {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
    return looksLikeEnglish(node.text) ? [node] : []
  }
  if (ts.isTemplateExpression(node)) {
    const fixed = [node.head.text, ...node.templateSpans.map((span) => span.literal.text)]
    return looksLikeEnglish(fixed.join(' ')) ? [node] : []
  }
  if (ts.isParenthesizedExpression(node)) return textsIn(node.expression)
  if (ts.isConditionalExpression(node)) return [...textsIn(node.whenTrue), ...textsIn(node.whenFalse)]
  if (ts.isBinaryExpression(node) && MESSAGES_FALLBACK_OPERATORS.includes(node.operatorToken.kind)) {
    return textsIn(node.right)
  }
  return []
}

const valueTexts = (value: ts.JsxAttributeValue): ts.Node[] => {
  if (ts.isStringLiteral(value)) return looksLikeEnglish(value.text) ? [value] : []
  if (ts.isJsxExpression(value) && value.expression) return textsIn(value.expression)
  return []
}

export const bareEnglish = (source: MessagesSource): MessagesFinding[] => {
  const file = ts.createSourceFile(
    source.path,
    source.text,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  )
  const findings: MessagesFinding[] = []
  const found = (node: ts.Node, kind: MessagesFindingKind, name: string): void => {
    findings.push({
      file: source.path,
      line: file.getLineAndCharacterOfPosition(node.getStart(file)).line + 1,
      kind,
      name,
      text: node.getText(file).trim(),
    })
  }
  const visit = (node: ts.Node): void => {
    if (ts.isJsxText(node) && looksLikeEnglish(node.text)) found(node, MESSAGES_FINDING_KINDS.TEXT, '')
    if (
      ts.isJsxExpression(node) &&
      node.expression &&
      (ts.isJsxElement(node.parent) || ts.isJsxFragment(node.parent))
    ) {
      for (const hit of textsIn(node.expression)) found(hit, MESSAGES_FINDING_KINDS.CHILD, '')
    }
    if (ts.isJsxAttribute(node) && node.initializer) {
      const name = node.name.getText(file)
      if (isCopyProp(name)) {
        for (const hit of valueTexts(node.initializer)) found(hit, MESSAGES_FINDING_KINDS.PROP, name)
      }
    }
    ts.forEachChild(node, visit)
  }
  visit(file)
  return findings
}
