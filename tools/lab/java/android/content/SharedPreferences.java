package android.content;
import java.util.*;
public class SharedPreferences {
  Map<String, Object> m = new HashMap<>();
  public String getString(String k, String d) { Object v = m.get(k); return v == null ? d : (String) v; }
  public int getInt(String k, int d) { Object v = m.get(k); return v == null ? d : ((Number) v).intValue(); }
  public long getLong(String k, long d) { Object v = m.get(k); return v == null ? d : ((Number) v).longValue(); }
  public float getFloat(String k, float d) { Object v = m.get(k); return v == null ? d : ((Number) v).floatValue(); }
  public boolean getBoolean(String k, boolean d) { Object v = m.get(k); return v == null ? d : (Boolean) v; }
  public boolean contains(String k) { return m.containsKey(k); }
  public Map<String, ?> getAll() { return m; }
  public Editor edit() { return new Editor(); }
  public class Editor {
    public Editor putString(String k, String v) { m.put(k, v); return this; }
    public Editor putInt(String k, int v) { m.put(k, v); return this; }
    public Editor putLong(String k, long v) { m.put(k, v); return this; }
    public Editor putFloat(String k, float v) { m.put(k, v); return this; }
    public Editor putBoolean(String k, boolean v) { m.put(k, v); return this; }
    public Editor remove(String k) { m.remove(k); return this; }
    public Editor clear() { m.clear(); return this; }
    public void apply() {} public boolean commit() { return true; }
  }
}
