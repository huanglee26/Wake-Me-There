package app.wakemethere;

import java.util.HashMap;
import java.util.Map;
import org.json.JSONArray;
import org.json.JSONObject;

/** Two phones against a stand-in server: java FriendsTest http://127.0.0.1:8799 */
public class FriendsTest {
    static int bad;
    static void ok(boolean c, String w) { System.out.println((c ? "ok    " : "FAIL  ") + w); if (!c) bad++; }
    static Fire.Saved mem() {
        final Map<String, String> m = new HashMap<String, String>();
        return new Fire.Saved() {
            public String get(String k) { return m.get(k); }
            public void put(String k, String v) { m.put(k, v); }
        };
    }
    static Friends phone(String base, Fire.Saved s) { return new Friends(new Fire("AIzaTESTKEY123", base, base + "/v1/accounts:signUp", base + "/v1/token", s), s); }

    public static void main(String[] a) throws Exception {
        String base = a[0];
        Fire.Saved sa = mem(), sb = mem(), sc = mem();
        Friends maki = phone(base, sa), ana = phone(base, sb), eve = phone(base, sc);
        JSONObject m = maki.me("Maki", 3, "jeepney"), an = ana.me("Ana", 1, ""), ev = eve.me("Eve", 1, "");
        ok(m.getString("code").matches("[A-Z2-9]{6}") && !m.getString("code").equals(an.getString("code")), "each phone gets its own friend code: " + m.getString("code"));
        ok(maki.me("Maki", 3, "jeepney").getString("uid").equals(m.getString("uid")), "the same account next time");
        ok(ana.add(m.getString("code"), "Ana").equals("sent") && maki.add(m.getString("code"), "Maki").equals("self") && ana.add("ZZZZZZ", "Ana").equals("unknown"), "adding by code: sent, self, unknown");
        JSONObject snap = maki.snapshot();
        ok(snap.getJSONArray("requests").length() == 1 && snap.getJSONArray("requests").getJSONObject(0).getString("name").equals("Ana"), "Maki sees Ana's request");
        // Eve tries to make herself Maki's friend without asking: refused
        boolean sneaky = false;
        try { new Fire("AIzaTESTKEY123", base, base + "/v1/accounts:signUp", base + "/v1/token", sc).put("friends/" + m.getString("uid") + "/" + ev.getString("uid"), true); sneaky = true; } catch (Fire.Denied d) {}
        ok(!sneaky, "nobody can add themselves as someone's friend");
        maki.publish(14.11, 122.95, 10, true, "Daet terminal");
        boolean peek = false;
        try { new Fire("AIzaTESTKEY123", base, base + "/v1/accounts:signUp", base + "/v1/token", sb).get("loc/" + m.getString("uid")); peek = true; } catch (Fire.Denied d) {}
        ok(!peek, "Ana cannot see Maki's location before he accepts");
        maki.accept(an.getString("uid"));
        snap = ana.snapshot();
        JSONObject f0 = snap.getJSONArray("friends").getJSONObject(0);
        ok(f0.getString("name").equals("Maki") && f0.getJSONObject("loc").getDouble("lat") == 14.11 && f0.getJSONObject("loc").getBoolean("trip"), "after accepting, Ana sees Maki on a trip");
        ok(maki.snapshot().getJSONArray("requests").length() == 0, "the request is gone");
        // quests
        boolean greedy = false;
        try { ana.give(m.getString("uid"), "Ana", "task", "Buy pandesal", null, 50, ""); greedy = true; } catch (Fire.Denied d) {}
        ok(!greedy, "Ana (level 1) cannot give 50 coins: the cap is 10 per level");
        String q1 = ana.give(m.getString("uid"), "Ana", "place", "Come to SM", new JSONObject().put("lat", 14.1).put("lon", 122.9).put("radius", 300).put("name", "SM"), 10, "Milk tea on me");
        String q2 = maki.give(an.getString("uid"), "Maki", "task", "Buy pandesal", null, 30, "");
        boolean stranger = false;
        try { eve.give(m.getString("uid"), "Eve", "task", "Hi", null, 0, ""); stranger = true; } catch (Fire.Denied d) {}
        ok(!stranger, "only friends can give quests");
        JSONArray mq = maki.snapshot().getJSONArray("quests");
        ok(mq.length() == 1 && mq.getJSONObject(0).getString("title").equals("Come to SM") && mq.getJSONObject(0).getString("treat").equals("Milk tea on me"), "Maki got Ana's quest with its treat");
        maki.answer(q1, "accepted"); maki.answer(q1, "done");
        ok(ana.snapshot().getJSONArray("given").getJSONObject(0).getString("status").equals("done"), "Ana sees her place quest done");
        boolean cheat = false;
        try { ana.answer(q2, "done"); cheat = true; } catch (Fire.Denied d) {}
        ok(!cheat, "a task cannot be marked done by the one doing it");
        ana.answer(q2, "claimed");
        JSONObject g = maki.snapshot().getJSONArray("given").getJSONObject(0);
        ok(g.getString("status").equals("claimed") && g.getString("toName").equals("Ana"), "Maki sees Ana says she did it");
        maki.confirm(an.getString("uid"), q2);
        ok(ana.snapshot().getJSONArray("quests").getJSONObject(0).getString("status").equals("done"), "after Maki confirms, Ana's task is done");
        maki.forget(an.getString("uid"), q2);
        ok(maki.snapshot().getJSONArray("given").length() == 0, "a finished quest can be cleared");
        ok(ana.snapshot().getJSONArray("quests").length() == 1, "but it stays for Ana until she clears it (so she still gets paid)");
        ana.forget(an.getString("uid"), q2);
        String q4 = maki.give(an.getString("uid"), "Maki", "task", "Wash the car", null, 0, "");
        maki.cancel(an.getString("uid"), q4);
        ok(ana.snapshot().getJSONArray("quests").length() == 0, "a quest taken back is gone for Ana too");
        maki.remove(an.getString("uid"));
        ok(ana.snapshot().getJSONArray("friends").length() == 0, "after removing, they are not friends");
        peek = false;
        try { new Fire("AIzaTESTKEY123", base, base + "/v1/accounts:signUp", base + "/v1/token", sb).get("loc/" + m.getString("uid")); peek = true; } catch (Fire.Denied d) {}
        ok(!peek, "and Ana can no longer see Maki's location");
        // a to-do list with a photo as proof

        ana.add(m.getString("code"), "Ana"); maki.accept(an.getString("uid"));
        String q3 = maki.give(an.getString("uid"), "Maki", "list", "Groceries", null, 20, "", new JSONArray().put("Rice").put("Eggs").put("Pandesal"), true);
        JSONObject l = ana.snapshot().getJSONArray("quests").getJSONObject(0);
        ok(l.getString("kind").equals("list") && l.optBoolean("photo") && l.get("items") instanceof JSONArray && ((JSONArray) l.get("items")).length() == 3,
                "Ana got a 3 item list that asks for a photo: " + l.opt("items"));
        ana.answer(q3, "accepted");
        ana.tick(q3, 0, true); ana.tick(q3, 2, true);
        JSONArray it = (JSONArray) maki.snapshot().getJSONArray("given").getJSONObject(0).get("items");
        ok(it.getJSONObject(0).getBoolean("done") && !it.getJSONObject(1).getBoolean("done") && it.getJSONObject(2).getBoolean("done"), "Maki sees 2 of 3 ticked");
        boolean noPic = false;
        try { ana.answer(q3, "claimed"); noPic = true; } catch (Fire.Denied d) {}
        ok(!noPic, "it cannot be called done without the photo");
        boolean renamed = false;
        try { new Fire("AIzaTESTKEY123", base, base + "/v1/accounts:signUp", base + "/v1/token", sb).update("quests/" + an.getString("uid") + "/" + q3 + "/items/1", new JSONObject().put("t", "Nothing")); renamed = true; } catch (Fire.Denied d) {}
        ok(!renamed, "the doer cannot change what the list says");
        ana.tick(q3, 1, true);
        ana.proof(q3, "data:image/jpeg;base64,/9j/AAAA");
        ana.answer(q3, "claimed");
        JSONObject g3 = maki.snapshot().getJSONArray("given").getJSONObject(0);
        ok(g3.getString("status").equals("claimed") && g3.has("proofAt") && "data:image/jpeg;base64,/9j/AAAA".equals(maki.proofOf(an.getString("uid"), q3)), "Maki sees the claim and the photo");
        boolean peekPic = false;
        try { eve.proofOf(an.getString("uid"), q3); peekPic = true; } catch (Fire.Denied d) {}
        ok(!peekPic, "nobody else can see the photo");
        maki.confirm(an.getString("uid"), q3);
        maki.forget(an.getString("uid"), q3);
        ana.forget(an.getString("uid"), q3);
        boolean left = true;
        try { left = ana.proofOf(an.getString("uid"), q3) != null; } catch (Fire.Denied d) {}
        ok(!left, "clearing the quest deletes the photo");
        sa.put("fb.exp", "0");
        ok(maki.me("Maki", 3, "jeepney").getString("uid").equals(m.getString("uid")), "an expired pass is renewed, same account");
        System.out.println(bad == 0 ? "ALL OK" : bad + " FAILED");
        System.exit(bad);
    }
}
