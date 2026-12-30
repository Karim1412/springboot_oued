package tn.oued.monitoring;

import java.time.Instant;
import java.util.*;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import tn.oued.contracts.Events.StationView;

/**
 * Une simulation accélérée fait avancer six intervalles de cinq minutes en 30 s.
 * Le minuteur reste volontairement local au processus. Les mesures déjà produites
 * survivent au redémarrage mais un exercice interrompu ne redémarre jamais seul.
 */
@Service
class FloodExercise {

    record Progress(String code, int step, int total) {}

    record Run(StationView site, int index, Instant next) {}

    record Stage(double level, double rain) {}

    private final Recorder recorder;
    private final Map<String, Run> active = new HashMap<>();

    FloodExercise(Recorder recorder) {
        this.recorder = recorder;
    }

    static List<Stage> stages(StationView s) {
        double a = s.watchCm(),
            b = s.alertCm(),
            c = s.criticalCm();
        return List.of(
            new Stage(.72 * a, 3),
            new Stage(.92 * a, 8.7),
            new Stage(a, 14.1),
            new Stage((a + b) / 2, 21),
            new Stage(b, 26.5),
            new Stage((b + c) / 2, 33),
            new Stage(c + 18, 42.6)
        );
    }

    synchronized List<Progress> status() {
        return active
            .values()
            .stream()
            .map(v -> new Progress(v.site.code(), v.index, stages(v.site).size()))
            .toList();
    }

    synchronized void stop(String code) {
        active.remove(code);
    }

    synchronized Sample.View start(StationView site) {
        var first = send(site, 0);
        active.put(site.code(), new Run(site, 1, Instant.now().plusSeconds(5)));
        return first;
    }

    // Une injection manuelle ou matérielle annule la séquence de la station concernée.
    synchronized Sample.View override(StationView site, double level, Double rain, String source) {
        active.remove(site.code());
        return recorder.recordReading(site, level, rain, source);
    }

    private Sample.View send(StationView site, int index) {
        var stage = stages(site).get(index);
        return recorder.recordReading(site, Math.round(stage.level * 10) / 10., stage.rain, "DRILL");
    }

    @Scheduled(fixedDelay = 400)
    synchronized void advance() {
        for (var r : List.copyOf(active.values())) {
            if (Instant.now().isBefore(r.next)) continue;
            send(r.site, r.index);
            int next = r.index + 1;
            if (next >= stages(r.site).size()) active.remove(r.site.code());
            else active.put(r.site.code(), new Run(r.site, next, Instant.now().plusSeconds(5)));
        }
    }
}
