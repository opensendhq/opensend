namespace OpenSend;

public sealed class OpenSendException : Exception
{
    public OpenSendException(string message, string code)
        : this(message, code, null, null, null, null)
    {
    }

    public OpenSendException(
        string message,
        string code,
        int? status,
        string? type,
        string? requestId,
        Exception? innerException)
        : this(message, code, status, type, requestId, null, innerException)
    {
    }

    public OpenSendException(
        string message,
        string code,
        int? status,
        string? type,
        string? requestId,
        int? retryAfter,
        Exception? innerException)
        : base(message, innerException)
    {
        Code = code;
        Status = status;
        Type = type;
        RequestId = requestId;
        RetryAfter = retryAfter;
    }

    public string Code { get; }

    public int? Status { get; }

    public string? Type { get; }

    public string? RequestId { get; }

    public int? RetryAfter { get; }
}
