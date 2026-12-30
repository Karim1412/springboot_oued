package tn.oued.monitoring;

import static org.junit.jupiter.api.Assertions.*;

import org.junit.jupiter.api.Test;
import tn.oued.contracts.Events.StationView;

class FloodExerciseTest {

    @Test
    void crossesEachConfiguredLimit() {
        var site = new StationView("LAB", "Pont", "Sousse", 35.8, 10.5, 76, 119, 171, 0);
        var events = FloodExercise.stages(site);
        assertEquals(7, events.size());
        assertEquals(76., events.get(2).level());
        assertEquals(119., events.get(4).level());
        assertTrue(events.getLast().level() > 171);
        for (int i = 1; i < events.size(); i++) assertTrue(events.get(i).level() > events.get(i - 1).level());
    }
}
