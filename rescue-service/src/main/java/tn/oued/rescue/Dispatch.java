package tn.oued.rescue;

import static org.springframework.http.HttpStatus.*;

import java.time.Instant;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import tn.oued.contracts.Events.Notice;
import tn.oued.messaging.*;

@Service
class Dispatch {

    private final Teams teams;
    private final Requests requests;
    private final EventStore events;

    Dispatch(Teams teams, Requests requests, EventStore events) {
        this.teams = teams;
        this.requests = requests;
        this.events = events;
    }

    @Transactional
    Distress.View open(String owner, String code, RescueController.Call call) {
        if ((call.lat() == null) != (call.lon() == null)) throw new ResponseStatusException(
            BAD_REQUEST,
            "Position incomplète"
        );
        var d = new Distress();
        d.owner = owner;
        d.activeOwner = owner;
        d.code = code;
        d.people = call.people();
        d.note = call.note().strip();
        d.created = Instant.now();
        d.state = "REQUESTED";
        d.lat = call.lat();
        d.lon = call.lon();
        // La colonne active_owner, unique et nullable, protège aussi contre le double clic simultané.
        requests.save(d);
        return announce(d);
    }

    @Transactional
    Distress.View change(long id, RescueController.Action action, String caller, boolean officer) {
        var d = requests.findById(id).orElseThrow(() -> new ResponseStatusException(NOT_FOUND));
        if ("CANCELLED".equals(action.state())) {
            if (officer || !d.owner.equals(caller)) throw new ResponseStatusException(FORBIDDEN);
        } else if (!officer) throw new ResponseStatusException(FORBIDDEN);
        if ("EN_ROUTE".equals(action.state())) {
            if (action.team() == null) throw new ResponseStatusException(BAD_REQUEST, "Équipe requise");
            var t = teams.reserve(action.team()).orElseThrow(() -> new ResponseStatusException(NOT_FOUND));
            if (t.busy) throw new ResponseStatusException(CONFLICT, "Équipe déjà mobilisée");
            t.busy = true;
            d.team = t;
        }
        d.advance(action.state(), Instant.now());
        return announce(d);
    }

    private Distress.View announce(Distress d) {
        // Les coordonnées et les précisions personnelles ne transitent jamais par les files.
        for (String recipient : new String[] { d.owner, "STAFF" })
            events.append(
                BrokerTopology.NOTICE,
                new Notice(d.state, d.code, recipient, String.valueOf(d.id), Instant.now())
            );
        return d.view();
    }
}
