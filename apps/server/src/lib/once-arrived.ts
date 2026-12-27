export const onceArrived = (request: Request, arrived: () => void): Request => {
  if (request.body === null) {
    arrived()
    return request
  }
  const whole = new TransformStream<Uint8Array, Uint8Array>({ flush: arrived })
  return new Request(request, { method: request.method, body: request.body.pipeThrough(whole) })
}
