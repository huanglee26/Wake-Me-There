package app.wakemethere;

import java.util.Iterator;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * The lab's stand-in for the friend server (Firebase), shared by every page the lab serves, so two pages can play as
 * two friends: page ?u=A and page ?u=B. Lab players are all friends with each other. Answers the actions the page's
 * friends() sends: "look" (the snapshot), "adv" (where you explore), "live" (get, put, update, delete on rooms/,
 * invites/, chats/, pings/, market/ with the same path check as Friends.live), and anything else with the snapshot.
 */
final class LabFriends {
    private static final JSONObject DB = new JSONObject();
    private LabFriends() {}

    static synchronized void reset() { for (Iterator<String> i = DB.keys(); i.hasNext(); ) { i.next(); i.remove(); } }

    private static JSONObject node(String path, boolean make) throws JSONException {
        JSONObject n = DB;
        for (String k : path.split("/")) {
            if (k.isEmpty()) continue;
            Object v = n.opt(k);
            if (!(v instanceof JSONObject)) { if (!make) return null; v = new JSONObject(); n.put(k, v); }
            n = (JSONObject) v;
        }
        return n;
    }

    private static Object get(String path) throws JSONException {
        int i = path.lastIndexOf('/');
        JSONObject p = i < 0 ? DB : node(path.substring(0, i), false);
        if (p == null) return null;
        Object v = p.opt(i < 0 ? path : path.substring(i + 1));
        return v == null ? null : new JSONObject("{\"v\":" + JSONObject.valueToString(v) + "}").get("v"); // a copy
    }

    private static void put(String path, Object data) throws JSONException {
        int i = path.lastIndexOf('/');
        JSONObject p = node(path.substring(0, Math.max(0, i)), true);
        String k = path.substring(i + 1);
        if (data == null || data == JSONObject.NULL) p.remove(k);
        else p.put(k, new JSONObject("{\"v\":" + JSONObject.valueToString(data) + "}").get("v"));
    }

    static synchronized String call(String me, String action, String argsJson) {
        try {
            JSONObject a = argsJson == null || argsJson.isEmpty() ? new JSONObject() : new JSONObject(argsJson);
            if (action.equals("live")) {
                String op = a.optString("op"), path = a.optString("path");
                JSONObject out = new JSONObject().put("ok", true).put("me", me);
                if (op.equals("me")) return out.put("data", me).toString();
                if (!path.matches("(rooms|invites|chats|pings|market)(/[A-Za-z0-9_:-]+){1,4}")) return new JSONObject().put("error", "bad path").toString();
                Object d = a.opt("data");
                if (op.equals("get")) { Object v = get(path); return out.put("data", v == null ? JSONObject.NULL : v).toString(); }
                if (op.equals("put")) { put(path, d); return out.put("data", true).toString(); }
                if (op.equals("update") && d instanceof JSONObject) {
                    JSONObject u = (JSONObject) d; for (Iterator<String> i = u.keys(); i.hasNext(); ) { String k = i.next(); put(path + "/" + k, u.get(k)); }
                    return out.put("data", true).toString();
                }
                if (op.equals("delete")) { put(path, null); return out.put("data", true).toString(); }
                return new JSONObject().put("error", "bad op").toString();
            }
            if (action.equals("adv")) {
                if (a.optBoolean("off")) put("adv/" + me, null);
                else put("adv/" + me, new JSONObject().put("lat", a.optDouble("lat")).put("lon", a.optDouble("lon")).put("at", System.currentTimeMillis()).put("spirit", a.optBoolean("spirit")));
            }
            return snapshot(me).toString();
        } catch (JSONException e) {
            return "{\"error\":\"" + e.getMessage().replace("\"", "'") + "\"}";
        }
    }

    /** Every other lab player who has been seen is a friend; their exploring spot comes from adv/. */
    static JSONObject snapshot(String me) throws JSONException {
        JSONObject seen = node("seen", true); seen.put(me, true);
        JSONArray fs = new JSONArray();
        for (Iterator<String> i = seen.keys(); i.hasNext(); ) {
            String u = i.next(); if (u.equals(me)) continue;
            JSONObject f = new JSONObject().put("uid", u).put("name", "Lab " + u).put("level", 20).put("icon", "");
            Object adv = get("adv/" + u); if (adv instanceof JSONObject) f.put("adv", adv);
            fs.put(f);
        }
        return new JSONObject().put("ready", true).put("mode", "app").put("server", "lab").put("friends", fs).put("requests", new JSONArray())
            .put("quests", new JSONArray()).put("given", new JSONArray()).put("me", new JSONObject().put("uid", me).put("code", "LAB" + me.toUpperCase()).put("name", "Lab " + me)).put("at", System.currentTimeMillis());
    }
}
