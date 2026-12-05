import type { TrackBox } from '#ui/types/interfaces/lib'

export const boxInTrack = (track: HTMLElement, node: HTMLElement): TrackBox => {
  const trackBox = track.getBoundingClientRect()
  const nodeBox = node.getBoundingClientRect()
  const layoutWidth = node.offsetWidth
  const raw = layoutWidth > 0 ? nodeBox.width / layoutWidth : 1
  const scale = Math.abs(raw - 1) < 0.02 ? 1 : raw

  return {
    left: (nodeBox.left - trackBox.left - track.clientLeft) / scale + track.scrollLeft,
    top: (nodeBox.top - trackBox.top - track.clientTop) / scale + track.scrollTop,
    width: nodeBox.width / scale,
    height: nodeBox.height / scale,
  }
}
