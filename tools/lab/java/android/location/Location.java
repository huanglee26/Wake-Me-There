package android.location;
public class Location {
  double la = 13.14, lo = 123.74; public Location(String p) {} public Location() {}
  public double getLatitude() { return la; } public double getLongitude() { return lo; }
  public void setLatitude(double v) { la = v; } public void setLongitude(double v) { lo = v; }
  public float distanceTo(Location o) { return 0; } public long getTime() { return System.currentTimeMillis(); }
  public boolean hasSpeed() { return false; }
  public static void distanceBetween(double a, double b, double c, double d, float[] r) { double x = (d - b) * 111320 * Math.cos(Math.toRadians((a + c) / 2)), y = (c - a) * 110540; r[0] = (float) Math.sqrt(x * x + y * y); }
  public float getAccuracy() { return 10; } public float getSpeed() { return 0; }
}
