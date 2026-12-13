package sh.opensend;

public final class OpenSendException extends RuntimeException {
    private static final long serialVersionUID = 1L;

    private final String code;
    private final Integer status;
    private final String type;
    private final String requestId;

    public OpenSendException(String message, String code) {
        this(message, code, null, null, null, null);
    }

    public OpenSendException(
        String message,
        String code,
        Integer status,
        String type,
        String requestId,
        Throwable cause
    ) {
        super(message, cause);
        this.code = code;
        this.status = status;
        this.type = type;
        this.requestId = requestId;
    }

    public String code() {
        return code;
    }

    public Integer status() {
        return status;
    }

    public String type() {
        return type;
    }

    public String requestId() {
        return requestId;
    }
}
