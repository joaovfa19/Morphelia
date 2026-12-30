package com.morphelia.jogo;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.DialogInterface;
import android.content.Intent;
import android.net.Uri;
import android.graphics.Color;
import android.media.AudioManager;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.WindowManager;
import android.webkit.*;
import android.widget.FrameLayout;
import android.widget.TextView;
import java.util.Locale;
public class Jogo extends Activity {
  // Os saves ficam ligados a este endereço, ao nome do pacote e à chave de assinatura. NÃO mudar nenhum dos três.
  static final String URL = "file:///android_asset/jogo.html";
  static final String PAGINA = "https://github.com/joaovfa19/Morphelia/releases/latest";
  WebView w; TextView aviso; Atualiza at; boolean abriu;
  static final String[][] LG = {
    {"en", "Looking for an update", "Downloading version ", "A new Morphelia app is available", "The new version needs the new app. Install it over this one and your saves are kept. Open the page to download it?", "Open", "Not now"},
    {"pt", "Procurando atualização", "Baixando a versão ", "Há um aplicativo Morphelia novo", "A versão nova precisa do aplicativo novo. Instale por cima deste, e seus saves continuam. Abrir a página para baixar?", "Abrir", "Agora não"},
    {"es", "Buscando actualización", "Descargando la versión ", "Hay una aplicación Morphelia nueva", "La versión nueva necesita la aplicación nueva. Instálala sobre esta y tus partidas se conservan. ¿Abrir la página para descargarla?", "Abrir", "Ahora no"},
    {"fr", "Recherche de mise à jour", "Téléchargement de la version ", "Une nouvelle application Morphelia est disponible", "La nouvelle version a besoin de la nouvelle application. Installe-la par-dessus celle-ci : tes sauvegardes sont conservées. Ouvrir la page pour la télécharger ?", "Ouvrir", "Pas maintenant"}};
  String[] lg() { for (String[] l : LG) if (l[0].equals(Locale.getDefault().getLanguage())) return l; return LG[0]; }
  // o jogo fala com a casca só por aqui: guarda uma cópia dos saves e avisa que abriu
  class Cofre {
    @JavascriptInterface public String le() { return getSharedPreferences("cofre", 0).getString("saves", ""); }
    @JavascriptInterface public void guarda(String s) { if (s != null && s.length() < 4000000) getSharedPreferences("cofre", 0).edit().putString("saves", s).apply(); }
    @JavascriptInterface public void pronto() { at.pronto(); }
  }
  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    setVolumeControlStream(AudioManager.STREAM_MUSIC);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    w = new WebView(this);
    w.setBackgroundColor(Color.BLACK);
    w.setOverScrollMode(View.OVER_SCROLL_NEVER);
    w.setVerticalScrollBarEnabled(false); w.setHorizontalScrollBarEnabled(false);
    w.setHapticFeedbackEnabled(false);
    w.setOnLongClickListener(new View.OnLongClickListener() { public boolean onLongClick(View v) { return true; } });
    WebSettings s = w.getSettings();
    s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true);
    s.setMediaPlaybackRequiresUserGesture(false);
    s.setAllowFileAccess(true); // o padrão é não, e o jogo mora nos arquivos do próprio app
    s.setBlockNetworkLoads(true); // a página do jogo não usa internet: só a atualização, na casca
    s.setTextZoom(100); s.setSupportZoom(false); s.setUseWideViewPort(true);
    w.setWebViewClient(new WebViewClient() {
      @Override public boolean shouldOverrideUrlLoading(WebView v, String u) { return true; }
    });
    w.addJavascriptInterface(new Cofre(), "COFRE");
    FrameLayout f = new FrameLayout(this); f.setBackgroundColor(Color.BLACK); f.addView(w);
    aviso = new TextView(this); aviso.setTextColor(0xFF8C8C8C); aviso.setTextSize(16); aviso.setGravity(Gravity.CENTER); aviso.setText(lg()[1]); f.addView(aviso);
    setContentView(f);
    telaCheia();
    String v = "0.0.0"; try { v = getPackageManager().getPackageInfo(getPackageName(), 0).versionName; } catch (Exception e) {}
    at = new Atualiza(this, v);
    procura();
  }
  // Procura a versão nova antes de abrir. Sem internet ou com internet lenta, abre a que já tem em 3 segundos, e a nova fica para a próxima vez
  void procura() {
    final boolean[] baixando = {false};
    final Runnable abre = new Runnable() { public void run() { if (abriu || isFinishing()) return; abriu = true; aviso.setVisibility(View.GONE); w.loadUrl(at.abre(URL)); w.requestFocus(); } };
    w.postDelayed(new Runnable() { public void run() { if (!baixando[0]) abre.run(); } }, 3000);
    w.postDelayed(abre, 25000);
    new Thread() { public void run() {
      String r = "";
      try { r = at.procura(new Atualiza.Aviso() { public void baixando(final String v) { baixando[0] = true; runOnUiThread(new Runnable() { public void run() { aviso.setText(lg()[2] + v); } }); } }); } catch (Exception e) {}
      final boolean casca = r.equals("casca");
      runOnUiThread(new Runnable() { public void run() { abre.run(); if (casca && !isFinishing()) pergunta(); } });
    } }.start();
  }
  void pergunta() {
    final String[] l = lg();
    new AlertDialog.Builder(this).setTitle(l[3]).setMessage(l[4]).setNegativeButton(l[6], null).setPositiveButton(l[5], new DialogInterface.OnClickListener() {
      public void onClick(DialogInterface d, int i) { try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(PAGINA))); } catch (Exception e) {} }
    }).show();
  }
  void telaCheia() {
    getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN
      | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
      | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
  }
  @Override public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if (f) telaCheia(); }
  // Voltar: fecha o que estiver aberto ou pausa; no menu inicial, sai
  @Override public void onBackPressed() {
    if (!abriu) { moveTaskToBack(true); return; }
    w.evaluateJavascript("window.APP?APP.voltar():0", new ValueCallback<String>() {
      public void onReceiveValue(String r) { if (!"1".equals(r)) moveTaskToBack(true); }
    });
  }
  @Override protected void onPause() { super.onPause(); w.onPause(); }
  @Override protected void onResume() { super.onResume(); w.onResume(); telaCheia(); }
  @Override protected void onDestroy() { w.destroy(); super.onDestroy(); }
}
