package tn.oued.messaging;

import java.nio.charset.StandardCharsets;
import java.util.UUID;
import java.util.concurrent.TimeUnit;
import org.slf4j.*;
import org.springframework.amqp.core.*;
import org.springframework.amqp.rabbit.connection.CorrelationData;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.transaction.annotation.*;
import tools.jackson.databind.ObjectMapper;

/** L'enregistrement de l'événement partage la transaction de la décision métier. */
public class EventStore {

    private static final Logger log = LoggerFactory.getLogger(EventStore.class);
    private final JdbcTemplate db;
    private final RabbitTemplate rabbit;
    private final ObjectMapper mapper;

    public EventStore(JdbcTemplate db, RabbitTemplate rabbit, ObjectMapper mapper) {
        this.db = db;
        this.rabbit = rabbit;
        this.mapper = mapper;
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public void append(String key, Object body) {
        // Un même incident peut donner lieu à deux publications dans le même service.
        // Son identifiant reste dans le corps. Chaque envoi dispose de sa propre clé stable.
        UUID id = UUID.randomUUID();
        db.update("insert into outbox(id,route,payload) values(?,?,?)", id, key, mapper.writeValueAsString(body));
    }

    // Une interruption après confirmation peut occasionner une nouvelle livraison.
    // Le destinataire identifie le doublon grâce à la même clé UUID.
    @Scheduled(fixedDelay = 800, initialDelay = 2000)
    public void publish() {
        record Pending(UUID id, String route, String body) {}
        var batch = db.query("select * from outbox where sent is null order by seq limit 25", (rs, n) ->
            new Pending(rs.getObject("id", UUID.class), rs.getString("route"), rs.getString("payload"))
        );
        for (Pending e : batch) {
            try {
                var confirmation = new CorrelationData(e.id().toString());
                var message = MessageBuilder.withBody(e.body().getBytes(StandardCharsets.UTF_8))
                    .setContentType(MessageProperties.CONTENT_TYPE_JSON)
                    .setMessageId(e.id().toString())
                    .setDeliveryMode(MessageDeliveryMode.PERSISTENT)
                    .build();
                rabbit.send(BrokerTopology.EXCHANGE, e.route(), message, confirmation);
                if (
                    !confirmation.getFuture().get(5, TimeUnit.SECONDS).ack() || confirmation.getReturned() != null
                ) return;
                db.update("update outbox set sent=current_timestamp where id=?", e.id());
            } catch (InterruptedException ex) {
                Thread.currentThread().interrupt();
                return;
            } catch (Exception ex) {
                log.warn("Publication différée de {} : {}", e.id(), ex.getMessage());
                return;
            }
        }
    }
}
