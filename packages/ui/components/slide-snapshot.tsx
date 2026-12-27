import type { SlideSnapshotProps } from '#ui/types/interfaces/ui'
import { noteDeparture } from '#ui/lib/track-slide'
import { Component } from 'react'

export class SlideSnapshot extends Component<SlideSnapshotProps> {
  getSnapshotBeforeUpdate(before: SlideSnapshotProps) {
    if (before.value !== this.props.value) noteDeparture(this.props.layoutId)
    return null
  }

  componentDidUpdate() {}

  render() {
    return null
  }
}
