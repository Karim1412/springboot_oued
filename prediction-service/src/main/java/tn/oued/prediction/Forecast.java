package tn.oued.prediction;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.List;
import org.springframework.data.jpa.repository.*;

@Entity
@Table(name = "forecasts")
class Forecast {

    @Id
    Long sample;

    String code, risk, source;
    Instant observed;
    Double nextRain;
    double levelCm;

    record View(long sample, String code, String risk, String source, Instant at, double level, Double nextRain) {}

    View view() {
        return new View(sample, code, risk, source, observed, levelCm, nextRain);
    }
}

interface Forecasts extends JpaRepository<Forecast, Long> {
    @org.springframework.data.jpa.repository.Query(
        value = "select * from forecasts where sample in (select max(sample) from forecasts group by code)",
        nativeQuery = true
    )
    List<Forecast> latest();
}
