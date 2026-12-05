export interface WebWorkerAssets {
  fetch: (request: Request) => Promise<Response>
}

export interface WebWorkerEnv {
  ASSETS: WebWorkerAssets
}

export interface WebWorker {
  fetch: (request: Request, env: WebWorkerEnv) => Response | Promise<Response>
}
