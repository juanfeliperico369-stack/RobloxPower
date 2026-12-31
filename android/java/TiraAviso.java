package com.juanfeliperico.brazaletes;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.Rect;
import android.graphics.Typeface;
import android.os.Build;
import android.os.SystemClock;
import java.io.File;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * La Tira en la barra de notificaciones: un aviso callado con el dibujo de la pelea y dos botones (Golpe y Ruta). Tocarlo abre el juego.
 * No deja nada encendido: el avance se calcula con el reloj, y cada 15 minutos (sin despertar el teléfono) se vuelve a dibujar.
 */
public class TiraAviso extends BroadcastReceiver {

    private static final int ID = 7301;
    private static final String CANAL = "tira", GOLPE = "golpe", RUTA = "ruta", TIC = "tic", QUITA = "quita";

    @Override
    public void onReceive(Context c, Intent i) {
        String a = i.getAction();
        synchronized (TiraAviso.class) {
            JSONObject o = lee(c);
            if (o == null || !caja(c).getBoolean("on", false)) { alarma(c, false); return; }
            if (QUITA.equals(a)) { caja(c).edit().putBoolean("on", false).apply(); alarma(c, false); return; }
            try {
                TiraCuenta t = cuenta(o);
                boolean sigue = avanza(o, t, System.currentTimeMillis());
                if (GOLPE.equals(a) || RUTA.equals(a)) {
                    if (GOLPE.equals(a)) { if (t.p - o.getLong("p0") < TiraCuenta.LEJOS) t.aviso(); } else t.ruta();
                    long ya = System.currentTimeMillis();
                    o.put("ini", ya).put("ts", ya);
                    sigue = true;
                }
                escribe(c, o, t);
                muestra(c, o, t, GOLPE.equals(a), sigue);
                if (!sigue) alarma(c, false); else if (!TIC.equals(a)) alarma(c, true);
            } catch (JSONException e) { para(c); }
        }
    }

    static File carpeta(Context c) { File d = new File(c.getFilesDir(), "tira"); d.mkdirs(); return d; }

    static boolean puede(Context c) { return c.getSystemService(NotificationManager.class).areNotificationsEnabled(); }

    static synchronized boolean empieza(Context c, String datos) {
        try {
            JSONObject o = new JSONObject(datos);
            TiraCuenta t = cuenta(o);
            long ya = System.currentTimeMillis();
            o.put("ini", ya).put("ts", ya).put("p0", t.p);
            escribe(c, o, t);
            caja(c).edit().putBoolean("on", true).apply();
            if (puede(c)) { muestra(c, o, t, false, true); alarma(c, true); }
            return true;
        } catch (Exception e) { return false; }
    }

    /** Al volver al juego: se cobra el tiempo que falta, se quita el aviso y se entrega la cuenta. */
    static synchronized String para(Context c) {
        alarma(c, false);
        c.getSystemService(NotificationManager.class).cancel(ID);
        JSONObject o = lee(c);
        if (o == null) return null;
        String r = null;
        try {
            TiraCuenta t = cuenta(o);
            avanza(o, t, System.currentTimeMillis());
            pon(o, t);
            r = o.toString();
        } catch (JSONException e) { /* una cuenta dañada no se entrega */ }
        caja(c).edit().clear().apply();
        return r;
    }

    /** Suma el tiempo pasado, hasta 8 horas desde que saliste o desde tu último toque. Devuelve si el héroe sigue despierto. */
    private static boolean avanza(JSONObject o, TiraCuenta t, long ya) throws JSONException {
        long fin = Math.min(ya, o.getLong("ini") + TiraCuenta.TOPE), ts = o.getLong("ts");
        if (fin > ts && t.p - o.getLong("p0") < TiraCuenta.LEJOS) { t.pasa(fin - ts); o.put("ts", fin); }
        return ya < o.getLong("ini") + TiraCuenta.TOPE;
    }

    private static SharedPreferences caja(Context c) { return c.getSharedPreferences("tira", Context.MODE_PRIVATE); }

    private static JSONObject lee(Context c) {
        String s = caja(c).getString("datos", null);
        try { return s == null ? null : new JSONObject(s); } catch (JSONException e) { return null; }
    }

    private static void escribe(Context c, JSONObject o, TiraCuenta t) throws JSONException { pon(o, t); caja(c).edit().putString("datos", o.toString()).apply(); }

    private static TiraCuenta cuenta(JSONObject o) throws JSONException {
        JSONObject s = o.getJSONObject("t");
        JSONArray q = s.getJSONArray("q");
        TiraCuenta t = new TiraCuenta();
        t.p = Math.max(1, s.getLong("p")); t.g = s.getLong("g"); t.c = s.getLong("c"); t.rt = Math.floorMod(s.getLong("rt"), 3L); t.r = s.getLong("r"); t.j = s.getLong("j"); t.k = s.getLong("k"); t.e = s.getLong("e");
        for (int i = 0; i < 3; i++) t.q[i] = q.getLong(i);
        return t;
    }

