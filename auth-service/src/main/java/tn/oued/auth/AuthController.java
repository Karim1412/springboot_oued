package tn.oued.auth;

import com.nimbusds.jose.jwk.source.ImmutableSecret;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.time.Instant;
import java.util.*;
import javax.crypto.SecretKey;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/auth")
class AuthController {

    record Registration(
        @NotBlank @Size(max = 70) String name,
        @Email @NotBlank @Size(max = 160) String email,
        @NotBlank @Size(min = 8, max = 64) String password
    ) {}

    record Login(@NotBlank @Email String email, @NotBlank @Size(max = 64) String password) {}

    record Profile(String name, String email, String role) {}

    record Session(String token, Profile user) {}

    private final Accounts accounts;
    private final BCryptPasswordEncoder passwords = new BCryptPasswordEncoder(11);
    private final JwtEncoder encoder;

    AuthController(Accounts accounts, SecretKey key) {
        this.accounts = accounts;
        this.encoder = new NimbusJwtEncoder(new ImmutableSecret<>(key));
    }

    @Bean
    ApplicationRunner initialAccounts(
        @Value("${ADMIN_PASSWORD}") String admin,
        @Value("${TRAVELER_PASSWORD}") String traveler,
        @Value("${PROTECTION_PASSWORD}") String officer
    ) {
        return args -> {
            // Ces trois identités réservées appartiennent à la copie locale.
            seed("Karim", "admin", "ADMIN", admin);
            seed("Sami Mansour", "protection", "PROTECTION", officer);
            seed("Nour Trabelsi", "voyageur", "TRAVELER", traveler);
        };
    }

    private void seed(String name, String login, String role, String password) {
        String email = login + "@oued.tn";
        if (accounts.findByEmail(email).isEmpty()) accounts.save(
            new Account(name, email, passwords.encode(password), role)
        );
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    Session register(@Valid @RequestBody Registration input) {
        // Le rôle est attribué côté serveur, jamais choisi par le visiteur.
        String email = input.email().toLowerCase(Locale.ROOT);
        if (email.endsWith("@oued.tn")) throw new ResponseStatusException(
            HttpStatus.BAD_REQUEST,
            "Domaine réservé aux comptes de démonstration."
        );
        if (
            input.password().getBytes(java.nio.charset.StandardCharsets.UTF_8).length > 72
        ) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Password exceeds 72 bytes.");
        return session(
            accounts.save(new Account(input.name().strip(), email, passwords.encode(input.password()), "TRAVELER"))
        );
    }

    @PostMapping("/login")
    Session login(@Valid @RequestBody Login input) {
        return accounts
            .findByEmail(input.email().toLowerCase(Locale.ROOT))
            .filter(account -> passwords.matches(input.password(), account.passwordHash))
            .map(this::session)
            .orElseThrow(() ->
                new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Email or password incorrect.")
            );
    }

    @GetMapping("/me")
    Profile profile(@AuthenticationPrincipal Jwt jwt) {
        return new Profile(jwt.getClaimAsString("name"), jwt.getSubject(), jwt.getClaimAsString("scope"));
    }

    record Member(Long id, String name, String email, String role) {}

    record Grant(@NotNull @Pattern(regexp = "TRAVELER|PROTECTION") String role) {}

    @GetMapping("/users")
    @org.springframework.security.access.prepost.PreAuthorize("hasAuthority('SCOPE_ADMIN')")
    List<Member> users() {
        return accounts
            .findAll()
            .stream()
            .map(a -> new Member(a.id, a.name, a.email, a.role))
            .toList();
    }

    // Les comptes d'exercice sont immuables. Une promotion nécessite une nouvelle connexion.
    @PutMapping("/users/{id}")
    @org.springframework.security.access.prepost.PreAuthorize("hasAuthority('SCOPE_ADMIN')")
    @org.springframework.transaction.annotation.Transactional
    Member assign(@PathVariable Long id, @Valid @RequestBody Grant input) {
        var a = accounts.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        if (a.email.endsWith("@oued.tn")) throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        a.role = input.role();
        return new Member(a.id, a.name, a.email, a.role);
    }

    private Session session(Account account) {
        var now = Instant.now();
        var claims = JwtClaimsSet.builder()
            .issuer("oued")
            .issuedAt(now)
            .expiresAt(now.plusSeconds(3600))
            .subject(account.email)
            .claim("name", account.name)
            .claim("scope", account.role)
            .build();
        var header = JwsHeader.with(MacAlgorithm.HS256).build();
        String token = encoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();
        return new Session(token, new Profile(account.name, account.email, account.role));
    }
}
