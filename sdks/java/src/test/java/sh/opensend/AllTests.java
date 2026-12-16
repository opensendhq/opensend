package sh.opensend;

public final class AllTests {
    private AllTests() {
    }

    public static void main(String[] args) {
        ClientTest.register();
        WebhookTest.register();
        RetriesTest.register();
        PagingTest.register();
        PackageTest.register(args.length > 0 ? args[0] : ".");
        System.exit(Suite.report());
    }
}
