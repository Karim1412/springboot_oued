package tn.oued.rescue;

import jakarta.persistence.*;
import java.util.Optional;
import org.springframework.data.jpa.repository.*;

@Entity
@Table(name = "teams")
class Team {

    @Id
    Long id;

    String name, base;
    double lat, lon;
    boolean busy;

    record View(Long id, String name, String base, double lat, double lon, boolean busy) {}

    View view() {
        return new View(id, name, base, lat, lon, busy);
    }
}

interface Teams extends JpaRepository<Team, Long> {
    // Verrou sur l'équipage, même si deux opérateurs travaillent sur deux SOS différents.
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @org.springframework.data.jpa.repository.Query("select t from Team t where t.id=?1")
    Optional<Team> reserve(long id);
}
