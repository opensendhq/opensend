import type {
    ChatListOptions,
    ChatMessageListOptions,
    ChatMessageResource,
    ChatMessageSend,
    ChatResource,
    ChatToolCallApproval,
    ChatTurnOptions,
    ChatTurnResource,
    ChatTurnStop,
    ChatTurnStopResource,
    DeletedChatResource,
    Page,
    RequestScope
} from '@/ts'

import type { Transport } from '@/core'

import { API_PATHS } from '@repo/api/constants/api-paths'

import { CollectAll, FetchPage, IteratePages } from '@/core'
import RequestPath from '@/core/RequestPath'

import { CURSOR_STYLES, HTTP_METHODS, QUERY_KEYS } from '@/data/runtime'

import { MessageToWire } from '@/resources/chats/MessageToWire'
import { TurnTimeout } from '@/resources/chats/TurnTimeout'

const ListQuery = (options: ChatListOptions) => ({
    [QUERY_KEYS.Q]: options.q,
    [QUERY_KEYS.SORT]: options.sort
})

const MessageQuery = (options: ChatMessageListOptions) => ({
    [QUERY_KEYS.ORDER]: options.order
})

const Chats = (transport: Transport) => ({
    list: (options: ChatListOptions = {}): Promise<Page<ChatResource>> =>
        FetchPage<ChatResource>(transport, API_PATHS.CHATS, CURSOR_STYLES.CURSOR, options, ListQuery(options)),

    listAll: (options: ChatListOptions = {}): Promise<Array<ChatResource>> =>
        CollectAll<ChatResource>(transport, API_PATHS.CHATS, CURSOR_STYLES.CURSOR, options, ListQuery(options)),

    iterate: (options: ChatListOptions = {}): AsyncGenerator<ChatResource, void, undefined> =>
        IteratePages<ChatResource>(transport, API_PATHS.CHATS, CURSOR_STYLES.CURSOR, options, ListQuery(options)),

    get: (id: string, options: RequestScope = {}): Promise<ChatResource> =>
        transport.request<ChatResource>(RequestPath(API_PATHS.CHAT, { id }), { signal: options.signal, apiKey: options.apiKey }),

    rename: (id: string, title: string, options: RequestScope = {}): Promise<ChatResource> =>
        transport.request<ChatResource>(RequestPath(API_PATHS.CHAT, { id }), {
            method: HTTP_METHODS.PATCH,
            body: { title },
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    delete: (id: string, options: RequestScope = {}): Promise<DeletedChatResource> =>
        transport.request<DeletedChatResource>(RequestPath(API_PATHS.CHAT, { id }), {
            method: HTTP_METHODS.DELETE,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    listMessages: (id: string, options: ChatMessageListOptions = {}): Promise<Page<ChatMessageResource>> =>
        FetchPage<ChatMessageResource>(transport, RequestPath(API_PATHS.CHAT_MESSAGES, { id }), CURSOR_STYLES.CURSOR, options, MessageQuery(options)),

    listAllMessages: (id: string, options: ChatMessageListOptions = {}): Promise<Array<ChatMessageResource>> =>
        CollectAll<ChatMessageResource>(transport, RequestPath(API_PATHS.CHAT_MESSAGES, { id }), CURSOR_STYLES.CURSOR, options, MessageQuery(options)),

    iterateMessages: (id: string, options: ChatMessageListOptions = {}): AsyncGenerator<ChatMessageResource, void, undefined> =>
        IteratePages<ChatMessageResource>(transport, RequestPath(API_PATHS.CHAT_MESSAGES, { id }), CURSOR_STYLES.CURSOR, options, MessageQuery(options)),

    sendMessage: (id: string, body: ChatMessageSend, options: ChatTurnOptions = {}): Promise<ChatTurnResource> =>
        transport.request<ChatTurnResource>(RequestPath(API_PATHS.CHAT_MESSAGES, { id }), {
            method: HTTP_METHODS.POST,
            body: MessageToWire(body),
            timeoutMs: TurnTimeout(transport, options),
            signal: options.signal,
            apiKey: options.apiKey
        }),

    stopTurn: (id: string, body: ChatTurnStop = {}, options: RequestScope = {}): Promise<ChatTurnStopResource> =>
        transport.request<ChatTurnStopResource>(RequestPath(API_PATHS.CHAT_STOP, { id }), {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    approveToolCall: (id: string, toolCallId: string, body: ChatToolCallApproval = {}, options: ChatTurnOptions = {}): Promise<ChatTurnResource> =>
        transport.request<ChatTurnResource>(RequestPath(API_PATHS.CHAT_TOOL_CALL_APPROVE, { id, toolCallId }), {
            method: HTTP_METHODS.POST,
            body,
            timeoutMs: TurnTimeout(transport, options),
            signal: options.signal,
            apiKey: options.apiKey
        }),

    denyToolCall: (id: string, toolCallId: string, options: ChatTurnOptions = {}): Promise<ChatTurnResource> =>
        transport.request<ChatTurnResource>(RequestPath(API_PATHS.CHAT_TOOL_CALL_DENY, { id, toolCallId }), {
            method: HTTP_METHODS.POST,
            timeoutMs: TurnTimeout(transport, options),
            signal: options.signal,
            apiKey: options.apiKey
        })
})

export default Chats