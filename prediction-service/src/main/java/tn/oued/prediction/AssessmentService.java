package tn.oued.prediction;

import java.util.*;
import org.springframework.amqp.core.Message;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import tn.oued.contracts.Events.*;
import tn.oued.messaging.*;
import tools.jackson.databind.ObjectMapper;

@RestController
class AssessmentService {

    private final Forecasts forecasts;
    private final EventStore events;
    private final ObjectMapper mapper;

    AssessmentService(Forecasts forecasts, EventStore events, ObjectMapper mapper) {
        this.forecasts = forecasts;
        this.events = events;
        this.mapper = mapper;
    }

    // Une hauteur observée déclenche le changement de niveau. L'estimation de pluie ne décide jamais d'une fermeture.
    static String classify(double level, StationView site) {
        if (level >= site.criticalCm()) return "CRITICAL";
        if (level >= site.alertCm()) return "ALERT";
        if (level >= site.watchCm()) return "WATCH";
        return "NORMAL";
    }

    @RabbitListener(queues = BrokerTopology.PREDICT)
    @Transactional
    public void assess(Message message) {
        var m = mapper.readValue(message.getBody(), Measurement.class);
        if (forecasts.existsById(m.id())) return;
        Forecast f = new Forecast();
        f.sample = m.id();
        f.code = m.station().code();
        f.observed = m.at();
        f.source = m.source();
        f.levelCm = m.level();
        f.risk = classify(f.levelCm, m.station());
        f.nextRain = RainAnalogues.forecast(m);
        forecasts.save(f);
        events.append(
            BrokerTopology.RISK,
            new Assessment(f.sample, f.code, f.risk, f.observed, f.source, f.levelCm)
        );
    }

    @GetMapping("/forecasts")
    List<Forecast.View> latest() {
        return forecasts.latest().stream().map(Forecast::view).toList();
    }
}
