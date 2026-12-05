interface DurableObjectId {
  toString(): string
  equals(other: DurableObjectId): boolean
  readonly name?: string
}

interface DurableObjectNamespaceGetDurableObjectOptions {
  locationHint?: string
}

declare namespace Rpc {
  interface DurableObjectBranded {
    readonly durableObjectBrand?: never
  }
}

interface DurableObjectUniqueIdOptions {
  jurisdiction?: string
}

interface DurableObjectStub {
  readonly id: DurableObjectId
  readonly name?: string
  fetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response>
}

interface WorkflowInstance {
  readonly id: string
  terminate(): Promise<void>
}

interface WorkflowInstanceCreateOptions<Params = unknown> {
  id?: string
  params?: Params
}

interface Workflow<Params = unknown> {
  create(options?: WorkflowInstanceCreateOptions<Params>): Promise<WorkflowInstance>
  get(id: string): Promise<WorkflowInstance>
}

interface DurableObjectNamespace<Stub = DurableObjectStub> {
  idFromName(name: string): DurableObjectId
  idFromString(id: string): DurableObjectId
  newUniqueId(options?: DurableObjectUniqueIdOptions): DurableObjectId
  get(id: DurableObjectId, options?: DurableObjectNamespaceGetDurableObjectOptions): Stub
  jurisdiction(name: string): DurableObjectNamespace<Stub>
}

type SqlStorageValue = ArrayBuffer | string | number | null

interface SqlStorageCursor<Row extends Record<string, SqlStorageValue> = Record<string, SqlStorageValue>> {
  next(): { done?: false; value: Row } | { done: true; value?: never }
  toArray(): Row[]
  one(): Row
  raw<Values extends SqlStorageValue[] = SqlStorageValue[]>(): IterableIterator<Values>
  readonly columnNames: string[]
  readonly rowsRead: number
  readonly rowsWritten: number
  [Symbol.iterator](): IterableIterator<Row>
}

interface SqlStorage {
  exec<Row extends Record<string, SqlStorageValue> = Record<string, SqlStorageValue>>(
    query: string,
    ...bindings: unknown[]
  ): SqlStorageCursor<Row>
  readonly databaseSize: number
}

interface DurableObjectListOptions {
  start?: string
  startAfter?: string
  end?: string
  prefix?: string
  reverse?: boolean
  limit?: number
}

interface DurableObjectStorage {
  get<Value = unknown>(key: string): Promise<Value | undefined>
  get<Value = unknown>(keys: string[]): Promise<Map<string, Value>>
  put<Value>(key: string, value: Value): Promise<void>
  put<Value>(entries: Record<string, Value>): Promise<void>
  delete(key: string): Promise<boolean>
  delete(keys: string[]): Promise<number>
  deleteAll(): Promise<void>
  list<Value = unknown>(options?: DurableObjectListOptions): Promise<Map<string, Value>>
  setAlarm(scheduledTime: number | Date): Promise<void>
  getAlarm(): Promise<number | null>
  deleteAlarm(): Promise<void>
  transactionSync<Result>(closure: () => Result): Result
  readonly sql: SqlStorage
}

interface DurableObjectState {
  readonly id: DurableObjectId
  readonly storage: DurableObjectStorage
  waitUntil(promise: Promise<unknown>): void
  blockConcurrencyWhile<Result>(callback: () => Promise<Result>): Promise<Result>
  acceptWebSocket(socket: WebSocket, tags?: string[]): void
  getWebSockets(tag?: string): WebSocket[]
  setWebSocketAutoResponse(pair?: WebSocketRequestResponsePair): void
}

interface WebSocket {
  accept(): void
  serializeAttachment(value: unknown): void
  deserializeAttachment(): unknown
}

interface ResponseInit {
  webSocket?: WebSocket | null
}

interface Response {
  readonly webSocket: WebSocket | null
}

declare class WebSocketRequestResponsePair {
  constructor(request: string, response: string)
  readonly request: string
  readonly response: string
}

declare const WebSocketPair: {
  new (): { 0: WebSocket; 1: WebSocket }
}

declare module 'cloudflare:workers' {
  export abstract class WorkerEntrypoint<Env = unknown> {
    protected readonly ctx: unknown
    protected readonly env: Env
    constructor(ctx: unknown, env: Env)
  }

  export abstract class DurableObject<Env = unknown> {
    protected readonly ctx: DurableObjectState
    protected readonly env: Env
    constructor(ctx: DurableObjectState, env: Env)
  }

  export type WorkflowStepConfig = {
    retries?: {
      limit: number
      delay: string | number
      backoff?: 'constant' | 'linear' | 'exponential'
    }
    timeout?: string | number
  }

  export type WorkflowEvent<Params> = {
    payload: Readonly<Params>
    timestamp: Date
    instanceId: string
  }

  export abstract class WorkflowStep {
    do<Result>(name: string, callback: () => Promise<Result>): Promise<Result>
    do<Result>(
      name: string,
      config: WorkflowStepConfig,
      callback: () => Promise<Result>,
    ): Promise<Result>
    sleep(name: string, duration: string | number): Promise<void>
  }

  export abstract class WorkflowEntrypoint<Env = unknown, Params = unknown> {
    protected readonly ctx: unknown
    protected readonly env: Env
    constructor(ctx: unknown, env: Env)
    abstract run(event: Readonly<WorkflowEvent<Params>>, step: WorkflowStep): Promise<unknown>
  }
}

declare module 'cloudflare:sockets' {
  export interface SocketAddress {
    hostname: string
    port: number
  }

  export interface SocketOptions {
    secureTransport?: 'off' | 'on' | 'starttls'
    allowHalfOpen?: boolean
  }

  export interface Socket {
    readonly readable: ReadableStream<Uint8Array>
    readonly writable: WritableStream<Uint8Array>
    readonly opened: Promise<unknown>
    readonly closed: Promise<void>
    close(): Promise<void>
    startTls(): Socket
  }

  export function connect(address: SocketAddress | string, options?: SocketOptions): Socket
}

declare module '*.wasm' {
  const compiled: WebAssembly.Module
  export default compiled
}
