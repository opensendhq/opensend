import sh.opensend.Body;
import sh.opensend.OpenSend;
import sh.opensend.OpenSendException;

OpenSend opensend = new OpenSend();

try {
    opensend.domains().create(Body.of("name", "mail.example.com"));
} catch (OpenSendException error) {
    if (!error.code().equals("domain_taken")) {
        throw error;
    }

    System.out.println(error.getMessage() + " " + error.status() + " " + error.requestId());
}
