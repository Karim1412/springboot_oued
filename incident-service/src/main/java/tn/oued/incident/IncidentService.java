package tn.oued.incident;

import static org.springframework.http.HttpStatus.*;

import java.time.Instant;
import org.springframework.amqp.core.Message;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import tn.oued.contracts.Events.*;
import tn.oued.messaging.*;
import tools.jackson.databind.ObjectMapper;

@Service
class IncidentService {

    private final Crossings crossings;
    private final Reports reports;
    private final ObjectMapper mapper;
    private final EventStore events;

    IncidentService(Crossings crossings, Reports reports, ObjectMapper mapper, EventStore events) {
        this.crossings = crossings;
        this.reports = reports;
        this.mapper = mapper;
        this.events = events;
    }

    void notify(String kind, String code, String audience, String detail) {
        events.append(BrokerTopology.NOTICE, new Notice(kind, code, audience, detail, Instant.now()));
    }

    @RabbitListener(queues = BrokerTopology.INCIDENTS)
    @Transactional
    public void assess(Message message) {
        var e = mapper.readValue(message.getBody(), Assessment.class);
        var c = crossings.findById(e.code()).orElseGet(Crossing::new);
        // La séquence de Monitoring évite les retours en arrière lors d'une relivraison.
        if (!c.accepts(e.sample())) return;
        boolean changed = !e.risk().equals(c.risk) && (c.risk != null || !"NORMAL".equals(e.risk()));
        c.code = e.code();
        c.sample = e.sample();
        c.risk = e.risk();
        c.source = e.source();
        c.observed = e.at();
        crossings.save(c);
        if (changed) notify("RISK", c.code, "ALL", c.risk);
    }

    @Transactional
    Crossing.View decide(String code, IncidentController.Decision d) {
        var c = crossings.findById(code).orElseThrow(() -> new ResponseStatusException(NOT_FOUND));
        if (d.version() != c.version.longValue() || c.closed == d.closed()) throw new ResponseStatusException(
            CONFLICT,
            "Décision obsolète"
        );
        if (!d.closed() && !c.mayReopen()) throw new ResponseStatusException(
            CONFLICT,
            "Le niveau reste supérieur ou égal au seuil de vigilance."
        );
        c.closed = d.closed();
        c.reason = d.reason().strip();
        c.decided = Instant.now();
        notify(c.closed ? "CLOSED" : "REOPENED", code, "ALL", c.reason);
        crossings.flush();
        return c.view();
    }

    @Transactional
    Report.View submit(String code, String author, IncidentController.Submission input) {
        Report r = new Report();
        r.code = code;
        r.author = author;
        r.kind = input.kind();
        r.note = input.note().strip();
        r.state = "PENDING";
        r.created = Instant.now();
        reports.save(r);
        notify("REPORT", code, "STAFF", r.kind);
        return r.view();
    }

    @Transactional
    Report.View review(long id, String reviewer, boolean accepted) {
        var r = reports.findById(id).orElseThrow(() -> new ResponseStatusException(NOT_FOUND));
        if (!r.state.equals("PENDING")) throw new ResponseStatusException(CONFLICT, "Signalement déjà traité");
        r.state = accepted ? "VERIFIED" : "DISMISSED";
        r.reviewer = reviewer;
        r.reviewed = Instant.now();
        notify(r.state, r.code, r.author, r.kind);
        // Le texte libre et le nom du déclarant ne figurent jamais dans le bulletin public.
        if (accepted) notify("BULLETIN", r.code, "ALL", r.kind);
        return r.view();
    }
}
