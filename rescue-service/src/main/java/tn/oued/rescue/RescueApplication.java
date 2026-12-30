package tn.oued.rescue;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.openfeign.EnableFeignClients;
import org.springframework.context.annotation.Import;
import org.springframework.scheduling.annotation.EnableScheduling;
import tn.oued.messaging.BrokerTopology;
import tn.oued.security.ApiSecurity;

@SpringBootApplication
@EnableFeignClients(clients = tn.oued.client.StationClient.class)
@EnableScheduling
@Import({ ApiSecurity.class, BrokerTopology.class })
public class RescueApplication {

    public static void main(String[] args) {
        SpringApplication.run(RescueApplication.class, args);
    }
}
