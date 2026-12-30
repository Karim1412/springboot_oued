package tn.oued.contracts;

import java.time.Instant;
import java.util.List;

// Contrats échangés sur le réseau. Aucune entité JPA n'est partagée entre bases.
public final class Events {

    private Events() {}

    public record StationView(
        String code,
        String name,
        String town,
        double lat,
        double lon,
        int watchCm,
        int alertCm,
        int criticalCm,
        long version
    ) {}

    public record Measurement(
        long id,
        StationView station,
        Instant at,
        String source,
        double level,
        Double rain,
        List<Double> recentRain
    ) {}

    public record Assessment(long sample, String code, String risk, Instant at, String source, double level) {}

    // audience vaut ALL, STAFF ou le courriel du seul destinataire.
    public record Notice(String kind, String code, String audience, String detail, Instant at) {}
}
