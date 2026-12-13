import java.time.Duration;
import sh.opensend.OpenSend;

OpenSend opensend = OpenSend.builder()
    .apiKey(System.getenv("OPENSEND_API_KEY"))
    .baseUrl("http://localhost:2222")
    .timeout(Duration.ofSeconds(10))
    .build();