    private static void pon(JSONObject o, TiraCuenta t) throws JSONException {
        JSONArray q = new JSONArray();
        for (long x : t.q) q.put(x);
        o.put("t", new JSONObject().put("p", t.p).put("g", t.g).put("c", t.c).put("rt", t.rt).put("r", t.r).put("j", t.j).put("k", t.k).put("e", t.e).put("q", q));
    }

    private static PendingIntent boton(Context c, String a) {
        return PendingIntent.getBroadcast(c, 0, new Intent(c, TiraAviso.class).setAction(a), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private static void alarma(Context c, boolean on) {
        AlarmManager m = c.getSystemService(AlarmManager.class);
        PendingIntent p = boton(c, TIC);
        m.cancel(p);
        long q = AlarmManager.INTERVAL_FIFTEEN_MINUTES;
        if (on) m.setInexactRepeating(AlarmManager.ELAPSED_REALTIME, SystemClock.elapsedRealtime() + q, q, p);
    }

    private static void muestra(Context c, JSONObject o, TiraCuenta t, boolean pega, boolean sigue) throws JSONException {
        NotificationManager m = c.getSystemService(NotificationManager.class);
        JSONObject tx = o.getJSONObject("tx");
        NotificationChannel k = new NotificationChannel(CANAL, tx.getString("no"), NotificationManager.IMPORTANCE_LOW);
        k.setShowBadge(false);
        k.setSound(null, null);
        m.createNotificationChannel(k);
        String ti = tx.getString("ti") + " " + t.p, de = !sigue ? tx.getString("de") : tx.getJSONArray("ru").getString((int) t.rt) + (t.k > 0 ? " · " + t.k + " " + tx.getString("so") : "");
        Intent ab = c.getPackageManager().getLaunchIntentForPackage(c.getPackageName());
        Notification.Builder b = new Notification.Builder(c, CANAL)
            .setSmallIcon(R.drawable.ic_tira).setColor(0xFFE0262F).setContentTitle(ti).setContentText(de)
            .setOnlyAlertOnce(true).setShowWhen(false).setCategory(Notification.CATEGORY_PROGRESS).setVisibility(Notification.VISIBILITY_PUBLIC)
            .setContentIntent(PendingIntent.getActivity(c, 0, ab, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE))
            .setDeleteIntent(boton(c, QUITA))
            .addAction(new Notification.Action.Builder(null, tx.getString("go"), boton(c, GOLPE)).build())
            .addAction(new Notification.Action.Builder(null, tx.getString("cr"), boton(c, RUTA)).build());
        Bitmap f = dibuja(c, o, t, pega);
        if (f != null) {
            Notification.BigPictureStyle s = new Notification.BigPictureStyle().bigPicture(f).setBigContentTitle(ti).setSummaryText(de);
            if (Build.VERSION.SDK_INT >= 31) s.showBigPictureWhenCollapsed(true);
            b.setStyle(s);
        }
        try { m.notify(ID, b.build()); } catch (SecurityException e) { /* le quitaron el permiso */ }
    }

    /** Apila las piezas que dibujó el juego (fondo, rival y héroe) y pinta encima el número y la vida. */
    private static Bitmap dibuja(Context c, JSONObject o, TiraCuenta t, boolean pega) throws JSONException {
        boolean je = TiraCuenta.jefe(t.p);
        int r = TiraCuenta.rival(t.p), e = je ? r : o.getJSONArray("f").getJSONArray((int) t.rt).getInt(r);
        Bitmap b = Bitmap.createBitmap(640, 320, Bitmap.Config.RGB_565);
        Canvas q = new Canvas(b);
        Paint n = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.FILTER_BITMAP_FLAG);
        for (String s : new String[] { "f" + (je ? 3 : t.rt), "e" + e, "h" + (pega ? 1 : 0) }) {
            Bitmap x = BitmapFactory.decodeFile(new File(carpeta(c), s + ".png").getPath());
            if (x == null) return null;
            q.drawBitmap(x, null, new Rect(0, 0, 640, 320), n);
            x.recycle();
        }
        float v = 1f - (float) t.g / TiraCuenta.vida(t.p);
        n.setColor(0xFF0B0B0F); q.drawRect(352, 26, 560, 48, n);
        n.setColor(je ? 0xFFF0B429 : 0xFFE0262F); q.drawRect(356, 30, 356 + 200 * v, 44, n);
        String s = (je ? o.getJSONObject("tx").getString("je") + " · " : "Nº ") + t.p;
        n.setTypeface(Typeface.DEFAULT_BOLD); n.setTextSize(30);
        float w = n.measureText(s) + 24;
        n.setColor(0xFF0B0B0F); q.drawRect(14, 14, 20 + w, 62, n);
        n.setColor(0xFFF2E8D5); q.drawRect(17, 17, 17 + w, 59, n);
        n.setColor(0xFF0B0B0F); q.drawText(s, 29, 49, n);
        return b;
    }
}
