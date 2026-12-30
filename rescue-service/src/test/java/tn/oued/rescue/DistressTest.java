package tn.oued.rescue;

import static org.junit.jupiter.api.Assertions.*;

import java.time.Instant;
import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

class DistressTest {

    @Test
    void cannotSkipArrival() {
        var d = new Distress();
        d.state = "EN_ROUTE";
        assertThrows(ResponseStatusException.class, () -> d.advance("RESOLVED", Instant.now()));
    }

    @Test
    void resolutionFreesTeamAndPassenger() {
        var d = new Distress();
        d.state = "ON_SITE";
        d.activeOwner = "a";
        d.team = new Team();
        d.team.busy = true;
        d.advance("RESOLVED", Instant.now());
        assertFalse(d.team.busy);
        assertNull(d.activeOwner);
    }
}
