namespace OpenSend;

internal static class Constants
{
    internal const string Version = "1.0.0";
    internal const string SignatureHeader = "opensend-signature";
    internal const string Name = "OpenSend";
    internal const string Agent = "opensend-dotnet/1.0.0";
    internal const string DefaultUrl = "https://api.opensend.sh";
    internal const string KeyEnv = "OPENSEND_API_KEY";
    internal const string UrlEnv = "OPENSEND_API_URL";
    internal const string RequestIdHeader = "x-request-id";
    internal const string IdempotencyHeader = "idempotency-key";
    internal const int TimeoutSeconds = 30;
    internal const int ToleranceSeconds = 300;
    internal const string MissingKeyCode = "missing_api_key";
    internal const string MissingParameterCode = "missing_parameter";
    internal const string NetworkCode = "network_error";
    internal const string TimeoutCode = "timeout";
    internal const string UnexpectedCode = "unexpected_response";
    internal const string InvalidSignatureCode = "invalid_signature";
    internal const string AbortedCode = "aborted";
    internal const string InvalidOptionCode = "invalid_option";
    internal const string NetworkMessage = "The API could not be reached.";
    internal const string TimeoutMessage = "The API did not answer in time.";
    internal const string AbortedMessage = "The call was given up before the API answered.";
    internal const string UnexpectedMessage = "The API answered with something unexpected.";
    internal const string InvalidAddressMessage = "Give the API an address that starts with https://, or http:// on this computer.";
    internal const string InvalidKeyMessage = "The API key holds a character a request header cannot carry, such as a space, a line break or an invisible character. Copy it again from the dashboard.";
    internal const string NoSecretMessage = "No signing secret was given, so the signature cannot be checked. Pass the secret of your webhook endpoint.";
    internal const string SignatureMissingMessage = "The webhook has no signature, or one that cannot be read.";
    internal const string SignatureOldMessage = "The webhook is too old, or the clocks are too far apart.";
    internal const string SignatureWrongMessage = "The signature does not match: the secret is wrong or the body was changed.";
    internal const string SignatureBodyMessage = "The webhook body is not the JSON of an event.";
}
