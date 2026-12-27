public class T {
  static int fails=0;
  static void check(String n,boolean ok,String d){System.out.println((ok?"PASS ":"FAIL ")+n+"  "+d);if(!ok)fails++;}
  static double[] run(double fl,double fr,double phR,float width,double amp){
    WideDspHolder.WideDsp d=new WideDspHolder.WideDsp();int rate=44100;d.configure(rate);float[] o=new float[2];
    d.width=width;d.wet=1f;int N=rate*3;double sl=0,sr=0,sm=0,ss=0;int c=0;
    for(int i=0;i<N;i++){float l=(float)(amp*Math.sin(2*Math.PI*fl*i/rate)),r=(float)(amp*Math.sin(2*Math.PI*fr*i/rate+phR));
      d.frame(l,r,1f,width,o);
      if(i>=N-rate){sl+=o[0]*o[0];sr+=o[1]*o[1];double m=(o[0]+o[1])/2,s=(o[0]-o[1])/2;sm+=m*m;ss+=s*s;c++;}}
    return new double[]{Math.sqrt(sl/c),Math.sqrt(sr/c),Math.sqrt(sm/c),Math.sqrt(ss/c)};
  }
  static double rmsIn(double amp){return amp/Math.sqrt(2);}
  public static void main(String[] a) throws Exception {
    float g=1.8f;double comp=1.0/(1.0+0.2*(g-1.0));
    double[] r=run(60,60,0,g,0.5);check("centred 60Hz level",Math.abs(r[0]/(rmsIn(0.5)*comp)-1)<0.03&&Math.abs(r[0]-r[1])<1e-4,String.format("L=%.4f R=%.4f expect %.4f",r[0],r[1],rmsIn(0.5)*comp));
    r=run(60,0,0,g,0.5);check("hard-left 60Hz goes mono",Math.abs(r[0]-r[1])<0.10*r[0]&&r[3]<0.06*r[2],String.format("L=%.4f R=%.4f side=%.5f",r[0],r[1],r[3]));
    r=run(1000,1000,Math.PI,g,0.4);double sIn=0.4/Math.sqrt(2);check("1kHz side gain = width",Math.abs(r[3]/(sIn*g*comp)-1)<0.03&&r[2]<0.01*r[3],String.format("side=%.4f expect %.4f mid=%.5f",r[3],sIn*g*comp,r[2]));
    r=run(1000,1000,0,g,0.4);check("centred 1kHz mono-safe",Math.abs(r[2]/(0.4/Math.sqrt(2)*comp)-1)<0.03&&r[3]<1e-4,String.format("mid=%.4f expect %.4f side=%.6f",r[2],0.4/Math.sqrt(2)*comp,r[3]));
    double worst=0;for(double f:new double[]{20,50,100,140,150,160,200,400,1000,4000,8000}){r=run(f,f,0,1f,0.5);double db=20*Math.log10(r[0]/rmsIn(0.5));worst=Math.max(worst,Math.abs(db));}
    check("crossover flat (g=1, centred) within 0.5 dB",worst<0.5,String.format("worst %.3f dB",worst));
    r=run(60,60,Math.PI,g,0.4);check("60Hz out-of-phase side removed",r[3]<0.05*(0.4/Math.sqrt(2)),String.format("side=%.4f (input %.4f)",r[3],0.4/Math.sqrt(2)));
    WideDspHolder.WideDsp d=new WideDspHolder.WideDsp();d.configure(48000);d.width=1.8f;d.wet=1f;float[] o=new float[2];java.util.Random rnd=new java.util.Random(1);boolean bad=false;double pk=0;
    for(int i=0;i<480000;i++){float l=rnd.nextBoolean()?1f:-1f,rr=rnd.nextBoolean()?1f:-1f;d.frame(l,rr,1f,1.8f,o);if(!Float.isFinite(o[0])||!Float.isFinite(o[1]))bad=true;pk=Math.max(pk,Math.max(Math.abs(o[0]),Math.abs(o[1])));}
    check("no NaN/Inf & soft-limited on full-scale noise",!bad&&pk<=1.01,String.format("peak %.3f",pk));
    d=new WideDspHolder.WideDsp();d.configure(44100);d.wet=0f;boolean same=true;for(int i=0;i<1000;i++){float l=(float)Math.sin(i*.1),rr=(float)Math.cos(i*.07);d.frame(l,rr,0f,1f,o);if(Math.abs(o[0]-l)>1e-6||Math.abs(o[1]-rr)>1e-6)same=false;}
    check("wet=0 passes input through",same,"");
    d=new WideDspHolder.WideDsp();d.configure(44100);d.width=1.8f;double maxJ=0;float prev=0;for(int i=0;i<44100;i++){float l=(float)(0.5*Math.sin(2*Math.PI*440*i/44100.0)),rr=(float)(0.5*Math.sin(2*Math.PI*440*i/44100.0+1.0));d.frame(l,rr,i<22050?0f:1f,1.8f,o);if(i>0)maxJ=Math.max(maxJ,Math.abs(o[0]-prev));prev=o[0];}
    check("switching on is smooth (max step per sample)",maxJ<0.1,String.format("max step %.4f",maxJ));
    // P0 regression 1: NaN/Inf input recovery
    d=new WideDspHolder.WideDsp();d.configure(48000);d.wet=1f;d.width=1.8f;
    d.frame(Float.NaN, Float.POSITIVE_INFINITY, 1f, 1.8f, o);
    boolean nanPoisoned=false;
    for(int i=0;i<10000;i++){d.frame(0.25f,-0.25f,1f,1.8f,o);if(!Float.isFinite(o[0])||!Float.isFinite(o[1]))nanPoisoned=true;}
    check("NaN/Inf input does not poison state",!nanPoisoned,"");
    // P0 regression 2: Extreme sample rates (0, -48000, 8000, 192000)
    boolean rateOk=true;
    for(int sr:new int[]{0,-48000,8000,192000}){d=new WideDspHolder.WideDsp();d.configure(sr);d.wet=1f;for(int i=0;i<4000;i++){d.frame(0.5f,-0.5f,1f,1.8f,o);if(!Float.isFinite(o[0])||!Float.isFinite(o[1])||Math.abs(o[0])>1.01||Math.abs(o[1])>1.01)rateOk=false;}}
    check("extreme sample rates safe",rateOk,"");
    // P0 regression 3: Multi-thread configure()/frame() race
    final WideDspHolder.WideDsp rd=new WideDspHolder.WideDsp();rd.configure(44100);rd.wet=1f;
    final java.util.concurrent.atomic.AtomicBoolean run=new java.util.concurrent.atomic.AtomicBoolean(true);
    final java.util.concurrent.atomic.AtomicBoolean raceBad=new java.util.concurrent.atomic.AtomicBoolean(false);
    Thread conf=new Thread(()->{int[] srs={8000,44100,48000,192000};int k=0;while(run.get()){rd.configure(srs[(k++)%srs.length]);}});
    conf.start();
    float[] ro=new float[2];double racePk=0;
    for(int i=0;i<300000;i++){rd.frame(0.6f,-0.6f,1f,1.9f,ro);if(!Float.isFinite(ro[0])||!Float.isFinite(ro[1])||Math.abs(ro[0])>1.01||Math.abs(ro[1])>1.01)raceBad.set(true);racePk=Math.max(racePk,Math.max(Math.abs(ro[0]),Math.abs(ro[1])));}
    run.set(false);conf.join();
    check("multi-thread configure/frame race-free",!raceBad.get(),String.format("peak %.3f",racePk));
    // P0 regression 4: Silence/denormal performance sanity
    d=new WideDspHolder.WideDsp();d.configure(48000);d.wet=1f;d.width=1.8f;
    for(int i=0;i<4000;i++)d.frame(0.5f,-0.5f,1f,1.8f,o);
    long t0=System.nanoTime();
    for(int i=0;i<480000;i++)d.frame(0f,0f,1f,1.8f,o);
    long silMs=(System.nanoTime()-t0)/1000000L;
    check("silence denormal-free (<120ms for 10s@48k)",silMs<120,String.format("elapsed %d ms",silMs));
    System.out.println(fails==0?"ALL PASS":("FAILS: "+fails));System.exit(fails==0?0:1);
  }
}
