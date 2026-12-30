package tn.oued.monitoring;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.*;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import tn.oued.client.StationClient;

@RestController
class MonitoringController {

    private final StationClient stations;
    private final Samples samples;
    private final Recorder recorder;
    private volatile boolean initialized;
    private final FloodExercise exercise;

    MonitoringController(StationClient stations, Samples samples, Recorder recorder, FloodExercise exercise) {
        this.exercise = exercise;
        this.stations = stations;
        this.samples = samples;
        this.recorder = recorder;
    }

    // Le registre Eureka peut être vide pendant les premières secondes.
    @Scheduled(initialDelay = 4500, fixedDelay = 3500)
    void seed() {
        if (initialized) return;
        try {
            stations.all().forEach(recorder::initialize);
            initialized = true;
        } catch (org.springframework.web.server.ResponseStatusException | feign.FeignException e) {
            org.slf4j.LoggerFactory.getLogger(getClass()).debug("En attente de Station", e);
        }
    }

    @GetMapping("/samples")
    List<Sample.View> history(@RequestParam(required = false) String code) {
        if (code != null) return samples.findTop36ByCodeOrderByIdDesc(code).stream().map(Sample::view).toList();
        return samples.findRecent().stream().map(Sample::view).toList();
    }

    record Input(
        @NotBlank String code,
        @NotNull @DecimalMin("0") @DecimalMax("1200") Double level,
        @DecimalMin("0") @DecimalMax("500") Double rain,
        @NotBlank @Pattern(regexp = "DRILL|MARKAZ") String source
    ) {}

    @PostMapping("/samples")
    @PreAuthorize("hasAuthority('SCOPE_ADMIN')")
    Sample.View record(@Valid @RequestBody Input input) {
        var site = stations.get(input.code());
        if (
            "MARKAZ".equals(input.source()) && input.rain() != null
        ) throw new org.springframework.web.server.ResponseStatusException(
            org.springframework.http.HttpStatus.BAD_REQUEST,
            "La passerelle ne fournit pas de pluie calibrée"
        );
        return exercise.override(site, input.level(), input.rain(), input.source());
    }

    @GetMapping("/exercises")
    @PreAuthorize("hasAuthority('SCOPE_ADMIN')")
    List<FloodExercise.Progress> exercises() {
        return exercise.status();
    }

    @DeleteMapping("/exercises/{code}")
    @PreAuthorize("hasAuthority('SCOPE_ADMIN')")
    void stop(@PathVariable String code) {
        exercise.stop(code);
    }

    enum Scenario {
        PROGRESSIVE,
        FLOOD,
        ALERT,
        WATCH,
        CLEAR,
    }

    @PostMapping("/simulate/{code}/{scenario}")
    @PreAuthorize("hasAuthority('SCOPE_ADMIN')")
    Sample.View simulate(@PathVariable String code, @PathVariable Scenario scenario) {
        var site = stations.get(code);
        return switch (scenario) {
            case PROGRESSIVE -> exercise.start(site);
            case FLOOD -> exercise.override(site, site.criticalCm() + 18, 42.6, "DRILL");
            case ALERT -> exercise.override(site, (site.alertCm() + site.criticalCm()) / 2.0, 29.5, "DRILL");
            case WATCH -> exercise.override(site, (site.watchCm() + site.alertCm()) / 2.0, 14.8, "DRILL");
            case CLEAR -> exercise.override(site, Math.round(site.watchCm() * .62), 1.2, "DRILL");
        };
    }
}
