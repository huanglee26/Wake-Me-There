package app.wakemethere;

import java.io.IOException;
import java.security.SecureRandom;
import java.util.Iterator;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Friends, shared locations and quests, kept in the Firebase database. No Android code in here.
 * The database's own rules decide who may see and change what; this class only asks.
 */
final class Friends {
    private static final String LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0, O, 1 or I to mix up
    private final Fire f;
    private final Fire.Saved s;
    private final SecureRandom random = new SecureRandom();

    Friends(Fire f, Fire.Saved s) {
        this.f = f;
        this.s = s;
    }

    private static JSONObject now() throws JSONException { return new JSONObject().put(".sv", "timestamp"); }

    /** Makes sure this phone has a profile and a friend code. */
    JSONObject me(String name, int level, String icon) throws IOException, JSONException {
        String uid = f.uid(), code = s.get("fr.code");
        for (int i = 0; code == null && i < 8; i++) {
            StringBuilder b = new StringBuilder();
            for (int j = 0; j < 6; j++) b.append(LETTERS.charAt(random.nextInt(LETTERS.length())));
            try {
                f.put("codes/" + b, uid);
                code = b.toString();
                s.put("fr.code", code);
            } catch (Fire.Denied taken) { // someone has it already
            }
        }
        JSONObject p = new JSONObject().put("name", name.isEmpty() ? "Traveler" : name).put("level", level).put("icon", icon);
        if (code != null) p.put("code", code);
        if (!p.toString().equals(s.get("fr.profile"))) {
            f.put("users/" + uid, p);
            s.put("fr.profile", p.toString());
        }
        return new JSONObject(p.toString()).put("uid", uid);
    }

    /** "sent", "self", "unknown" */
    String add(String code, String myName) throws IOException, JSONException {
        code = code.trim().toUpperCase(java.util.Locale.ROOT).replaceAll("[^A-Z0-9]", "");
        if (!code.matches("[A-Z0-9]{6}")) return "unknown";
        Object who = f.get("codes/" + code);
        if (!(who instanceof String)) return "unknown";
        String me = f.uid();
        if (who.equals(me)) return "self";
        f.put("requests/" + who + "/" + me, new JSONObject().put("name", myName.isEmpty() ? "Traveler" : myName).put("at", now()));
        return "sent";
    }

    /** Both lists change at once, so a friendship is never half made. */
    void accept(String from) throws IOException, JSONException {
        String me = f.uid();
        f.update("", new JSONObject().put("friends/" + me + "/" + from, true).put("friends/" + from + "/" + me, true)
                .put("requests/" + me + "/" + from, JSONObject.NULL));
    }

    void decline(String from) throws IOException { f.delete("requests/" + f.uid() + "/" + from); }

    void remove(String friend) throws IOException, JSONException {
        String me = f.uid();
        f.update("", new JSONObject().put("friends/" + me + "/" + friend, JSONObject.NULL).put("friends/" + friend + "/" + me, JSONObject.NULL));
    }

    void publish(double lat, double lon, double acc, boolean trip, String stop) throws IOException, JSONException {
        JSONObject o = new JSONObject().put("lat", Math.round(lat * 1e6) / 1e6).put("lon", Math.round(lon * 1e6) / 1e6)
                .put("acc", Math.round(acc)).put("at", now()).put("trip", trip);
        if (stop != null && !stop.isEmpty()) o.put("stop", stop.length() > 80 ? stop.substring(0, 80) : stop);
        f.put("loc/" + f.uid(), o);
    }

    void unpublish() throws IOException { f.delete("loc/" + f.uid()); }

    /** Exploring: where your explorer is on the adventure map (your spirit's place on a spirit journey), so friends see you like in an online game. */
    void publishAdv(double lat, double lon, boolean spirit) throws IOException, JSONException {
        f.put("adv/" + f.uid(), new JSONObject().put("lat", Math.round(lat * 1e5) / 1e5).put("lon", Math.round(lon * 1e5) / 1e5).put("at", now()).put("spirit", spirit));
    }

    void unpublishAdv() throws IOException { f.delete("adv/" + f.uid()); }

    String uid() throws IOException { return f.uid(); }

    /** Live battles and chat: the page reads and writes only rooms/, invites/, chats/ and pings/, and the server's rules decide who may. */
    Object live(String op, String path, Object data) throws IOException, JSONException {
        if (op.equals("me")) return f.uid();
        if (!path.matches("(rooms|invites|chats|pings|market)(/[A-Za-z0-9_:-]+){1,4}")) throw new IOException("bad path"); // v0.65: market/ is the friends' market board
        if (op.equals("get")) return f.get(path);
        if (op.equals("put")) { f.put(path, data); return true; }
        if (op.equals("update") && data instanceof JSONObject) { f.update(path, (JSONObject) data); return true; }
        if (op.equals("delete")) { f.delete(path); return true; }
        throw new IOException("bad op");
    }

