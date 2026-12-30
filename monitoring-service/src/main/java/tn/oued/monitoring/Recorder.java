package tn.oued.monitoring;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tn.oued.contracts.Events.*;
import tn.oued.messaging.*;

@Service
class Recorder {

    private final Samples samples;
    private final EventStore events;

    Recorder(Samples samples, EventStore events) {
        this.samples = samples;
        this.events = events;
    }

    // La courbe de départ couvre près de trois heures. Aucune valeur fictive n'est envoyée au matériel.
    @Transactional
    public void initialize(StationView site) {
        if (samples.existsByCode(site.code())) return;
        int cm = switch (site.code()) {
            case "HAM" -> 124;
            case "MEL" -> 78;
            case "MAS" -> 37;
            case "KBI" -> 61;
            case "KAN" -> 54;
            default -> -1;
        };
        if (cm < 0) return;
        Instant now = Instant.now();
        for (int t = 35; t > 0; t--) {
            double depth =
                cm * (1 - .015 * t) +
                5 * Math.sin(t * .59) +
                2 * Math.sin(2 * t) -
                11 * Math.exp(-Math.pow(t - 9, 2) / 16);
            double rain = round((cm / 10.0) * (.8 + .35 * Math.cos(.37 * t)));
            samples.save(
                new Sample(site.code(), now.minus(5L * t, ChronoUnit.MINUTES), round(depth), rain, "DRILL")
            );
        }
        recordReading(site, cm, round(cm * .115), "DRILL");
    }

    private static double round(double v) {
        return Math.round(v * 10) / 10.0;
    }

    @Transactional
    public Sample.View recordReading(StationView site, double level, Double rain, String source) {
        var s = samples.save(new Sample(site.code(), Instant.now(), level, rain, source));
        // Le message emporte les seuils utilisés au moment du relevé. Un rejeu reste déterministe.
        var series = samples
            .findTop36ByCodeOrderByIdDesc(site.code())
            .stream()
            .takeWhile(x -> x.source.equals(source) && x.rain != null)
            .limit(4)
            .map(x -> x.rain)
            .toList();
        events.append(BrokerTopology.SAMPLE, new Measurement(s.id, site, s.taken, source, level, rain, series));
        return s.view();
    }
}
