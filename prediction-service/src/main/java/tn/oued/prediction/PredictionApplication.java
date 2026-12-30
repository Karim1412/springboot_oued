package tn.oued.prediction;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Import;
import org.springframework.scheduling.annotation.EnableScheduling;
import tn.oued.messaging.BrokerTopology;
import tn.oued.security.ApiSecurity;

@SpringBootApplication
@EnableScheduling
@Import({ ApiSecurity.class, BrokerTopology.class })
public class PredictionApplication {

    public static void main(String[] args) {
        SpringApplication.run(PredictionApplication.class, args);
    }
}
