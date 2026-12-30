package com.morphelia.jogo;
import android.content.Context;
import android.content.SharedPreferences;
import java.io.*;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import java.util.zip.GZIPInputStream;
import org.json.JSONObject;
/** Atualização automática: o jogo é um arquivo só. Baixa o novo do GitHub, confere e guarda. Não precisa instalar outro APK. */
class Atualiza {
  static final String FONTE = "https://raw.githubusercontent.com/joaovfa19/Morphelia/main/atualizacao/";
  static final int CASCA = 1, MAX = 40000000;
  interface Aviso { void baixando(String versao); }
  final SharedPreferences p; final File jogo, tmp; final String embutida;
  Atualiza(Context c, String versao) {
    p = c.getSharedPreferences("atualizacao", 0); embutida = versao;
    jogo = new File(c.getFilesDir(), "jogo.html"); tmp = new File(c.getFilesDir(), "jogo.tmp");
    // uma versão que não chegou a abrir direito duas vezes seguidas não é usada de novo
    if (p.getInt("tentativas", 0) > 1) p.edit().putString("ruim", p.getString("sha", "")).putInt("tentativas", 0).commit();
  }
  static boolean maior(String a, String b) {
    String[] x = a.split("\\."), y = b.split("\\.");
    for (int i = 0; i < 3; i++) { int u = i < x.length ? Integer.parseInt(x[i]) : 0, v = i < y.length ? Integer.parseInt(y[i]) : 0; if (u != v) return u > v; }
    return false;
  }
  static String sha(InputStream in) throws Exception {
    MessageDigest d = MessageDigest.getInstance("SHA-256"); byte[] b = new byte[65536]; int n;
    try { while ((n = in.read(b)) > 0) d.update(b, 0, n); } finally { in.close(); }
    StringBuilder s = new StringBuilder(); for (byte q : d.digest()) s.append(String.format("%02x", q)); return s.toString();
  }
  boolean baixada() {
    try {
      String v = p.getString("versao", ""), h = p.getString("sha", "");
      return !v.isEmpty() && maior(v, embutida) && !h.equals(p.getString("ruim", "")) && jogo.exists() && sha(new FileInputStream(jogo)).equals(h);
    } catch (Exception e) { return false; }
  }
  /** endereço do que abrir agora */
  String abre(String embutido) {
    if (!baixada()) return embutido;
    p.edit().putInt("tentativas", p.getInt("tentativas", 0) + 1).commit();
    return "file://" + jogo.getAbsolutePath();
  }
  void pronto() { p.edit().putInt("tentativas", 0).apply(); }
  static InputStream pega(String u, int ms) throws Exception {
    HttpURLConnection c = (HttpURLConnection) new URL(u).openConnection();
    c.setConnectTimeout(ms); c.setReadTimeout(ms); c.setUseCaches(false);
    if (c.getResponseCode() != 200) throw new IOException("HTTP " + c.getResponseCode());
    return c.getInputStream();
  }
  /** Devolve "" (nada novo), "nova" (baixou) ou "casca" (precisa de um APK novo). */
  String procura(Aviso a) throws Exception {
    InputStream in = pega(FONTE + "versao.json", 8000); ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] b = new byte[65536]; int n;
    try { while ((n = in.read(b)) > 0 && o.size() < 65536) o.write(b, 0, n); } finally { in.close(); }
    JSONObject v = new JSONObject(o.toString("UTF-8")); String ver = v.getString("versao"), arq = v.getString("arquivo"), h = v.getString("sha256");
    if (!ver.matches("\\d+\\.\\d+\\.\\d+") || !arq.matches("[\\w.-]+") || !h.matches("[0-9a-f]{64}")) throw new IOException("versao.json inválido");
    if (!maior(ver, baixada() ? p.getString("versao", "") : embutida) || h.equals(p.getString("ruim", ""))) return "";
    if (v.optInt("casca", 1) > CASCA) return "casca";
    a.baixando(ver);
    in = new GZIPInputStream(pega(FONTE + arq, 20000)); OutputStream f = new FileOutputStream(tmp); int t = 0;
    try { while ((n = in.read(b)) > 0) { t += n; if (t > MAX) throw new IOException("grande demais"); f.write(b, 0, n); } } finally { in.close(); f.close(); }
    if (!sha(new FileInputStream(tmp)).equals(h)) { tmp.delete(); throw new IOException("arquivo não confere"); }
    if (!tmp.renameTo(jogo)) throw new IOException("não gravou");
    p.edit().putString("versao", ver).putString("sha", h).putInt("tentativas", 0).commit(); return "nova";
  }
}
