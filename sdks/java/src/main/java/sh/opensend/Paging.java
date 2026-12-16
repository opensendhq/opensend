package sh.opensend;

import java.util.ArrayList;
import java.util.Collections;
import java.util.Iterator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;
import java.util.function.Function;

final class Paging implements Iterator<Map<String, Object>> {
    private static final String LIMIT = "limit";
    private static final String OFFSET = "offset";
    private static final String AFTER = "after";
    private static final String BEFORE = "before";
    private static final String CURSOR = "cursor";
    private static final String ITEMS = "data";
    private static final String MORE = "hasMore";
    private static final String FOLLOWING = "next";
    private static final String ID = "id";
    private static final String NOT_A_LIST =
        "OpenSend.each takes a list call of the client, such as opensend.contacts()::list, without before.";
    private static final ThreadLocal<List<List<String>>> LISTING = new ThreadLocal<>();

    private final Function<Map<String, Object>, Map<String, Object>> call;
    private final Map<String, Object> asked;
    private List<String> fields;
    private long offset;
    private Iterator<Map<String, Object>> items = Collections.emptyIterator();
    private boolean done;

    Paging(Function<Map<String, Object>, Map<String, Object>> call, Map<String, Object> input) {
        this.call = call;
        this.asked = new LinkedHashMap<>(input);
    }

    static OpenSendException notAList() {
        return new OpenSendException(NOT_A_LIST, Constants.INVALID_OPTION_CODE);
    }

    static void listed(String name) {
        List<List<String>> waiting = LISTING.get();
        if (waiting == null || !waiting.isEmpty()) {
            return;
        }
        List<String> found = Constants.LISTS.get(name);
        if (found == null) {
            throw notAList();
        }
        waiting.add(found);
    }

    @Override
    public boolean hasNext() {
        while (!items.hasNext()) {
            if (done) {
                return false;
            }
            try {
                fetch();
            } catch (RuntimeException error) {
                done = true;
                throw error;
            }
        }
        return true;
    }

    @Override
    public Map<String, Object> next() {
        if (!hasNext()) {
            throw new NoSuchElementException();
        }
        return items.next();
    }

    private void fetch() {
        Map<String, Object> page;
        if (fields == null) {
            if (call == null || asked.get(BEFORE) != null) {
                throw notAList();
            }
            asked.putIfAbsent(LIMIT, Constants.PAGE_LIMIT);
            offset = asked.get(OFFSET) instanceof Number given ? given.longValue() : 0;
            page = first();
        } else {
            page = call.apply(new LinkedHashMap<>(asked));
        }
        List<Map<String, Object>> found = itemsOf(page);
        items = found.iterator();
        follow(page, found);
    }

    private Map<String, Object> first() {
        List<List<String>> saved = LISTING.get();
        List<List<String>> waiting = new ArrayList<>();
        LISTING.set(waiting);
        Map<String, Object> page;
        try {
            page = call.apply(new LinkedHashMap<>(asked));
        } finally {
            if (saved == null) {
                LISTING.remove();
            } else {
                LISTING.set(saved);
            }
        }
        if (waiting.isEmpty()) {
            throw notAList();
        }
        fields = waiting.get(0);
        return page;
    }

    private void follow(Map<String, Object> page, List<Map<String, Object>> found) {
        if (found.isEmpty()) {
            done = true;
        } else if (fields.contains(CURSOR)) {
            if (page.get(FOLLOWING) instanceof String text && !text.isEmpty()) {
                asked.put(CURSOR, text);
            } else {
                done = true;
            }
        } else if (Boolean.FALSE.equals(page.get(MORE))) {
            done = true;
        } else if (found.get(found.size() - 1).get(ID) instanceof String last && fields.contains(AFTER)) {
            asked.put(AFTER, last);
            asked.remove(OFFSET);
        } else if (fields.contains(OFFSET)) {
            offset += found.size();
            asked.put(OFFSET, offset);
        } else {
            done = true;
        }
    }

    private static List<Map<String, Object>> itemsOf(Map<String, Object> page) {
        List<Map<String, Object>> found = new ArrayList<>();
        if (page != null && page.get(ITEMS) instanceof List<?> data) {
            for (Object item : data) {
                if (item instanceof Map<?, ?> object) {
                    @SuppressWarnings("unchecked")
                    Map<String, Object> held = (Map<String, Object>) object;
                    found.add(held);
                }
            }
        }
        return found;
    }
}
