package com.juanfeliperico.brazaletes;

/**
 * Las cuentas de La Tira con la app cerrada. Son las mismas de src/core.js (tiraVida, tiraDa, tiraPasa, tiraAviso y tiraRuta), todas con
 * números enteros. «node tools/tira-android.js» comprueba, jugada por jugada, que Java y JavaScript den lo mismo.
 */
final class TiraCuenta {
    static final long RITMO = 1200, AUTO = 10, AVISO = 60, COF = 5, COF_MAX = 6, TOPE = 28800000L, LEJOS = 30000;
    long p = 1, g, c, rt = 1, r, j, k, e;
    final long[] q = new long[3];

    static boolean jefe(long p) { return p % 10 == 0; }

    static long vida(long p) { return jefe(p) ? 240 + 20 * Math.min(8, p / 50) : 40 + 10 * (p % 10 / 3); }

    long da(long n) {
        long v = 0;
        g += n;
        while (g >= vida(p)) {
            g -= vida(p);
            if (jefe(p)) j++; else q[(int) rt]++;
            if (p % COF == 0 && k < COF_MAX) k++;
            p++;
            v++;
        }
        return v;
    }

    long pasa(long ms) {
        r += Math.max(0, Math.min(TOPE, ms));
        long n = r / RITMO;
        r -= n * RITMO;
        return da(n * (AUTO + e));
    }

    long aviso() { return da(AVISO); }

    void ruta() { rt = (rt + 1) % 3; }

    /** Qué rival toca: 0 y 1 son los de la ruta; 3, 4 y 5 son los jefes. */
    static int rival(long p) { return jefe(p) ? 3 + (int) (p / 10 % 3) : (p * 7 + (p >> 2)) % 5 < 3 ? 0 : 1; }
}
