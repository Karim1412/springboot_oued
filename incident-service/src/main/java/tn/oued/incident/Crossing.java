package tn.oued.incident;

import jakarta.persistence.*;
import java.time.Instant;
import org.springframework.data.jpa.repository.JpaRepository;

@Entity
@Table(name = "crossings")
class Crossing {

    @Id
    String code;

    @Version
    Long version;

    String risk, source, reason;
    boolean closed;
    long sample;
    Instant observed, decided;

    record View(
        String code,
        long sample,
        String risk,
        String source,
        Instant at,
        boolean closed,
        String reason,
        Instant decided,
        long version
    ) {}

    View view() {
        return new View(code, sample, risk, source, observed, closed, reason, decided, version);
    }

    boolean accepts(long id) {
        return id > sample;
    }

    boolean mayReopen() {
        return (
            "NORMAL".equals(risk) &&
            (!"MARKAZ".equals(source) || (observed != null && observed.isAfter(Instant.now().minusSeconds(90))))
        );
    }
}

interface Crossings extends JpaRepository<Crossing, String> {}
