import java.io.*;
import java.net.*;
import java.net.http.*;
import java.nio.file.*;
import java.security.SecureRandom;
import java.time.Duration;
import java.util.*;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.TimeUnit;

/**
 * Lanceur en mode source du JDK 21. Un seul build Maven, puis un processus
 * indépendant par JAR. Aucune dépendance à l'indexation de l'IDE.
 */
public class Oued {

    private static final boolean WINDOWS = File.separatorChar == '\\';
    private static final Path ENV = Path.of(".env.oued");
    private static final String LOCAL = "http://127.0.0.1:";
    private static final HttpClient HTTP = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(2)).build();
    private static final SecureRandom RANDOM = new SecureRandom();
    private final Map<String, String> settings = new HashMap<>();
    private volatile boolean stopRequested;
    private final List<Running> running = new CopyOnWriteArrayList<>();

    private record App(String name, int port) {}

    private record Running(App app, Process process) {}

    private static final List<App> SERVERS = List.of(
        new App("config-server", 8888),
        new App("discovery-server", 8761),
        new App("auth-service", 8081),
        new App("station-service", 8082),
        new App("monitoring-service", 8083),
        new App("prediction-service", 8084),
        new App("incident-service", 8085),
        new App("rescue-service", 8086),
        new App("notification-service", 8087),
        new App("gateway", 8080)
    );

    public static void main(String[] args) {
        var oued = new Oued();
        Runtime.getRuntime().addShutdownHook(new Thread(oued::stop));
        try {
            oued.launch(Arrays.asList(args));
        } catch (Exception ex) {
            System.err.println("\nOUED | " + ex.getMessage());
            System.err.println("See README.md and logs/ for diagnostics.");
            System.exit(1);
        }
    }

    private void launch(List<String> options) throws Exception {
        if (Runtime.version().feature() < 21) throw new IOException("Use a JDK 21 or newer.");
        if (Files.notExists(Path.of("pom.xml"))) throw new IOException("Start from the OUED folder.");
        for (String option : options) {
            if (
                !Set.of("--init", "--external", "--no-build", "--stop-broker").contains(option)
            ) throw new IOException("Unknown option: " + option);
        }
        if (options.contains("--stop-broker")) {
            if (Files.exists(ENV)) compose("stop", "rabbit");
            return;
        }
        configure(options.contains("--external"));
        localAccounts();
        if (options.contains("--init")) return;
        Files.createDirectories(Path.of("logs"));
        for (App app : SERVERS) {
            if (listening(app.port())) throw new IOException(
                "Port " + app.port() + " is in use (" + app.name() + ")."
            );
        }
        if (!options.contains("--external")) {
            System.out.println("[1/4] Starting the local RabbitMQ broker...");
            compose("up", "-d", "rabbit");
            int port = Integer.parseInt(settings.get("RABBIT_PORT"));
            for (int t = 0; t < 120 && !listening(port); t++) Thread.sleep(1000);
            if (!listening(port)) {
                compose("logs", "--tail", "30", "rabbit");
                throw new IOException("RabbitMQ not reachable. Check Docker Desktop and port " + port);
            }
        } else System.out.println("[1/4] External RabbitMQ configuration.");
        if (!options.contains("--no-build")) {
            System.out.println("[2/4] Building and testing all modules...");
            var cmd = new ArrayList<String>();
            if (WINDOWS) cmd.addAll(List.of("cmd.exe", "/d", "/c", "mvnw.cmd"));
            else cmd.addAll(List.of("sh", "./mvnw"));
            cmd.addAll(List.of("-B", "-ntp", "clean", "verify"));
            execute(cmd, "Maven build failed. Look for the first ERROR above.");
        } else System.out.println("[2/4] Reusing existing JARs.");
        System.out.println("[3/4] Starting Config and Eureka...");
        for (var app : SERVERS.subList(0, 2)) start(app);
        waitReady(150);
        System.out.println("[4/4] Starting the control center...");
        for (var app : SERVERS.subList(2, SERVERS.size())) start(app);
        waitReady(300);
        waitForDiscovery();
        System.out.println("\nOUED SENTINEL READY   " + LOCAL + "8080/");
        System.out.println(
            "Admin login: admin@oued.tn   Password: see " +
                Path.of(settings.getOrDefault("OUED_DATA", "data"), "COMPTES.txt")
        );
        System.out.println("Keep this window open. Press Enter to stop all ten Java applications.");
        System.out.println("To pause the broker later, use the --stop-broker option.");
        Thread.startVirtualThread(() -> {
            try {
                if (new BufferedReader(new InputStreamReader(System.in)).readLine() != null) stopRequested = true;
            } catch (IOException ignored) {
                /* Ctrl+C reste disponible. */
            }
        });
        while (!stopRequested) {
            ensureAlive();
            Thread.sleep(2000);
        }
    }

    // Les identifiants sont générés une seule fois par copie. Les relances retrouvent les sept bases.
    private void configure(boolean external) throws IOException {
        if (Files.notExists(ENV)) {
            String content =
                "OUED_INSTANCE=" +
                random(6) +
                "\nJWT_SECRET=" +
                random(32) +
                "\nDB_PASSWORD=" +
                random(24) +
                "\nRABBIT_USER=oued\nRABBIT_PORT=27673" +
                "\nRABBIT_PASSWORD=" +
                random(24) +
                "\n";
            Files.writeString(ENV, content, StandardOpenOption.CREATE_NEW);
            if (!WINDOWS) Files.setPosixFilePermissions(
                ENV,
                java.nio.file.attribute.PosixFilePermissions.fromString("rw-------")
            );
            System.out.println("Created private configuration .env.oued");
        }
        for (String line : Files.readAllLines(ENV)) {
            String[] pair = line.split("=", 2);
            if (pair.length == 2 && !line.startsWith("#")) settings.put(pair[0], pair[1]);
        }
        if (external) {
            for (String key : List.of(
                "RABBIT_HOST",
                "RABBIT_PORT",
                "RABBIT_USER",
                "RABBIT_PASSWORD",
                "OUED_DATA"
            )) {
                if (System.getenv(key) != null) settings.put(key, System.getenv(key));
            }
        } else settings.put("RABBIT_HOST", "127.0.0.1");
    }

    private final Map<String, String> accounts = new HashMap<>();

    private void localAccounts() throws IOException {
        var directory = Path.of(settings.getOrDefault("OUED_DATA", "data"));
        Files.createDirectories(directory);
        var file = directory.resolve("COMPTES.txt");
        if (Files.notExists(file)) {
            if (Files.exists(directory.resolve("auth.mv.db"))) throw new IOException(
                "Recover COMPTES.txt from your local backup."
            );
            String data =
                "admin@oued.tn=" +
                random(8) +
                "\nprotection@oued.tn=" +
                random(8) +
                "\nvoyageur@oued.tn=" +
                random(8) +
                "\n";
            Files.writeString(file, data, StandardOpenOption.CREATE_NEW);
            if (!WINDOWS) Files.setPosixFilePermissions(
                file,
                java.nio.file.attribute.PosixFilePermissions.fromString("rw-------")
            );
        }
        var logins = new Properties();
        try (var input = Files.newBufferedReader(file)) {
            logins.load(input);
        }
        accounts.put("ADMIN_PASSWORD", logins.getProperty("admin@oued.tn"));
        accounts.put("PROTECTION_PASSWORD", logins.getProperty("protection@oued.tn"));
        accounts.put("TRAVELER_PASSWORD", logins.getProperty("voyageur@oued.tn"));
        if (
            accounts
                .values()
                .stream()
                .anyMatch(v -> v == null || v.length() < 12)
        ) throw new IOException("Invalid credentials file: " + file);
    }

    private static String random(int count) {
        byte[] raw = new byte[count];
        RANDOM.nextBytes(raw);
        return HexFormat.of().formatHex(raw);
    }

    private void compose(String... args) throws Exception {
        var cmd = new ArrayList<>(
            List.of("docker", "compose", "--env-file", ENV.toString(), "-f", "compose.yaml")
        );
        cmd.addAll(List.of(args));
        execute(cmd, "Docker Compose failed. Check Docker Desktop and ports 27673/27674.");
    }

    private void execute(List<String> args, String message) throws Exception {
        var pb = new ProcessBuilder(args).inheritIO();
        pb.environment().put("JAVA_HOME", System.getProperty("java.home"));
        if (args.getFirst().equals("docker")) pb.environment().putAll(settings);
        if (pb.start().waitFor() != 0) throw new IOException(message);
    }

    private boolean listening(int port) {
        try (Socket socket = new Socket()) {
            socket.connect(new InetSocketAddress("127.0.0.1", port), 500);
            return true;
        } catch (IOException e) {
            return false;
        }
    }

    private void start(App app) throws IOException {
        var jar = Path.of(app.name(), "target", app.name() + ".jar");
        if (Files.notExists(jar)) throw new IOException("Missing " + jar + ". Launch again without --no-build.");
        String java = Path.of(System.getProperty("java.home"), "bin", WINDOWS ? "java.exe" : "java").toString();
        var pb = new ProcessBuilder(
            java,
            "-XX:ActiveProcessorCount=2",
            "-XX:+UseSerialGC",
            "-Xms40m",
            "-Xmx224m",
            "-XX:TieredStopAtLevel=1",
            "-Dserver.address=127.0.0.1",
            "-Duser.timezone=UTC",
            "-jar",
            jar.toString()
        );
        pb.environment().putAll(settings);
        if (app.name().equals("auth-service")) pb.environment().putAll(accounts);
        pb.redirectErrorStream(true);
        pb.redirectOutput(Path.of("logs", app.name() + ".log").toFile());
        running.add(new Running(app, pb.start()));
    }

    private void ensureAlive() throws IOException {
        for (var job : running) {
            if (!job.process().isAlive()) throw new IOException(
                job.app().name() + " stopped. See logs/" + job.app().name() + ".log"
            );
        }
    }

    private boolean ok(HttpRequest request, int expected) throws InterruptedException {
        try {
            return HTTP.send(request, HttpResponse.BodyHandlers.discarding()).statusCode() == expected;
        } catch (IOException e) {
            return false;
        }
    }

    private void waitReady(int seconds) throws Exception {
        var waiting = new ArrayList<>(running.size() == 2 ? running : running.subList(2, running.size()));
        long until = System.nanoTime() + TimeUnit.SECONDS.toNanos(seconds);
        while (!waiting.isEmpty()) {
            ensureAlive();
            for (var it = waiting.iterator(); it.hasNext(); ) {
                var app = it.next().app();
                var check = HttpRequest.newBuilder(URI.create(LOCAL + app.port() + "/actuator/health"))
                    .timeout(Duration.ofSeconds(3))
                    .GET()
                    .build();
                if (ok(check, 200)) {
                    System.out.printf("  OK  %-21s %d%n", app.name(), app.port());
                    it.remove();
                }
            }
            if (System.nanoTime() > until && !waiting.isEmpty()) throw new IOException(
                "Health check timeout for " +
                    waiting
                        .stream()
                        .map(j -> j.app().name())
                        .toList()
            );
            Thread.sleep(1000);
        }
    }

    // Le premier instant où Eureka connaît Auth ne garantit pas que tous les services
    // de la plateforme soient accessibles depuis la passerelle. On exerce la chaîne complète.
    private void waitForDiscovery() throws Exception {
        var name = "admin@oued.tn";
        var password = accounts.get("ADMIN_PASSWORD");
        var body = "{\"email\":\"" + name + "\",\"password\":\"" + password + "\"}";
        var request = HttpRequest.newBuilder(URI.create(LOCAL + "8080/auth-service/auth/login"))
            .timeout(Duration.ofSeconds(6))
            .header("Content-Type", "application/json")
            .POST(HttpRequest.BodyPublishers.ofString(body))
            .build();
        var tokenPattern = java.util.regex.Pattern.compile("\"token\"\\s*:\\s*\"([A-Za-z0-9._-]+)\"");
        String token = null;
        String waitingFor = "auth-service";
        System.out.println("  Checking the seven published routes...");
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(140);
        while (System.nanoTime() < deadline) {
            ensureAlive();
            try {
                if (token == null) {
                    var response = HTTP.send(request, HttpResponse.BodyHandlers.ofString());
                    var match = tokenPattern.matcher(response.body());
                    if (response.statusCode() == 200 && match.find()) token = match.group(1);
                }
                if (token != null) {
                    boolean ready = true;
                    for (String path : List.of(
                        "station-service/stations",
                        "prediction-service/forecasts",
                        "monitoring-service/samples",
                        "incident-service/incidents",
                        "rescue-service/sos",
                        "notification-service/notifications"
                    )) {
                        waitingFor = path;
                        var check = HttpRequest.newBuilder(URI.create(LOCAL + "8080/" + path))
                            .timeout(Duration.ofSeconds(6))
                            .header("Authorization", "Bearer " + token)
                            .GET()
                            .build();
                        var result = HTTP.send(check, HttpResponse.BodyHandlers.ofString());
                        if (
                            result.statusCode() != 200 ||
                            (path.startsWith("station-") && result.body().trim().equals("[]"))
                        ) {
                            ready = false;
                            break;
                        }
                    }
                    if (ready && seedAvailable(token)) return;
                }
            } catch (IOException ignored) {
                // Une instance peut être annoncée avant la fin du démarrage de son serveur HTTP.
            }
            Thread.sleep(1200);
        }
        throw new IOException("Gateway check failed for " + waitingFor + ". See logs/ and .env.oued.");
    }

    // Les services répondent avant la fin du premier passage dans les files.
    private boolean seedAvailable(String token) throws IOException, InterruptedException {
        var check = HttpRequest.newBuilder(URI.create(LOCAL + "8080/incident-service/incidents"))
            .header("Authorization", "Bearer " + token)
            .timeout(Duration.ofSeconds(6))
            .GET()
            .build();
        var response = HTTP.send(check, HttpResponse.BodyHandlers.ofString());
        return (
            response.statusCode() == 200 &&
            List.of("HAM", "KAN", "KBI", "MEL", "MAS").stream().allMatch(response.body()::contains)
        );
    }

    private void stop() {
        stopRequested = true;
        // Eureka reste disponible pendant la désinscription de ses clients.
        var jobs = List.copyOf(running);
        int split = Math.min(2, jobs.size());
        stopGroup(jobs.subList(split, jobs.size()));
        stopGroup(jobs.subList(0, split));
    }

    private void stopGroup(List<Running> group) {
        for (var job : group.reversed()) job.process().destroy();
        for (var job : group) {
            try {
                if (!job.process().waitFor(12, TimeUnit.SECONDS)) job.process().destroyForcibly();
            } catch (InterruptedException ex) {
                Thread.currentThread().interrupt();
            }
        }
    }
}
