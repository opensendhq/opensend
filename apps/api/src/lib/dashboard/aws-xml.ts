import {
  AWS_XML_ENTITIES,
  AWS_XML_ENTITY,
  AWS_XML_MEMBER,
  AWS_XML_PARTS,
  AWS_XML_POINT_MAX,
} from '#api/constants/aws'
import { DASHBOARD_HEX_RADIX } from '#api/constants/dashboard'
import type { AwsXmlNode } from '#api/types/interfaces/aws'

const plainOf = (text: string): string =>
  text.replace(
    AWS_XML_ENTITY,
    (written: string, hex?: string, decimal?: string, name?: string): string => {
      if (name) return AWS_XML_ENTITIES[name.toLowerCase()] ?? written
      const point = hex ? Number.parseInt(hex, DASHBOARD_HEX_RADIX) : Number(decimal)
      return point <= AWS_XML_POINT_MAX ? String.fromCodePoint(point) : written
    },
  )

export const awsXmlOf = (xml: string): AwsXmlNode => {
  const root: AwsXmlNode = { name: '', text: '', children: [] }
  const open: AwsXmlNode[] = [root]
  for (const [, closing, name, tail, text] of xml.matchAll(AWS_XML_PARTS)) {
    const inside = open.at(-1) ?? root
    if (text !== undefined) {
      inside.text += plainOf(text)
      continue
    }
    if (!name) continue
    if (closing) {
      if (open.length > 1 && inside.name === name) open.pop()
      continue
    }
    const node: AwsXmlNode = { name, text: '', children: [] }
    inside.children.push(node)
    if (!tail?.endsWith('/')) open.push(node)
  }
  return root
}

export const awsXmlAt = (node: AwsXmlNode, ...path: string[]): AwsXmlNode | null => {
  let found: AwsXmlNode | null = node
  for (const name of path) found = found?.children.find((child) => child.name === name) ?? null
  return found
}

export const awsXmlText = (node: AwsXmlNode, ...path: string[]): string =>
  awsXmlAt(node, ...path)?.text.trim() ?? ''

export const awsXmlMembers = (node: AwsXmlNode, ...path: string[]): AwsXmlNode[] =>
  awsXmlAt(node, ...path)?.children.filter(({ name }) => name === AWS_XML_MEMBER) ?? []
