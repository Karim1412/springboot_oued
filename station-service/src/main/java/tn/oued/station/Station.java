package tn.oued.station;

import jakarta.persistence.*;
import org.springframework.data.jpa.repository.JpaRepository;
import tn.oued.contracts.Events.StationView;

@Entity
@Table(name = "stations")
class Station {

    @Id
    String code;

    String name, town;
    double lat, lon;
    int watchCm, alertCm, criticalCm;

    @Version
    long version;

    StationView view() {
        return new StationView(code, name, town, lat, lon, watchCm, alertCm, criticalCm, version);
    }
}

interface Stations extends JpaRepository<Station, String> {}
