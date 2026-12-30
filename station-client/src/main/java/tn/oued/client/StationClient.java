package tn.oued.client;

import java.util.List;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.*;
import tn.oued.contracts.Events.StationView;

@FeignClient(name = "station-service", configuration = ServiceCredentials.class)
public interface StationClient {
    @GetMapping("/internal/stations/{code}")
    StationView get(@PathVariable("code") String code);

    @GetMapping("/internal/stations")
    List<StationView> all();
}
