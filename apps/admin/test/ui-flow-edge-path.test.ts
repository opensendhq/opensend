import { describe, expect, test } from 'bun:test'
import { flowEdgePath } from '@repo/ui/lib/flow-edge-path'

describe('the path of an edge on the flow canvas', () => {
  test('is one straight line between two steps in a column', () => {
    expect(flowEdgePath({ sourceX: 292, sourceY: 64.5, targetX: 292, targetY: 119.5 })).toBe(
      'M292 64.5L292 119.5',
    )
  })

  test('leaves the stem with a tight corner and lands above the step with a round one', () => {
    expect(flowEdgePath({ sourceX: 292, sourceY: 304.5, targetX: 136, targetY: 419.5 })).toBe(
      'M292 304.5L 292,328.5Q 292,332.5 288,332.5L 150,332.5Q 136,332.5 136,346.5L136 419.5',
    )
    expect(flowEdgePath({ sourceX: 292, sourceY: 304.5, targetX: 448, targetY: 419.5 })).toBe(
      'M292 304.5L 292,328.5Q 292,332.5 296,332.5L 434,332.5Q 448,332.5 448,346.5L448 419.5',
    )
  })

  test('makes both corners fit a step that is only a little to the side', () => {
    expect(flowEdgePath({ sourceX: 0, sourceY: 0, targetX: 6, targetY: 100 })).toBe(
      'M0 0L 0,25Q 0,28 3,28L 3,28Q 6,28 6,31L6 100',
    )
  })

  test('lands with a smaller corner when the next step is close below', () => {
    expect(flowEdgePath({ sourceX: 0, sourceY: 0, targetX: 100, targetY: 55 })).toBe(
      'M0 0L 0,24Q 0,28 4,28L 96.5,28Q 100,28 100,31.5L100 55',
    )
    expect(flowEdgePath({ sourceX: 0, sourceY: 0, targetX: 100, targetY: 40 })).toBe(
      'M0 0L 0,24Q 0,28 4,28L 100,28Q 100,28 100,28L100 40',
    )
  })
})
