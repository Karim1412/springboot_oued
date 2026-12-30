package tn.oued.auth;

import jakarta.persistence.*;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

@Entity
@Table(name = "accounts")
class Account {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    Long id;

    String name, email, passwordHash, role;

    protected Account() {}

    Account(String name, String email, String hash, String role) {
        this.name = name;
        this.email = email;
        this.passwordHash = hash;
        this.role = role;
    }
}

interface Accounts extends JpaRepository<Account, Long> {
    Optional<Account> findByEmail(String email);
}
