package tn.oued.rescue;

import static org.springframework.http.HttpStatus.CONFLICT;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.web.server.ResponseStatusException;

@Entity
@Table(name = "distress")
class Distress {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    Long id;

    @Version
    long version;

    String owner, activeOwner, code, note, state;
    int people;
    Double lat, lon;
    Instant created, dispatched, arrived, ended;

    @ManyToOne
    @JoinColumn(name = "team_id")
    Team team;

    void advance(String next, Instant now) {
        // Les dates jalonnent l'intervention. Un équipage reste réservé jusqu'à sa clôture.
        switch (state + "->" + next) {
            case "REQUESTED->EN_ROUTE" -> dispatched = now;
            case "EN_ROUTE->ON_SITE" -> arrived = now;
            case "ON_SITE->RESOLVED" -> {
                ended = now;
                activeOwner = null;
                team.busy = false;
            }
            case "REQUESTED->CANCELLED" -> {
                ended = now;
                activeOwner = null;
            }
            default -> throw new ResponseStatusException(CONFLICT, "Transition impossible");
        }
        state = next;
    }

    record View(
        long id,
        String code,
        String note,
        int people,
        Double lat,
        Double lon,
        String state,
        String team,
        Instant created,
        Instant dispatched,
        Instant arrived,
        Instant ended
    ) {}

    View view() {
        return new View(
            id,
            code,
            note,
            people,
            lat,
            lon,
            state,
            team == null ? null : team.name,
            created,
            dispatched,
            arrived,
            ended
        );
    }
}

interface Requests extends JpaRepository<Distress, Long> {
    List<Distress> findTop60ByOwnerOrderByIdDesc(String owner);

    // Tous les dossiers ouverts restent en tête. Une seule requête évite de fusionner
    // deux instances JPA représentant le même SOS actif dans deux contextes distincts.
    @org.springframework.data.jpa.repository.Query(
        value = """
        select * from distress
        where ended is null or id in (select id from distress order by id desc limit 60)
        order by case when ended is null then 0 else 1 end, id desc
        """,
        nativeQuery = true
    )
    List<Distress> forDispatch();
}
