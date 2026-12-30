package tn.oued.prediction;

import java.util.*;
import tn.oued.contracts.Events.Measurement;

/**
 * Régression par analogues réservée au simulateur. On génère des épisodes à pas de
 * cinq minutes avec des pics décalés, puis on conserve les quatre dernières intensités
 * et, séparément, la moyenne des six suivantes. La cible ne participe pas à la distance.
 */
final class RainAnalogues {

    private RainAnalogues() {}

    record Episode(double[] history, double target) {}

    record Neighbour(double distance, double target) {}

    private static final List<Episode> episodes = build();

    private static List<Episode> build() {
        var rng = new Random(81742);
        List<Episode> rows = new ArrayList<>();
        for (int i = 0; i < 4000; i++) {
            double center = 12 * rng.nextDouble() - 5,
                width = 1.5 + 5 * rng.nextDouble(),
                peak = 65 * Math.pow(rng.nextDouble(), 1.5);
            double[] x = new double[4];
            double sum = 0;
            for (int k = -3; k <= 6; k++) {
                double r =
                    peak * Math.exp(-.5 * Math.pow((k - center) / width, 2)) * (.85 + .3 * rng.nextDouble());
                if (k <= 0) x[-k] = r;
                else sum += r;
            }
            rows.add(new Episode(x, sum / 6));
        }
        return List.copyOf(rows);
    }

    static Double forecast(Measurement m) {
        // Une plaque humide ne donne aucune intensité en mm/h.
        if (!m.source().equals("DRILL") || m.recentRain().size() != 4 || m.rain() > 65) return null;
        var best = new PriorityQueue<Neighbour>(Comparator.comparingDouble(Neighbour::distance).reversed());
        for (Episode e : episodes) {
            double distance = 0;
            for (int j = 0; j < 4; j++) distance += (4 - j) * Math.pow(e.history()[j] - m.recentRain().get(j), 2);
            best.add(new Neighbour(distance, e.target()));
            if (best.size() > 24) best.poll();
        }
        double sum = 0,
            weights = 0;
        for (var n : best) {
            double w = 1 / (1 + n.distance());
            sum += w * n.target();
            weights += w;
        }
        return Math.round((10 * sum) / weights) / 10.0;
    }
}
