public class WideDspHolder {
public static final class WideDsp {
                  static final double FC = 150.0;
                  private double[] b0 = new double[2], b1 = new double[2], b2 = new double[2], a1 = new double[2], a2 = new double[2];   // [0] low-pass, [1] high-pass (Butterworth 2nd order; two in a row = Linkwitz-Riley 4th order)
                  private final double[][] z1 = new double[4][2], z2 = new double[4][2];                                               // [channel*2 + stage][low/high]
                  float width = 1f, wet = 0f;
                  void configure(int rate) {
                      double w = 2 * Math.PI * FC / rate, cs = Math.cos(w), al = Math.sin(w) / (2 * 0.70710678118), a0 = 1 + al;
                      a1[0] = a1[1] = -2 * cs / a0; a2[0] = a2[1] = (1 - al) / a0;
                      b0[0] = (1 - cs) / 2 / a0; b1[0] = (1 - cs) / a0; b2[0] = b0[0];
                      b0[1] = (1 + cs) / 2 / a0; b1[1] = -(1 + cs) / a0; b2[1] = b0[1];
                      for (double[] a : z1) { a[0] = 0; a[1] = 0; } for (double[] a : z2) { a[0] = 0; a[1] = 0; }
                  }
                  private double bq(int k, int t, double x) {                      // k = channel*2+stage, t = 0 low / 1 high
                      double y = b0[t] * x + z1[k][t]; z1[k][t] = b1[t] * x - a1[t] * y + z2[k][t]; z2[k][t] = b2[t] * x - a2[t] * y; return y;
                  }
                  /** One stereo frame in, one out (values -1..1). target = wanted wet amount 0..1, w = wanted width. */
                  void frame(float l, float r, float target, float w, float[] out) {
                      width += (w - width) * 0.002f; wet += (target - wet) * 0.002f;
                      double lowL = bq(1, 0, bq(0, 0, l)), lowR = bq(3, 0, bq(2, 0, r));
                      double hiL = bq(1, 1, bq(0, 1, l)), hiR = bq(3, 1, bq(2, 1, r));
                      double low = 0.5 * (lowL + lowR), m = 0.5 * (hiL + hiR), s = 0.5 * (hiL - hiR) * width;
                      double comp = 1.0 / (1.0 + 0.2 * (width - 1.0));
                      double ol = (low + m + s) * comp, or = (low + m - s) * comp;
                      double a = wet, b = 1 - wet;
                      out[0] = (float) (l * b + ol * a); out[1] = (float) (r * b + or * a);
                  }
              }
              
}
