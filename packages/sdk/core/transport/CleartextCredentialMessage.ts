const CleartextCredentialMessage = (baseUrl: string): string =>
    `Refused to send a credential to ${baseUrl} over plain http, where anyone on the network can read it. Use an https base URL. Plain http is accepted only for a server on this machine: localhost, a 127.x.x.x address or ::1.`

export default CleartextCredentialMessage