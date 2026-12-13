import {
  FLOW_EDGE_LANDING,
  FLOW_EDGE_RADIUS,
  FLOW_EDGE_SPLIT_RADIUS,
  FLOW_EDGE_TURN,
} from '#ui/constants/flow'
import type { FlowEdgeEnds } from '#ui/types/types/flow'

export const flowEdgePath = ({ sourceX, sourceY, targetX, targetY }: FlowEdgeEnds): string => {
  const start = `M${sourceX} ${sourceY}`
  const end = `L${targetX} ${targetY}`
  if (sourceX === targetX) return `${start}${end}`
  const turnY = sourceY + FLOW_EDGE_TURN
  const side = targetX > sourceX ? 1 : -1
  const across = Math.abs(targetX - sourceX) / 2
  const landing = Math.max(0, (targetY - FLOW_EDGE_LANDING - turnY) / 2)
  const split = Math.min(FLOW_EDGE_SPLIT_RADIUS, across)
  const corner = Math.min(FLOW_EDGE_RADIUS, across, landing)
  return [
    start,
    `L ${sourceX},${turnY - split}Q ${sourceX},${turnY} ${sourceX + split * side},${turnY}`,
    `L ${targetX - corner * side},${turnY}Q ${targetX},${turnY} ${targetX},${turnY + corner}`,
    end,
  ].join('')
}
