package tn.oued.incident;

import static org.junit.jupiter.api.Assertions.*;

import org.junit.jupiter.api.Test;

class CrossingTest {

    @Test
    void ignoreDuplicateAndOldSample() {
        Crossing c = new Crossing();
        c.sample = 6;
        assertFalse(c.accepts(6));
        assertFalse(c.accepts(5));
        assertTrue(c.accepts(7));
    }

    @Test
    void noImplicitReopening() {
        Crossing c = new Crossing();
        c.closed = true;
        c.risk = "WATCH";
        assertFalse(c.mayReopen());
        c.risk = "NORMAL";
        assertTrue(c.mayReopen());
        assertTrue(c.closed);
    }
}
