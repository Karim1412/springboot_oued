package tn.oued.gateway;

import java.nio.charset.StandardCharsets;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.*;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.web.server.ServerHttpSecurity;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.security.web.server.SecurityWebFilterChain;

@Configuration
class GatewaySecurity {

    // La signature garantit l’intégrité. Le validateur vérifie aussi l’émetteur et les dates.
    @Bean
    ReactiveJwtDecoder jwt(@Value("${JWT_SECRET}") String secret) {
        var key = new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
        var decoder = NimbusReactiveJwtDecoder.withSecretKey(key).build();
        decoder.setJwtValidator(JwtValidators.createDefaultWithIssuer("oued"));
        return decoder;
    }

    @Bean
    SecurityWebFilterChain rules(ServerHttpSecurity http) {
        return http
            .csrf(ServerHttpSecurity.CsrfSpec::disable)
            // Le premier chemin correspondant décide de l’accès. On ferme les routes internes
            // avant de traiter les pages publiques, puis on exige un JWT pour le reste.
            .authorizeExchange(a ->
                a
                    .pathMatchers("/*/internal/**", "/*/actuator/**")
                    .denyAll()
                    .pathMatchers(HttpMethod.GET, "/", "/index.html", "/assets/**", "/actuator/health")
                    .permitAll()
                    .pathMatchers(HttpMethod.POST, "/auth-service/auth/login", "/auth-service/auth/register")
                    .permitAll()
                    // Les routes découvertes et les mesures techniques sont réservées à l’administrateur.
                    .pathMatchers("/ops/**")
                    .hasAuthority("SCOPE_ADMIN")
                    .anyExchange()
                    .authenticated()
            )
            .oauth2ResourceServer(o -> o.jwt(j -> {}))
            .build();
    }
}
