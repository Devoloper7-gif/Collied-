public class WideDspHolder {
  /** Mirror of NativePlayer.WideDsp in .github/workflows/build.yml — thread-safe, denormal-safe, soft-limited. */
  public static final class WideDsp {
    static final double FC = 150.0;
    static final class Coeffs {
      final double b0L, b1L, b2L, a1L, a2L, b0H, b1H, b2H, a1H, a2H;
      final float alpha;
      Coeffs(int rate) {
        int r = Math.max(8000, Math.min(384000, rate));
        double w = 2 * Math.PI * FC / r, cs = Math.cos(w), al = Math.sin(w) / (2 * 0.70710678118), a0 = 1 + al;
        a1L = a1H = -2 * cs / a0; a2L = a2H = (1 - al) / a0;
        b0L = (1 - cs) / 2 / a0; b1L = (1 - cs) / a0; b2L = b0L;
        b0H = (1 + cs) / 2 / a0; b1H = -(1 + cs) / a0; b2H = b0H;
        alpha = (float) (1.0 - Math.exp(-1.0 / (0.011 * r)));
      }
    }
    private volatile Coeffs cf = new Coeffs(44100);
    private volatile boolean needReset = false;
    private final double[][] z1 = new double[4][2], z2 = new double[4][2];
    float width = 1f, wet = 0f;
    void configure(int rate) {
      if (rate <= 0) rate = 44100;
      cf = new Coeffs(rate);
      needReset = true;
    }
    void reset() {
      for (double[] a : z1) { a[0] = 0; a[1] = 0; }
      for (double[] a : z2) { a[0] = 0; a[1] = 0; }
      needReset = false;
    }
    private static double flush(double v) { return (!Double.isFinite(v) || Math.abs(v) < 1e-20) ? 0.0 : v; }
    private double bq(Coeffs c, int k, int t, double x) {
      double b0 = t == 0 ? c.b0L : c.b0H, b1 = t == 0 ? c.b1L : c.b1H, b2 = t == 0 ? c.b2L : c.b2H;
      double a1 = t == 0 ? c.a1L : c.a1H, a2 = t == 0 ? c.a2L : c.a2H;
      double y = flush(b0 * x + z1[k][t]);
      z1[k][t] = flush(b1 * x - a1 * y + z2[k][t]);
      z2[k][t] = flush(b2 * x - a2 * y);
      return y;
    }
    void frame(float l, float r, float target, float w, float[] out) {
      Coeffs c = cf;
      if (needReset) reset();
      if (!Float.isFinite(l)) l = 0f;
      if (!Float.isFinite(r)) r = 0f;
      if (!Float.isFinite(target)) target = 0f;
      if (!Float.isFinite(w)) w = 1f;
      w = Math.max(0.5f, Math.min(2.5f, w));
      target = Math.max(0f, Math.min(1f, target));
      width += (w - width) * c.alpha; wet += (target - wet) * c.alpha;
      double lowL = bq(c, 1, 0, bq(c, 0, 0, l)), lowR = bq(c, 3, 0, bq(c, 2, 0, r));
      double hiL = bq(c, 1, 1, bq(c, 0, 1, l)), hiR = bq(c, 3, 1, bq(c, 2, 1, r));
      double low = 0.5 * (lowL + lowR), m = 0.5 * (hiL + hiR), s = 0.5 * (hiL - hiR) * width;
      double comp = 1.0 / (1.0 + 0.2 * (width - 1.0));
      double ol = (low + m + s) * comp, or = (low + m - s) * comp;
      double a = wet, b = 1 - wet;
      double yl = l * b + ol * a, yr = r * b + or * a;
      if (!Double.isFinite(yl) || !Double.isFinite(yr)) { reset(); yl = l; yr = r; }
      if (a > 0.0001) {
        if (Math.abs(yl) > 0.92) yl = Math.tanh(yl);
        if (Math.abs(yr) > 0.92) yr = Math.tanh(yr);
      }
      out[0] = (float) yl; out[1] = (float) yr;
    }
  }
}
