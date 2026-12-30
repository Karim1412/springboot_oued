package tn.oued.client;

import com.nimbusds.jose.jwk.source.ImmutableSecret;
import feign.*;
import feign.codec.ErrorDecoder;
import java.time.Instant;
import javax.crypto.SecretKey;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.http.HttpStatus;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.web.server.ResponseStatusException;

// Cette configuration reste dans le contexte du client Feign.
class ServiceCredentials {

    @Bean
    RequestInterceptor credentials(SecretKey key, @Value("${spring.application.name}") String source) {
        var encoder = new NimbusJwtEncoder(new ImmutableSecret<>(key));
        return request -> {
            var now = Instant.now();
            var claims = JwtClaimsSet.builder()
                .issuer("oued")
                .subject(source)
                .issuedAt(now)
                .expiresAt(now.plusSeconds(60))
                .claim("scope", "INTERNAL")
                .build();
            var header = JwsHeader.with(MacAlgorithm.HS256).build();
            request.header(
                "Authorization",
                "Bearer " + encoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue()
            );
        };
    }

    @Bean
    ErrorDecoder errors() {
        return (method, response) ->
            switch (response.status()) {
                case 404 -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Resource not found");
                case 409 -> new ResponseStatusException(HttpStatus.CONFLICT, "Refresh the resource");
                default -> new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Station service unavailable"
                );
            };
    }
}
