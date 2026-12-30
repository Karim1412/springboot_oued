package tn.oued.prediction;

import static org.junit.jupiter.api.Assertions.*;

import java.time.Instant;
import java.util.List;
import org.junit.jupiter.api.Test;
import tn.oued.contracts.Events.*;

class RiskTest {

    private static final StationView site = new StationView(
        "HAM",
        "Hamdoun",
        "Sousse",
        35.8,
        10.6,
        100,
        150,
        200,
        0
    );

    @Test
    void inclusiveThresholds() {
        assertEquals("NORMAL", AssessmentService.classify(99.9, site));
        assertEquals("WATCH", AssessmentService.classify(100, site));
        assertEquals("ALERT", AssessmentService.classify(150, site));
        assertEquals("CRITICAL", AssessmentService.classify(200, site));
    }

    Measurement example(String source) {
        return new Measurement(1, site, Instant.EPOCH, source, 113, 15., List.of(15., 13., 10., 5.));
    }

    @Test
    void refusesHardwarePrediction() {
        assertNull(RainAnalogues.forecast(example("MARKAZ")));
    }

    @Test
    void reproducibleSimulation() {
        Double a = RainAnalogues.forecast(example("DRILL"));
        assertTrue(a > 0 && a < 70);
        assertEquals(a, RainAnalogues.forecast(example("DRILL")));
    }
}
