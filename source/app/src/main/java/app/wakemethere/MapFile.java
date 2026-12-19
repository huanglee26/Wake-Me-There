package app.wakemethere;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.Closeable;
import java.io.File;
import java.io.IOException;
import java.io.RandomAccessFile;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.zip.GZIPInputStream;

/** Reads map pieces out of one .pmtiles file, version 3. No Android code in here, so it can be tested on any computer. */
final class MapFile implements Closeable {
    private static final int HEADER = 127, GZIP = 2;

    private final RandomAccessFile f;
    private final long leaves, data;
    private final int dirPacking, tilePacking;
    private final long[][] root;
    private final Map<Long, long[][]> seen = new LinkedHashMap<Long, long[][]>(16, 0.75f, true) {
        @Override protected boolean removeEldestEntry(Map.Entry<Long, long[][]> e) { return size() > 24; }
    };
    final int minZoom, maxZoom;
    final double west, south, east, north;

    MapFile(File file) throws IOException {
        f = new RandomAccessFile(file, "r");
        try {
            if (f.length() < HEADER) throw new IOException("too short");
            ByteBuffer h = ByteBuffer.wrap(bytes(0, HEADER)).order(ByteOrder.LITTLE_ENDIAN);
            if (h.get(0) != 'P' || h.get(1) != 'M' || h.get(7) != 3) throw new IOException("not a map file");
            leaves = h.getLong(40);
            data = h.getLong(56);
            dirPacking = h.get(97);
            tilePacking = h.get(98);
            minZoom = h.get(100);
            maxZoom = h.get(101);
            west = h.getInt(102) / 1e7;
            south = h.getInt(106) / 1e7;
            east = h.getInt(110) / 1e7;
            north = h.getInt(114) / 1e7;
            root = directory(h.getLong(8), h.getLong(16));
        } catch (RuntimeException e) {
            f.close();
            throw new IOException(e);
        } catch (IOException e) {
            f.close();
            throw e;
        }
    }

    /** True when the area of this piece touches the area of the map. */
    boolean covers(int z, int x, int y) {
        if (z < minZoom || z > maxZoom) return false;
        double n = 1 << z, w = x / n * 360 - 180, e = (x + 1) / n * 360 - 180;
        return w < east && e > west && lat(y + 1, n) < north && lat(y, n) > south;
    }

    private static double lat(double y, double n) {
        return Math.toDegrees(Math.atan(Math.sinh(Math.PI * (1 - 2 * y / n))));
    }

    /** One unpacked map piece, or null when the file has nothing there. */
    synchronized byte[] tile(int z, int x, int y) throws IOException {
        long id = id(z, x, y);
        long[][] d = root;
        for (int depth = 0; depth < 4; depth++) {
            int i = find(d[0], id);
            if (i < 0) return null;
            long run = d[1][i];
            if (run > 0) {
                if (id >= d[0][i] + run) return null;
                byte[] b = bytes(data + d[3][i], d[2][i]);
                return tilePacking == GZIP ? unzip(b) : b;
            }
            Long at = leaves + d[3][i];
            long[][] leaf = seen.get(at);
            if (leaf == null) {
                leaf = directory(at, d[2][i]);
                seen.put(at, leaf);
            }
            d = leaf;
        }
        return null;
    }

    /** The last entry that starts at or before id. */
    private static int find(long[] ids, long id) {
        int lo = 0, hi = ids.length - 1;
        while (lo <= hi) {
            int m = (lo + hi) >>> 1;
            if (ids[m] <= id) lo = m + 1;
            else hi = m - 1;
        }
        return hi;
    }

    /** Four lists: piece number, how many in a row, length, position. */
    private long[][] directory(long at, long len) throws IOException {
        byte[] b = bytes(at, len);
        ByteBuffer in = ByteBuffer.wrap(dirPacking == GZIP ? unzip(b) : b);
        int n = (int) number(in);
        if (n < 0 || n > 4_000_000) throw new IOException("bad directory");
        long[][] d = new long[4][n];
        long last = 0;
        for (int i = 0; i < n; i++) d[0][i] = last += number(in);
        for (int i = 0; i < n; i++) d[1][i] = number(in);
        for (int i = 0; i < n; i++) d[2][i] = number(in);
        for (int i = 0; i < n; i++) {
            long v = number(in);
            d[3][i] = v == 0 && i > 0 ? d[3][i - 1] + d[2][i - 1] : v - 1;
        }
        return d;
    }

    private static long number(ByteBuffer in) {
        long v = 0;
        for (int s = 0; s < 64; s += 7) {
            byte b = in.get();
            v |= (long) (b & 127) << s;
            if (b >= 0) break;
        }
        return v;
    }

    /** Pieces are numbered along a Hilbert curve, one zoom level after another. */
    static long id(int z, long x, long y) {
        long before = ((1L << (2 * z)) - 1) / 3, d = 0;
        for (long s = (1L << z) >> 1; s > 0; s >>= 1) {
            long rx = (x & s) != 0 ? 1 : 0, ry = (y & s) != 0 ? 1 : 0;
            d += s * s * ((3 * rx) ^ ry);
            if (ry == 0) {
                if (rx == 1) {
                    x = s - 1 - (x & (s - 1));
                    y = s - 1 - (y & (s - 1));
                }
                long t = x;
                x = y;
                y = t;
            }
        }
        return before + d;
    }

    private byte[] bytes(long at, long len) throws IOException {
        if (len < 0 || len > 64 << 20) throw new IOException("bad length");
        byte[] b = new byte[(int) len];
        f.seek(at);
        f.readFully(b);
        return b;
    }

    static byte[] unzip(byte[] b) throws IOException {
        GZIPInputStream in = new GZIPInputStream(new ByteArrayInputStream(b));
        ByteArrayOutputStream o = new ByteArrayOutputStream(b.length * 3);
        byte[] t = new byte[16384];
        for (int n; (n = in.read(t)) > 0; ) o.write(t, 0, n);
        return o.toByteArray();
    }

    @Override public synchronized void close() throws IOException { f.close(); }
}
