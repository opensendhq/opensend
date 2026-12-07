export interface AdminWorkerAssets {
  fetch: (request: Request) => Promise<Response>
}

export interface AdminWorkerEnv {
  ASSETS: AdminWorkerAssets
}

export interface AdminWorker {
  fetch: (request: Request, env: AdminWorkerEnv) => Promise<Response>
}