    /** v0.62: co-op dungeons watch their room for changes as they happen. Only rooms/ can be watched. */
    void watch(String path, Fire.Sink sink, java.util.concurrent.atomic.AtomicBoolean stop) throws IOException {
        if (!path.matches("rooms(/[A-Za-z0-9_:-]+){1,3}")) throw new IOException("bad path");
        f.stream(path, sink, stop);
    }

    static final JSONObject LEGACY_JOB;
    static { JSONObject m = new JSONObject(); try { m.put("guardian", "warrior").put("cartographer", "archer").put("wayfarer", "warrior").put("stargazer", "mage").put("geomancer", "mage")
        .put("chronomancer", "mage").put("hermit", "cleric").put("pilgrim", "cleric").put("bard", "thief"); } catch (JSONException e) { } LEGACY_JOB = m; }
    /** Your hero for friends to see and summon, and your guild progress this week. Sent only when it changed. */
    void hero(JSONObject card) throws IOException, JSONException {
        if (card == null || card.toString().equals(s.get("fr.hero"))) return;
        try { f.put("heroes/" + f.uid(), card); }
        catch (Fire.Denied d) { // v0.45: a server whose rules predate the Wave 2 classes: share the hero as the nearest older class
            String j = card.optString("job"), old = LEGACY_JOB.optString(j, null); if (old == null) throw d;
            f.put("heroes/" + f.uid(), new JSONObject(card.toString()).put("job", old));
        }
        s.put("fr.hero", card.toString());
    }

    /**
     * Gives a friend a quest. kind: place (go somewhere, checked by GPS), task (do something) or list (a to-do list).
     * For a task or a list the giver confirms it, and photo asks for a picture as proof first.
     */
    String give(String to, String myName, String kind, String title, JSONObject place, int coins, String treat) throws IOException, JSONException {
        return give(to, myName, kind, title, place, coins, treat, null, false);
    }

    String give(String to, String myName, String kind, String title, JSONObject place, int coins, String treat, JSONArray todo, boolean photo)
            throws IOException, JSONException {
        JSONObject q = new JSONObject().put("from", f.uid()).put("name", myName.isEmpty() ? "Traveler" : myName).put("kind", kind)
                .put("title", title).put("coins", coins).put("status", "open").put("at", now());
        if (place != null) q.put("place", place);
        if (photo && !kind.equals("place")) q.put("photo", true);
        if (todo != null && kind.equals("list")) {
            JSONObject items = new JSONObject(); // keys 0 to 9, which the database keeps as a list
            for (int i = 0; i < Math.min(10, todo.length()); i++) items.put(String.valueOf(i), new JSONObject().put("t", todo.getString(i)).put("done", false));
            q.put("items", items);
        }
        if (treat != null && !treat.isEmpty()) q.put("treat", treat);
        String id = f.push("quests/" + to, q);
        JSONArray sent = sent();
        sent.put(new JSONObject().put("to", to).put("id", id).put("coins", coins));
        s.put("fr.sent", sent.toString());
        return id;
    }

    /** The answer to a quest given to you: accepted, declined, claimed (a task is done) or done (a place was reached). */
    void answer(String id, String status) throws IOException, JSONException {
        f.update("quests/" + f.uid() + "/" + id, new JSONObject().put("status", status));
    }

    /** Ticks or unticks one line of a to-do list quest given to you. */
    void tick(String id, int i, boolean done) throws IOException, JSONException {
        f.update("quests/" + f.uid() + "/" + id + "/items/" + i, new JSONObject().put("done", done));
    }

    /** A picture as proof, as a JPEG data: address. Sent before saying the quest is done. */
    void proof(String id, String jpeg) throws IOException, JSONException {
        String me = f.uid();
        f.update("", new JSONObject().put("proofs/" + me + "/" + id, jpeg).put("quests/" + me + "/" + id + "/proofAt", now()));
    }

    /** The proof picture of a quest, or null. to: who the quest was given to. */
    String proofOf(String to, String id) throws IOException {
        Object v = f.get("proofs/" + to + "/" + id);
        return v instanceof String ? (String) v : null;
    }

    /** The giver agrees that a task was done. */
    void confirm(String to, String id) throws IOException, JSONException {
        f.update("quests/" + to + "/" + id, new JSONObject().put("status", "done"));
    }

    /**
     * Clears a quest away. Your own quests leave the server (with their picture).
     * A quest you gave only leaves your list: your friend clears it, after being paid.
     */
    void forget(String to, String id) throws IOException, JSONException {
        if (to.equals(f.uid())) drop(to, id);
        else unlist(id);
    }

    /** Takes back a quest you gave. */
    void cancel(String to, String id) throws IOException, JSONException {
        drop(to, id);
        unlist(id);
    }

