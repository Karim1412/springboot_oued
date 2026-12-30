package tn.oued.notification;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Import;
import org.springframework.scheduling.annotation.EnableScheduling;
import tn.oued.messaging.BrokerTopology;
import tn.oued.security.ApiSecurity;

@SpringBootApplication
@EnableScheduling
@Import({ ApiSecurity.class, BrokerTopology.class })
public class NotificationApplication {

    public static void main(String[] args) {
        SpringApplication.run(NotificationApplication.class, args);
    }
}
