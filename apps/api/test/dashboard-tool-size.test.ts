import { describe, expect, test } from 'bun:test'
import { dashboardToolOf } from '#api/lib/dashboard/mcp'
import { dashboardToolMethods } from '#api/lib/dashboard/methods'
import type { DashboardJsonSchema } from '#api/types/interfaces/dashboard-surfaces'

const LIST_BYTES_MAX = 225_000
const TOOL_BYTES_MAX = 50_000
const DEPTH_MAX = 12

const methods = dashboardToolMethods()
const tools = methods.map((method) => dashboardToolOf(method, 'https://opensend.sh'))
const toolOf = (name: string) => tools.find((tool) => tool.name === name)!
const bytesOf = (value: unknown): number => Buffer.byteLength(JSON.stringify(value))
const depthOf = (value: unknown): number =>
  value && typeof value === 'object' ? 1 + Math.max(0, ...Object.values(value).map(depthOf)) : 0

const fieldAt = (schema: DashboardJsonSchema, path: string[]): DashboardJsonSchema | undefined => {
  const [field = '', ...rest] = path
  const found = schema.properties?.[field]
  if (found) return rest.length === 0 ? found : fieldAt(found, rest)
  const inner = [schema.items, ...((schema.anyOf as unknown[]) ?? [])].filter(Boolean)
  return inner.map((entry) => fieldAt(entry as DashboardJsonSchema, path)).find(Boolean)
}

describe('the size of the tool list', () => {
  test('stays under what Claude takes for a listing, with room for its text', () => {
    expect(bytesOf(tools)).toBeLessThan(LIST_BYTES_MAX)
    for (const tool of tools) {
      expect({ tool: tool.name, fits: bytesOf(tool) < TOOL_BYTES_MAX }).toEqual({ tool: tool.name, fits: true })
      expect({ tool: tool.name, flat: depthOf(tool.inputSchema) <= DEPTH_MAX }).toEqual({ tool: tool.name, flat: true })
    }
  })

  test('a field written in brief keeps its description and names a field that is written out', () => {
    const briefs = methods.flatMap((method, index) =>
      Object.entries(method.asTool?.brief ?? {}).map(([path, shape]) => ({ tool: tools[index]!, path, shape })),
    )
    expect(briefs.length).toBeGreaterThan(0)
    for (const { tool, path, shape } of briefs) {
      const field = fieldAt(tool.inputSchema, path.split('.'))
      expect({ tool: tool.name, path, told: field?.description?.endsWith(shape) }).toEqual({ tool: tool.name, path, told: true })
      expect(field!.type).toBeDefined()
      expect(field!.properties).toBeUndefined()
      expect(field!.description!.length).toBeGreaterThan(shape.length)
      for (const [, name] of shape.matchAll(/`([a-z]+_[a-z]+)`/g)) expect(tools.map((entry) => entry.name)).toContain(name!)
    }
  })

  test('what the brief fields point to is written out in full', () => {
    const design = fieldAt(toolOf('templates_create').inputSchema, ['design', 'body', 'kind'])
    expect(design!.enum).toContain('Section')
    expect(fieldAt(toolOf('broadcasts_create').inputSchema, ['design', 'body', 'kind'])!.enum).toEqual(design!.enum)
    expect(fieldAt(toolOf('templates_edit').inputSchema, ['operations', 'op'])!.enum).toBeDefined()
    const create = toolOf('automations_create').inputSchema
    expect(fieldAt(create, ['trigger', 'conditions', 'kind'])!.enum).toContain('group')
    expect(fieldAt(create, ['steps', 'kind'])!.enum).toContain('send_email')
    expect(fieldAt(create, ['settings', 'timezone'])).toBeDefined()
  })
})
