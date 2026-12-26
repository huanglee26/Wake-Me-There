package android.content;
import java.util.*;
public class Context {
  public static Map<String, SharedPreferences> P = new HashMap<>();
  public SharedPreferences getSharedPreferences(String n, int m) { return P.computeIfAbsent(n, k -> new SharedPreferences()); }
  public Context getApplicationContext() { return this; }
  public static final int MODE_PRIVATE = 0;
}
