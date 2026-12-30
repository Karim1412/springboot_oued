package tn.oued.messaging;

import org.springframework.amqp.core.*;
import org.springframework.context.annotation.*;

@Configuration
@Import(EventStore.class)
public class BrokerTopology {

    public static final String EXCHANGE = "oued.events";
    public static final String SAMPLE = "sample.recorded.v1",
        RISK = "risk.assessed.v1",
        NOTICE = "notice.created.v1";
    public static final String PREDICT = "oued.predict",
        INCIDENTS = "oued.incidents",
        INBOX = "oued.inbox";

    @Bean
    Declarables bindings() {
        var topic = new TopicExchange(EXCHANGE, true, false);
        var dead = new DirectExchange("oued.dead", true, false);
        var failed = QueueBuilder.durable("oued.failed").build();
        var prediction = queue(PREDICT);
        var incidents = queue(INCIDENTS);
        var inbox = queue(INBOX);
        return new Declarables(
            topic,
            dead,
            failed,
            prediction,
            incidents,
            inbox,
            BindingBuilder.bind(prediction).to(topic).with(SAMPLE),
            BindingBuilder.bind(incidents).to(topic).with(RISK),
            BindingBuilder.bind(inbox).to(topic).with(NOTICE),
            BindingBuilder.bind(failed).to(dead).with("failed")
        );
    }

    private Queue queue(String name) {
        return QueueBuilder.durable(name).deadLetterExchange("oued.dead").deadLetterRoutingKey("failed").build();
    }
}
