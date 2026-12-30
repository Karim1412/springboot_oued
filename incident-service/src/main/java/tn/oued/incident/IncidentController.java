package tn.oued.incident;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import tn.oued.client.StationClient;

@RestController
class IncidentController {

    private final StationClient stations;
    private final Crossings crossings;
    private final Reports reports;
    private final IncidentService service;

    IncidentController(StationClient stations, Crossings crossings, Reports reports, IncidentService service) {
        this.stations = stations;
        this.crossings = crossings;
        this.reports = reports;
        this.service = service;
    }

    @GetMapping("/incidents")
    List<Crossing.View> list() {
        return crossings.findAll().stream().map(Crossing::view).toList();
    }

    record Decision(
        @NotNull Boolean closed,
        @NotBlank @Size(min = 3, max = 180) String reason,
        @NotNull Long version
    ) {}

    @PutMapping("/incidents/{code}")
    @PreAuthorize("hasAuthority('SCOPE_PROTECTION')")
    Crossing.View decide(@PathVariable String code, @Valid @RequestBody Decision decision) {
        return service.decide(code, decision);
    }

    record Submission(
        @NotBlank String code,
        @NotBlank @Pattern(regexp = "WATER|BLOCKED|DAMAGE|OTHER") String kind,
        @NotBlank @Size(min = 3, max = 320) String note
    ) {}

    @PostMapping("/reports")
    @PreAuthorize("hasAuthority('SCOPE_TRAVELER')")
    Report.View submit(@AuthenticationPrincipal Jwt user, @RequestBody @Valid Submission input) {
        return service.submit(stations.get(input.code()).code(), user.getSubject(), input);
    }

    @GetMapping("/reports")
    List<Report.View> reports(@AuthenticationPrincipal Jwt user) {
        if ("PROTECTION".equals(user.getClaimAsString("scope"))) {
            return reports.forReview().stream().map(Report::view).toList();
        }
        return reports.findTop100ByAuthorOrderByIdDesc(user.getSubject()).stream().map(Report::view).toList();
    }

    record Review(@NotNull Boolean accepted) {}

    @PutMapping("/reports/{id}")
    @PreAuthorize("hasAuthority('SCOPE_PROTECTION')")
    Report.View review(
        @PathVariable long id,
        @AuthenticationPrincipal Jwt user,
        @Valid @RequestBody Review review
    ) {
        return service.review(id, user.getSubject(), review.accepted());
    }
}
