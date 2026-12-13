package sh.opensend.resources;

import java.util.Map;
import sh.opensend.ResourceGroup;
import sh.opensend.Sender;

public final class Automations extends ResourceGroup {
    public Automations(Sender sender) {
        super(sender);
    }

    public Map<String, Object> create(Map<String, Object> input) {
        return transmit("automations.create", "POST", "/v1/automations", null, input, null);
    }

    public Map<String, Object> update(String id) {
        return transmit("automations.update", "PATCH", "/v1/automations/:id", id, null, null);
    }

    public Map<String, Object> update(String id, Map<String, Object> input) {
        return transmit("automations.update", "PATCH", "/v1/automations/:id", id, input, null);
    }

    public Map<String, Object> publish(String id) {
        return transmit("automations.publish", "POST", "/v1/automations/:id/publish", id, null, null);
    }

    public Map<String, Object> pause(String id) {
        return transmit("automations.pause", "POST", "/v1/automations/:id/pause", id, null, null);
    }

    public Map<String, Object> pause(String id, Map<String, Object> input) {
        return transmit("automations.pause", "POST", "/v1/automations/:id/pause", id, input, null);
    }

    public Map<String, Object> resume(String id) {
        return transmit("automations.resume", "POST", "/v1/automations/:id/resume", id, null, null);
    }

    public Map<String, Object> test(String id, Map<String, Object> input) {
        return transmit("automations.test", "POST", "/v1/automations/:id/test", id, input, null);
    }

    public Map<String, Object> enroll(String id) {
        return transmit("automations.enroll", "POST", "/v1/automations/:id/enroll", id, null, null);
    }

    public Map<String, Object> enroll(String id, Map<String, Object> input) {
        return transmit("automations.enroll", "POST", "/v1/automations/:id/enroll", id, input, null);
    }

    public Map<String, Object> duplicate(String id) {
        return transmit("automations.duplicate", "POST", "/v1/automations/:id/duplicate", id, null, null);
    }

    public Map<String, Object> duplicate(String id, Map<String, Object> input) {
        return transmit("automations.duplicate", "POST", "/v1/automations/:id/duplicate", id, input, null);
    }

    public Map<String, Object> get(String id) {
        return transmit("automations.get", "GET", "/v1/automations/:id", id, null, null);
    }

    public Map<String, Object> list() {
        return transmit("automations.list", "GET", "/v1/automations", null, null, null);
    }

    public Map<String, Object> list(Map<String, Object> input) {
        return transmit("automations.list", "GET", "/v1/automations", null, input, null);
    }

    public Map<String, Object> remove(String id) {
        return transmit("automations.remove", "DELETE", "/v1/automations/:id", id, null, null);
    }

    public Map<String, Object> versions(String id) {
        return transmit("automations.versions", "GET", "/v1/automations/:id/versions", id, null, null);
    }

    public Map<String, Object> versions(String id, Map<String, Object> input) {
        return transmit("automations.versions", "GET", "/v1/automations/:id/versions", id, input, null);
    }

    public Map<String, Object> version(String id, Map<String, Object> input) {
        return transmit("automations.version", "GET", "/v1/automations/:id/versions/:version", id, input, null);
    }

    public Map<String, Object> restore(String id, Map<String, Object> input) {
        return transmit(
            "automations.restore",
            "POST",
            "/v1/automations/:id/versions/:version/restore",
            id,
            input,
            null
        );
    }

    public Map<String, Object> backfill(String id) {
        return transmit("automations.backfill", "POST", "/v1/automations/:id/backfill", id, null, null);
    }
}
