import type {
  FlowLayout,
  FlowLayoutEdge,
  FlowLayoutMetrics,
  FlowLayoutNode,
  FlowMeasure,
  FlowTreeNode,
} from '@/types/interfaces/flow'
import type { FlowMeasures } from '@/types/types/flow'

const measureTree = (
  node: FlowTreeNode,
  metrics: FlowLayoutMetrics,
  measures: FlowMeasures,
): FlowMeasure => {
  const half = Math.max(node.width, metrics.columnWidth) / 2
  if (node.branches.length === 0) {
    const leaf: FlowMeasure = { width: half * 2, anchor: half, shift: 0, offsets: [] }
    measures.set(node.id, leaf)
    return leaf
  }

  const children = node.branches.map((branch) => measureTree(branch.node, metrics, measures))
  const offsets: number[] = []
  let cursor = 0
  for (const child of children) {
    offsets.push(cursor)
    cursor += child.width + metrics.columnGap
  }
  const span = cursor - metrics.columnGap
  const first = (offsets[0] ?? 0) + (children[0]?.anchor ?? 0)
  const lastIndex = children.length - 1
  const last = (offsets[lastIndex] ?? 0) + (children[lastIndex]?.anchor ?? 0)
  const centre = (first + last) / 2
  const left = Math.max(half, centre)
  const right = Math.max(half, span - centre)
  const measured: FlowMeasure = {
    width: left + right,
    anchor: left,
    shift: left - centre,
    offsets,
  }
  measures.set(node.id, measured)
  return measured
}

const placeTree = (
  node: FlowTreeNode,
  originX: number,
  y: number,
  metrics: FlowLayoutMetrics,
  measures: FlowMeasures,
  nodes: FlowLayoutNode[],
  edges: FlowLayoutEdge[],
): void => {
  const measured = measures.get(node.id)
  if (!measured) return
  nodes.push({
    id: node.id,
    x: originX + measured.anchor - node.width / 2,
    y,
    width: node.width,
    height: node.height,
  })
  const split = node.branches.length > 1
  const childY = y + node.height + (split ? metrics.splitGap : metrics.rowGap)
  node.branches.forEach((branch, index) => {
    edges.push({ id: branch.id, source: node.id, target: branch.node.id, split })
    placeTree(
      branch.node,
      originX + measured.shift + (measured.offsets[index] ?? 0),
      childY,
      metrics,
      measures,
      nodes,
      edges,
    )
  })
}

export const layoutFlowTree = (root: FlowTreeNode, metrics: FlowLayoutMetrics): FlowLayout => {
  const measures: FlowMeasures = new Map()
  const nodes: FlowLayoutNode[] = []
  const edges: FlowLayoutEdge[] = []
  const measured = measureTree(root, metrics, measures)
  placeTree(root, 0, 0, metrics, measures, nodes, edges)
  return {
    nodes,
    edges,
    width: measured.width,
    height: nodes.reduce((lowest, node) => Math.max(lowest, node.y + node.height), 0),
  }
}

