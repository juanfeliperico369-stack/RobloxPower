package com.juanfeliperico.brazaletes;

import android.os.Build;
import android.util.Base64;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.io.File;
import java.io.FileOutputStream;
import java.util.Iterator;
import org.json.JSONObject;

/** Puente entre el juego y el aviso de La Tira. Sin internet y sin servicios: guardar dibujos, empezar y parar. */
@CapacitorPlugin(name = "Tira", permissions = @Permission(alias = "avisos", strings = { "android.permission.POST_NOTIFICATIONS" }))
public class TiraPlugin extends Plugin {

    @PluginMethod
    public void prepara(PluginCall call) {
        if (!guarda(call.getString("capas"))) { call.reject("capas"); return; }
        if (Build.VERSION.SDK_INT >= 33 && getPermissionState("avisos") != PermissionState.GRANTED) requestPermissionForAlias("avisos", call, "respuesta");
        else responde(call);
    }

    @PermissionCallback
    private void respuesta(PluginCall call) { if (call != null) responde(call); }

    private void responde(PluginCall call) {
        JSObject o = new JSObject();
        o.put("ok", TiraAviso.puede(getContext()));
        call.resolve(o);
    }

    @PluginMethod
    public void empieza(PluginCall call) {
        guarda(call.getString("capas"));
        if (TiraAviso.empieza(getContext(), call.getString("datos"))) call.resolve(); else call.reject("datos");
    }

    @PluginMethod
    public void para(PluginCall call) {
        JSObject o = new JSObject();
        String d = TiraAviso.para(getContext());
        if (d != null) o.put("datos", d);
        call.resolve(o);
    }

    private boolean guarda(String capas) {
        if (capas == null) return false;
        try {
            File dir = TiraAviso.carpeta(getContext());
            JSONObject o = new JSONObject(capas);
            for (Iterator<String> it = o.keys(); it.hasNext(); ) {
                String k = it.next(), v = o.getString(k);
                if (!k.matches("[feh][0-5]")) continue;
                try (FileOutputStream f = new FileOutputStream(new File(dir, k + ".png"))) { f.write(Base64.decode(v.substring(v.indexOf(',') + 1), Base64.DEFAULT)); }
            }
            return true;
        } catch (Exception e) { return false; }
    }
}
