import * as ts from 'typescript'
import { extname } from 'node:path'

import {
  SEPARATION_CREATE_REQUIRE,
  SEPARATION_GLOB,
  SEPARATION_REASONS,
  SEPARATION_REQUIRE,
  SEPARATION_SCRIPT_KINDS,
  SEPARATION_SNIPPET_LENGTH,
  SEPARATION_SPACES,
} from '@/worker-separation/constants'
import type { SeparationImport, SeparationParsedSource } from '@/worker-separation/types'

export const parseSource = (file: string, text: string): ts.SourceFile => {
  const extension = extname(file)
  const kind = Object.hasOwn(SEPARATION_SCRIPT_KINDS, extension)
    ? SEPARATION_SCRIPT_KINDS[extension]
    : ts.ScriptKind.JS
  return ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, kind)
}

const parseProblem = (source: ts.SourceFile): string | null => {
  const [first] = (source as SeparationParsedSource).parseDiagnostics ?? []
  return first === undefined ? null : ts.flattenDiagnosticMessageText(first.messageText, ' ')
}

const namesMember = (node: ts.Identifier): boolean => {
  const parent = node.parent
  if (ts.isBindingElement(parent)) return parent.propertyName === node
  const named =
    ts.isPropertyAssignment(parent) ||
    ts.isPropertyAccessExpression(parent) ||
    ts.isPropertySignature(parent) ||
    ts.isPropertyDeclaration(parent) ||
    ts.isMethodDeclaration(parent) ||
    ts.isMethodSignature(parent) ||
    ts.isGetAccessorDeclaration(parent) ||
    ts.isSetAccessorDeclaration(parent) ||
    ts.isEnumMember(parent) ||
    ts.isJsxAttribute(parent)
  return named && parent.name === node
}

const isTypeOnly = (node: ts.ImportDeclaration | ts.ExportDeclaration): boolean =>
  ts.isExportDeclaration(node) ? node.isTypeOnly : (node.importClause?.isTypeOnly ?? false)

const isGlob = (node: ts.PropertyAccessExpression): boolean =>
  node.name.text === SEPARATION_GLOB &&
  ts.isMetaProperty(node.expression) &&
  node.expression.keywordToken === ts.SyntaxKind.ImportKeyword

export const readImports = (file: string, text: string): SeparationImport[] => {
  const source = parseSource(file, text)
  const unparsed = parseProblem(source)
  const imports: SeparationImport[] =
    unparsed === null ? [] : [{ specifier: unparsed, problem: SEPARATION_REASONS.UNPARSED }]
  const add = (specifier: string, problem: string | null): void => {
    if (imports.some((entry) => entry.specifier === specifier && entry.problem === problem)) return
    imports.push({ specifier, problem })
  }
  const snippet = (node: ts.Node): string =>
    node.getText(source).replace(SEPARATION_SPACES, ' ').slice(0, SEPARATION_SNIPPET_LENGTH)
  const visit = (node: ts.Node): void => {
    if (ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node)) return
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) {
      const specifier = node.moduleSpecifier
      if (specifier !== undefined && ts.isStringLiteralLike(specifier) && !isTypeOnly(node)) {
        add(specifier.text, null)
      }
    }
    if (
      ts.isImportEqualsDeclaration(node) &&
      !node.isTypeOnly &&
      ts.isExternalModuleReference(node.moduleReference)
    ) {
      add(snippet(node), SEPARATION_REASONS.REQUIRE)
    }
    if (ts.isIdentifier(node) && node.text === SEPARATION_REQUIRE && !namesMember(node)) {
      add(snippet(node.parent), SEPARATION_REASONS.REQUIRE)
    }
    if (ts.isIdentifier(node) && node.text === SEPARATION_CREATE_REQUIRE) {
      add(SEPARATION_CREATE_REQUIRE, SEPARATION_REASONS.CREATE_REQUIRE)
    }
    if (ts.isPropertyAccessExpression(node) && isGlob(node)) {
      add(snippet(node.parent), SEPARATION_REASONS.GLOB)
    }
    if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword) {
      const [argument] = node.arguments
      if (argument !== undefined && ts.isStringLiteralLike(argument)) add(argument.text, null)
      else add(snippet(node), SEPARATION_REASONS.DYNAMIC)
    }
    ts.forEachChild(node, visit)
  }
  visit(source)
  return imports
}
