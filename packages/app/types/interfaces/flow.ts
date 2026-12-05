export interface FlowTreeBranch {
  id: string
  node: FlowTreeNode
}

export interface FlowTreeNode {
  id: string
  width: number
  height: number
  branches: FlowTreeBranch[]
}

export interface FlowLayoutMetrics {
  columnWidth: number
  columnGap: number
  rowGap: number
  splitGap: number
}

export interface FlowMeasure {
  width: number
  anchor: number
  shift: number
  offsets: number[]
}

export interface FlowLayoutNode {
  id: string
  x: number
  y: number
  width: number
  height: number
}

export interface FlowLayoutEdge {
  id: string
  source: string
  target: string
  split: boolean
}

export interface FlowLayout {
  nodes: FlowLayoutNode[]
  edges: FlowLayoutEdge[]
  width: number
  height: number
}
