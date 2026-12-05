import * as ts from 'typescript'

import { editForComment } from '@/comments/directives'
import type { CommentEdit, ParsedSourceFile } from '@/comments/types'


import { JAVASCRIPT_EXTENSION, TYPESCRIPT_EXTENSION } from '@/comments/constants'
export const hasTypeScriptApi = typeof ts.createSourceFile === 'function'

function scriptKindOf(path: string) {
  if (path.endsWith('.tsx')) return ts.ScriptKind.TSX
  if (TYPESCRIPT_EXTENSION.test(path)) return ts.ScriptKind.TS
  if (path.endsWith('.jsx')) return ts.ScriptKind.JSX
  return ts.ScriptKind.JS
}

function isJsDocNode(node: ts.Node) {
  return node.kind >= ts.SyntaxKind.FirstJSDocNode && node.kind <= ts.SyntaxKind.LastJSDocNode
}

function commentRangesAt(source: string, position: number) {
  return [
    ...(ts.getTrailingCommentRanges(source, position) ?? []),
    ...(ts.getLeadingCommentRanges(source, position) ?? []),
  ]
}

export function scanScript(path: string, source: string): CommentEdit[] | null {
  const file = ts.createSourceFile(path, source, ts.ScriptTarget.Latest, false, scriptKindOf(path))
  const { parseDiagnostics } = file as unknown as ParsedSourceFile
  if (parseDiagnostics.length > 0) return null

  const allowsJsDocTypes = JAVASCRIPT_EXTENSION.test(path)
  const edits = new Map<number, CommentEdit | null>()
  const editFor = (range: ts.CommentRange) =>
    editForComment(source, range.pos, range.end, allowsJsDocTypes)

  const isProse = (range: ts.CommentRange) => {
    const edit = editFor(range)
    return edit !== null && edit.replacement === undefined
  }

  const isCommentOnlyJsxExpression = (node: ts.Node) => {
    if (!ts.isJsxExpression(node) || node.expression || node.dotDotDotToken) return false
    const ranges = commentRangesAt(source, node.getStart(file) + 1)
    return ranges.length > 0 && ranges.every(isProse)
  }

  const visit = (node: ts.Node): void => {
    if (isJsDocNode(node) || node.kind === ts.SyntaxKind.JsxText) return
    if (isCommentOnlyJsxExpression(node)) {
      edits.set(node.getStart(file), { start: node.getStart(file), end: node.end })
      return
    }
    if (node.kind < ts.SyntaxKind.FirstNode) {
      for (const range of commentRangesAt(source, node.pos)) {
        if (!edits.has(range.pos)) edits.set(range.pos, editFor(range))
      }
      return
    }
    for (const child of node.getChildren(file)) visit(child)
  }

  try {
    visit(file)
  } catch {
    return null
  }

  return [...edits.values()].filter((edit): edit is CommentEdit => edit !== null)
}
