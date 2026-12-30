package tn.oued.gateway;

import java.time.Instant;
import java.util.*;
import java.util.concurrent.LinkedBlockingDeque;
import org.springframework.cloud.client.discovery.DiscoveryClient;
import org.springframework.cloud.gateway.filter.*;
import org.springframework.cloud.gateway.route.RouteLocator;
import org.springframework.context.annotation.Bean;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Mono;
import reactor.core.scheduler.Schedulers;

@RestController
class Operations {

    record Call(Instant time, String method, String path, int status, long millis) {}

    record State(List<String> registered, List<String> routes, List<Call> calls) {}

    private final LinkedBlockingDeque<Call> calls = new LinkedBlockingDeque<>(60);

    // Ni les en-têtes ni les corps des requêtes ne sont conservés.
    @Bean
    GlobalFilter measurements() {
        return (exchange, chain) -> {
            long start = System.nanoTime();
            return chain.filter(exchange).doFinally(signal -> {
                var request = exchange.getRequest();
                var status = exchange.getResponse().getStatusCode();
                var call = new Call(
                    Instant.now(),
                    request.getMethod().name(),
                    request.getPath().value(),
                    status == null ? 500 : status.value(),
                    (System.nanoTime() - start) / 1_000_000
                );
                synchronized (calls) {
                    if (calls.remainingCapacity() == 0) calls.pollLast();
                    calls.offerFirst(call);
                }
            });
        };
    }

    @GetMapping("/ops/state")
    Mono<State> state() {
        return locator
            .getRoutes()
            .map(route -> route.getUri().toString())
            .sort()
            .collectList()
            .map(routes -> new State(discovery.getServices(), routes, List.copyOf(calls)))
            .subscribeOn(Schedulers.boundedElastic());
    }

    private final DiscoveryClient discovery;
    private final RouteLocator locator;

    Operations(DiscoveryClient discovery, @org.springframework.context.annotation.Lazy RouteLocator locator) {
        this.discovery = discovery;
        this.locator = locator;
    }
}
