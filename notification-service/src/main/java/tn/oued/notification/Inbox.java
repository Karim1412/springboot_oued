package tn.oued.notification;

import java.util.*;
import org.springframework.amqp.core.Message;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import tn.oued.contracts.Events.Notice;
import tn.oued.messaging.BrokerTopology;
import tools.jackson.databind.ObjectMapper;

@RestController
class Inbox {

    private final Bulletins bulletins;
    private final JdbcTemplate db;
    private final ObjectMapper mapper;

    Inbox(Bulletins bulletins, JdbcTemplate db, ObjectMapper mapper) {
        this.bulletins = bulletins;
        this.db = db;
        this.mapper = mapper;
    }

    @RabbitListener(queues = BrokerTopology.INBOX)
    @Transactional
    public void deliver(Message message) {
        UUID id = UUID.fromString(message.getMessageProperties().getMessageId());
        if (bulletins.existsById(id)) return;
        var n = mapper.readValue(message.getBody(), Notice.class);
        var b = new Bulletin();
        b.id = id;
        b.code = n.code();
        b.audience = n.audience();
        b.kind = n.kind();
        b.detail = n.detail();
        b.created = n.at();
        bulletins.save(b);
    }

    private List<Bulletin> visible(Jwt jwt) {
        var groups = new ArrayList<>(List.of(jwt.getSubject(), "ALL"));
        if ("PROTECTION".equals(jwt.getClaimAsString("scope"))) groups.add("STAFF");
        return bulletins.findTop100ByAudienceInOrderByCreatedDesc(groups);
    }

    @GetMapping("/notifications")
    List<Bulletin.View> list(@AuthenticationPrincipal Jwt user) {
        var seen = new HashSet<>(
            db.queryForList("select bulletin from receipts where reader=?", UUID.class, user.getSubject())
        );
        return visible(user)
            .stream()
            .map(b -> b.view(seen.contains(b.id)))
            .toList();
    }

    // On acquitte les identifiants effectivement affichés. Une nouvelle alerte reçue entre-temps reste non lue.
    @PutMapping("/notifications/read")
    @Transactional
    public void read(@AuthenticationPrincipal Jwt user, @RequestBody Set<UUID> ids) {
        for (var b : visible(user))
            if (ids.contains(b.id)) db.update(
                "merge into receipts(reader,bulletin) key(reader,bulletin) values(?,?)",
                user.getSubject(),
                b.id
            );
    }
}
