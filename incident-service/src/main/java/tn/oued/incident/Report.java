package tn.oued.incident;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

@Entity
@Table(name = "reports")
class Report {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    Long id;

    String code, author, kind, note, state, reviewer;
    Instant created, reviewed;

    @Version
    long version;

    record View(long id, String code, String kind, String note, Instant created, String state, Instant reviewed) {}

    View view() {
        return new View(id, code, kind, note, created, state, reviewed);
    }
}

interface Reports extends JpaRepository<Report, Long> {
    List<Report> findTop100ByAuthorOrderByIdDesc(String author);

    // Les signalements venus du terrain restent visibles tant qu'ils attendent une décision.
    @org.springframework.data.jpa.repository.Query(
        value = """
        select * from reports
        where state='PENDING' or id in (select id from reports order by id desc limit 100)
        order by case when state='PENDING' then 0 else 1 end, id desc
        """,
        nativeQuery = true
    )
    List<Report> forReview();
}