    private void drop(String to, String id) throws IOException, JSONException {
        try {
            f.update("", new JSONObject().put("proofs/" + to + "/" + id, JSONObject.NULL).put("quests/" + to + "/" + id, JSONObject.NULL));
        } catch (Fire.Denied e) {
            // older rules know no photos: delete the quest alone. Still refused and still there: say so
            try {
                f.delete("quests/" + to + "/" + id);
            } catch (Fire.Denied again) {
                Object still;
                try {
                    still = f.get("quests/" + to + "/" + id);
                } catch (Fire.Denied gone) { // cannot even see it: it is gone
                    still = null;
                }
                if (still != null) throw again;
            }
        }
    }

    private void unlist(String id) throws JSONException {
        JSONArray old = sent(), keep = new JSONArray();
        for (int i = 0; i < old.length(); i++) if (!old.getJSONObject(i).optString("id").equals(id)) keep.put(old.get(i));
        s.put("fr.sent", keep.toString());
    }

    private JSONArray sent() {
        try {
            return new JSONArray(s.get("fr.sent") == null ? "[]" : s.get("fr.sent"));
        } catch (JSONException e) {
            return new JSONArray();
        }
    }

    /** A to-do list can come back as {"0":..,"1":..} or as a list: always make it a list. */
    private static JSONObject list(JSONObject q) throws JSONException {
        Object it = q.opt("items");
        if (it instanceof JSONObject) {
            JSONArray a = new JSONArray();
            for (int i = 0; i < 10; i++) {
                JSONObject one = ((JSONObject) it).optJSONObject(String.valueOf(i));
                if (one != null) a.put(one.put("i", i));
            }
            q.put("items", a);
        } else if (it instanceof JSONArray) {
            JSONArray a = new JSONArray();
            for (int i = 0; i < ((JSONArray) it).length(); i++) if (((JSONArray) it).optJSONObject(i) != null) a.put(((JSONArray) it).getJSONObject(i).put("i", i));
            q.put("items", a);
        }
        return q;
    }

    /** Everything for the screen: requests, friends with their places, and quests both ways. */
    JSONObject snapshot() throws IOException, JSONException {
        String me = f.uid();
        JSONObject out = new JSONObject().put("uid", me).put("code", s.get("fr.code") == null ? "" : s.get("fr.code"));
        JSONArray requests = new JSONArray(), friends = new JSONArray(), quests = new JSONArray(), given = new JSONArray();
        Object r = f.get("requests/" + me);
        if (r instanceof JSONObject) for (Iterator<String> i = ((JSONObject) r).keys(); i.hasNext(); ) {
            String k = i.next();
            requests.put(new JSONObject(((JSONObject) r).getJSONObject(k).toString()).put("uid", k));
        }
        Object list = f.get("friends/" + me);
        JSONObject names = new JSONObject();
        if (list instanceof JSONObject) for (Iterator<String> i = ((JSONObject) list).keys(); i.hasNext(); ) {
            String k = i.next();
            JSONObject one = new JSONObject().put("uid", k);
            try {
                Object p = f.get("users/" + k);
                if (p instanceof JSONObject) one.put("name", ((JSONObject) p).optString("name")).put("level", ((JSONObject) p).optInt("level", 1))
                        .put("icon", ((JSONObject) p).optString("icon"));
                Object l = f.get("loc/" + k);
                if (l instanceof JSONObject) one.put("loc", l);
                try {
                    Object av = f.get("adv/" + k);
                    if (av instanceof JSONObject) one.put("adv", av);
                } catch (Fire.Denied old) { // a server whose rules are older than v0.15
                }
                try {
                    Object hc = f.get("heroes/" + k);
                    if (hc instanceof JSONObject) one.put("hero", hc);
                } catch (Fire.Denied old) { // older rules without heroes
                }
            } catch (Fire.Denied notYet) { // they have not added you back
                one.put("waiting", true);
            }
            names.put(k, one.optString("name", "Friend"));
            friends.put(one);
        }
        Object q = f.get("quests/" + me);
        if (q instanceof JSONObject) for (Iterator<String> i = ((JSONObject) q).keys(); i.hasNext(); ) {
            String k = i.next();
            quests.put(list(new JSONObject(((JSONObject) q).getJSONObject(k).toString())).put("id", k));
        }
        JSONArray sent = sent();
        for (int i = 0; i < sent.length(); i++) {
            JSONObject e = sent.getJSONObject(i);
            Object g = null;
            try {
                g = f.get("quests/" + e.getString("to") + "/" + e.getString("id"));
            } catch (Fire.Denied gone) {
            }
            JSONObject one = g instanceof JSONObject ? list(new JSONObject(g.toString())) : new JSONObject().put("status", "gone").put("coins", e.optInt("coins"));
            given.put(one.put("id", e.getString("id")).put("to", e.getString("to")).put("toName", names.optString(e.getString("to"), "Friend")));
        }
        return out.put("requests", requests).put("friends", friends).put("quests", quests).put("given", given);
    }
}
