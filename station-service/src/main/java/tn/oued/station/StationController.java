package tn.oued.station;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import tn.oued.contracts.Events.StationView;

@RestController
class StationController {

    private final Stations stations;

    StationController(Stations stations) {
        this.stations = stations;
    }

    @GetMapping({ "/stations", "/internal/stations" })
    List<StationView> list() {
        return stations
            .findAll(org.springframework.data.domain.Sort.by("code"))
            .stream()
            .map(Station::view)
            .toList();
    }

    @GetMapping("/internal/stations/{code}")
    StationView get(@PathVariable String code) {
        return find(code).view();
    }

    private Station find(String code) {
        return stations
            .findById(code)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Station inconnue"));
    }

    record Location(
        @NotBlank @Pattern(regexp = "[A-Z]{3,6}") String code,
        @NotBlank @Size(max = 45) String name,
        @NotBlank @Size(max = 40) String town,
        @DecimalMin("35.755") @DecimalMax("35.915") double lat,
        @DecimalMin("10.45") @DecimalMax("10.64") double lon
    ) {}

    @PostMapping("/stations")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAuthority('SCOPE_ADMIN')")
    @Transactional
    StationView add(@Valid @RequestBody Location l) {
        if (stations.existsById(l.code())) throw new ResponseStatusException(
            HttpStatus.CONFLICT,
            "Code déjà utilisé"
        );
        Station s = new Station();
        s.code = l.code();
        s.name = l.name().strip();
        s.town = l.town().strip();
        s.lat = l.lat();
        s.lon = l.lon();
        s.watchCm = 100;
        s.alertCm = 150;
        s.criticalCm = 200;
        return stations.saveAndFlush(s).view();
    }

    record Limits(@Min(20) int watchCm, int alertCm, @Max(500) int criticalCm, @NotNull Long version) {}

    // Une seconde fenêtre d'administration ne doit pas écraser des seuils plus récents.
    @PutMapping("/stations/{code}/limits")
    @PreAuthorize("hasAuthority('SCOPE_ADMIN')")
    @Transactional
    StationView change(@PathVariable String code, @Valid @RequestBody Limits limits) {
        var s = find(code);
        if (limits.version() != s.version) throw new ResponseStatusException(
            HttpStatus.CONFLICT,
            "Actualisez les seuils"
        );
        if (
            limits.watchCm() >= limits.alertCm() || limits.alertCm() >= limits.criticalCm()
        ) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Seuils croissants requis");
        s.watchCm = limits.watchCm();
        s.alertCm = limits.alertCm();
        s.criticalCm = limits.criticalCm();
        stations.flush();
        return s.view();
    }
}
