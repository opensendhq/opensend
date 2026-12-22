package com.example.shop;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import sh.opensend.OpenSend;

@Configuration
public class EmailConfig {
    @Bean
    OpenSend opensend(@Value("${opensend.api-key}") String apiKey) {
        return new OpenSend(apiKey);
    }
}
