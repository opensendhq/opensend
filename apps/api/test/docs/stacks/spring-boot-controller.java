package com.example.shop;

import java.nio.charset.StandardCharsets;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RestController;
import sh.opensend.Body;
import sh.opensend.OpenSend;
import sh.opensend.OpenSendException;
import sh.opensend.Webhook;

@RestController
public class EmailController {
    private final OpenSend opensend;
    private final String secret;

    EmailController(OpenSend opensend, @Value("${opensend.webhook-secret}") String secret) {
        this.opensend = opensend;
        this.secret = secret;
    }

    @PostMapping("/api/send")
    Map<String, Object> send() {
        Map<String, Object> email = opensend.emails().send(Body.of(
            "from", "Acme <hello@mail.example.com>",
            "to", "ada@example.com",
            "subject", "Your receipt for November",
            "html", "<p>Thanks for your order.</p>"
        ));

        return Map.of("id", email.get("id"), "status", email.get("status"));
    }

    @PostMapping("/api/webhooks/email")
    ResponseEntity<String> webhook(
        @RequestBody byte[] body,
        @RequestHeader(name = Webhook.SIGNATURE_HEADER, required = false) String signature
    ) {
        try {
            Map<String, Object> event =
                Webhook.verify(new String(body, StandardCharsets.UTF_8), signature, secret);
            if (event.get("type").equals("email.bounced")) {
                System.out.println(event.get("data"));
            }

            return ResponseEntity.ok("ok");
        } catch (OpenSendException error) {
            return ResponseEntity.badRequest().body(error.getMessage());
        }
    }
}
