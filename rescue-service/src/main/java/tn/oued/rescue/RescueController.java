package tn.oued.rescue;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import tn.oued.client.StationClient;

@RestController
class RescueController {

    private final StationClient stations;
    private final Teams teams;
    private final Requests requests;
    private final Dispatch dispatch;

    RescueController(StationClient stations, Teams teams, Requests requests, Dispatch dispatch) {
        this.stations = stations;
        this.teams = teams;
        this.requests = requests;
        this.dispatch = dispatch;
    }

    record Call(
        @NotBlank String code,
        @Min(1) @Max(200) int people,
        @NotNull @Size(max = 320) String note,
        @DecimalMin("-90") @DecimalMax("90") Double lat,
        @DecimalMin("-180") @DecimalMax("180") Double lon
    ) {}

    @PostMapping("/sos")
    @PreAuthorize("hasAuthority('SCOPE_TRAVELER')")
    Distress.View open(@AuthenticationPrincipal Jwt user, @RequestBody @Valid Call call) {
        // L'identité vient exclusivement du jeton et la station du registre de référence.
        var site = stations.get(call.code());
        return dispatch.open(user.getSubject(), site.code(), call);
    }

    record Action(@NotBlank @Pattern(regexp = "EN_ROUTE|ON_SITE|RESOLVED|CANCELLED") String state, Long team) {}

    @PutMapping("/sos/{id}")
    @PreAuthorize("hasAnyAuthority('SCOPE_PROTECTION','SCOPE_TRAVELER')")
    Distress.View action(
        @PathVariable long id,
        @AuthenticationPrincipal Jwt user,
        @Valid @RequestBody Action action
    ) {
        return dispatch.change(id, action, user.getSubject(), "PROTECTION".equals(user.getClaimAsString("scope")));
    }

    @GetMapping("/sos")
    List<Distress.View> list(@AuthenticationPrincipal Jwt user) {
        if (!"PROTECTION".equals(user.getClaimAsString("scope"))) return requests
            .findTop60ByOwnerOrderByIdDesc(user.getSubject())
            .stream()
            .map(Distress::view)
            .toList();
        return requests.forDispatch().stream().map(Distress::view).toList();
    }

    @GetMapping("/teams")
    @PreAuthorize("hasAuthority('SCOPE_PROTECTION')")
    List<Team.View> team() {
        return teams.findAll().stream().map(Team::view).toList();
    }
}
