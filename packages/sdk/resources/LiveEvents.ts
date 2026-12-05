import type { LiveEventResource, LiveEventStreamOptions } from '@/ts'

import type { LiveStreamTiming } from '@/data/constants/LiveEvents'

import type { Transport } from '@/core'

import { LIVE_STREAM_TIMING } from '@/data/runtime'

import LiveEventStream from '@/resources/liveevents/LiveEventStream'

const LiveEvents = (transport: Transport, timing: LiveStreamTiming = LIVE_STREAM_TIMING) => ({
    stream: (options: LiveEventStreamOptions = {}): AsyncGenerator<LiveEventResource, void, undefined> =>
        LiveEventStream(transport, options, timing)
})

export default LiveEvents