package tn.oued.notification;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.*;
import org.springframework.data.jpa.repository.*;

@Entity
@Table(name = "bulletins")
class Bulletin {

    @Id
    UUID id;

    String audience, kind, code, detail;
    Instant created;

    record View(UUID id, String kind, String code, String detail, Instant at, boolean seen) {}

    View view(boolean seen) {
        return new View(id, kind, code, detail, created, seen);
    }
}

interface Bulletins extends JpaRepository<Bulletin, UUID> {
    List<Bulletin> findTop100ByAudienceInOrderByCreatedDesc(Collection<String> audience);
}
