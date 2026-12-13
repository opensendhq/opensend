package sh.opensend.resources;

import java.util.Map;
import sh.opensend.ResourceGroup;
import sh.opensend.Sender;

public final class Templates extends ResourceGroup {
    public Templates(Sender sender) {
        super(sender);
    }

    public Map<String, Object> create(Map<String, Object> input) {
        return transmit("templates.create", "POST", "/v1/templates", null, input, null);
    }

    public Map<String, Object> get(String id) {
        return transmit("templates.get", "GET", "/v1/templates/:id", id, null, null);
    }

    public Map<String, Object> list() {
        return transmit("templates.list", "GET", "/v1/templates", null, null, null);
    }

    public Map<String, Object> list(Map<String, Object> input) {
        return transmit("templates.list", "GET", "/v1/templates", null, input, null);
    }

    public Map<String, Object> update(String id) {
        return transmit("templates.update", "PATCH", "/v1/templates/:id", id, null, null);
    }

    public Map<String, Object> update(String id, Map<String, Object> input) {
        return transmit("templates.update", "PATCH", "/v1/templates/:id", id, input, null);
    }

    public Map<String, Object> edit(String id, Map<String, Object> input) {
        return transmit("templates.edit", "POST", "/v1/templates/:id/edit", id, input, null);
    }

    public Map<String, Object> publish(String id) {
        return transmit("templates.publish", "POST", "/v1/templates/:id/publish", id, null, null);
    }

    public Map<String, Object> test(String id, Map<String, Object> input) {
        return transmit("templates.test", "POST", "/v1/templates/:id/test", id, input, null);
    }

    public Map<String, Object> render(Map<String, Object> input) {
        return transmit("templates.render", "POST", "/v1/templates/render", null, input, null);
    }

    public Map<String, Object> duplicate(String id) {
        return transmit("templates.duplicate", "POST", "/v1/templates/:id/duplicate", id, null, null);
    }

    public Map<String, Object> duplicate(String id, Map<String, Object> input) {
        return transmit("templates.duplicate", "POST", "/v1/templates/:id/duplicate", id, input, null);
    }

    public Map<String, Object> versions(String id) {
        return transmit("templates.versions", "GET", "/v1/templates/:id/versions", id, null, null);
    }

    public Map<String, Object> versions(String id, Map<String, Object> input) {
        return transmit("templates.versions", "GET", "/v1/templates/:id/versions", id, input, null);
    }

    public Map<String, Object> version(String id, Map<String, Object> input) {
        return transmit("templates.version", "GET", "/v1/templates/:id/versions/:version", id, input, null);
    }

    public Map<String, Object> restore(String id, Map<String, Object> input) {
        return transmit("templates.restore", "POST", "/v1/templates/:id/versions/:version/restore", id, input, null);
    }

    public Map<String, Object> remove(String id) {
        return transmit("templates.remove", "DELETE", "/v1/templates/:id", id, null, null);
    }

    public Map<String, Object> starters() {
        return transmit("templates.starters", "GET", "/v1/template-starters", null, null, null);
    }

    public Map<String, Object> starters(Map<String, Object> input) {
        return transmit("templates.starters", "GET", "/v1/template-starters", null, input, null);
    }

    public Map<String, Object> starter(String id) {
        return transmit("templates.starter", "GET", "/v1/template-starters/:id", id, null, null);
    }

    public Map<String, Object> starter(String id, Map<String, Object> input) {
        return transmit("templates.starter", "GET", "/v1/template-starters/:id", id, input, null);
    }
}
