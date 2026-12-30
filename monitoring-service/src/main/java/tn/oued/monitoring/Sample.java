package tn.oued.monitoring;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

@Entity
@Table(name = "samples")
class Sample {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    Long id;

    String code, source;
    Instant taken;
    double levelCm;
    Double rain;

    protected Sample() {}

    Sample(String code, Instant at, double cm, Double rain, String source) {
        this.code = code;
        this.taken = at;
        this.levelCm = cm;
        this.rain = rain;
        this.source = source;
    }

    record View(long id, String code, Instant at, double level, Double rain, String source) {}

    View view() {
        return new View(id, code, taken, levelCm, rain, source);
    }
}

interface Samples extends JpaRepository<Sample, Long> {
    @org.springframework.data.jpa.repository.Query(
        value = "select * from samples qualify row_number() over (partition by code order by id desc)<=36 order by id desc",
        nativeQuery = true
    )
    List<Sample> findRecent();

    List<Sample> findTop36ByCodeOrderByIdDesc(String code);
    boolean existsByCode(String code);
}
