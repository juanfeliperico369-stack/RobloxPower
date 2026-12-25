# Prepara las letras del juego: recorta cada fuente (todas OFL 1.1) a los caracteres que se usan y la renombra por dentro
# (la OFL no deja usar el «Reserved Font Name» en una versión modificada). Solo hace falta repetirlo si cambian los textos ja/zh o las fuentes.
#   pip install fonttools brotli
#   npm i @fontsource/londrina-solid @fontsource-variable/shantell-sans @fontsource/yanone-kaffeesatz @fontsource/reggae-one @fontsource/zcool-kuaile @fontsource/noto-emoji
#   python3 tools/fuentes.py <carpeta node_modules>
import sys, os, glob, json, tempfile
from fontTools.ttLib import TTFont
from fontTools import subset, merge
from fontTools.varLib import instancer
NM, R = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
LATIN = set(range(0x20, 0x7F)) | set(range(0xA0, 0x100)) | {0x152, 0x153, 0x178, 0x2013, 0x2014, 0x2018, 0x2019, 0x201C, 0x201D, 0x2022, 0x2026, 0x2039, 0x203A, 0x20AC, 0x2212, 0xD7}
CIRIL = set(range(0x410, 0x450)) | {0x401, 0x451}
def cortas(lang, n):  # títulos y botones: las frases cortas
    d = json.load(open(R + '/i18n/' + lang + '.json', encoding='utf-8')); s = set()
    def ve(v):
        if isinstance(v, str):
            if len(v) <= n: s.update(map(ord, v))
        elif isinstance(v, dict): [ve(q) for q in v.values()]
        elif isinstance(v, list): [ve(q) for q in v]
    ve(d); return {c for c in s if c > 0x2E7F}
def recorta(f, cps):
    o = subset.Options(); o.layout_features = ['kern', 'liga', 'mark', 'mkmk', 'ccmp', 'locl']; o.hinting = False; o.notdef_outline = True; o.name_IDs = [0, 1, 2, 13, 14]; o.drop_tables += ['STAT', 'MVAR'] if 'fvar' not in f else []
    s = subset.Subsetter(o); s.populate(unicodes=cps); s.subset(f); return f
def une(files, cps):
    tmp = tempfile.mkdtemp(); ok = []
    for i, p in enumerate(files):
        f = TTFont(p); q = cps & set(f.getBestCmap() or {})
        if not q: continue
        cps = cps - q; f = recorta(f, q); f.flavor = None
        for t in ('vhea', 'vmtx', 'VORG', 'GSUB', 'GPOS', 'GDEF', 'BASE'):
            if len(files) > 3 and t in f: del f[t]
        n = tmp + '/%d.ttf' % i; f.save(n); ok.append(n)
    if cps: print('   sin letra:', ''.join(map(chr, sorted(cps)))[:80])
    return merge.Merger().merge(ok) if len(ok) > 1 else TTFont(ok[0])
def guarda(f, nombre, out):
    for r in f['name'].names:
        if r.nameID in (1, 3, 4, 6, 16): r.string = nombre.replace(' ', '') if r.nameID == 6 else nombre
    f.flavor = 'woff2'; f.save(R + '/src/fonts/' + out); print(out, os.path.getsize(R + '/src/fonts/' + out), 'bytes', len(f.getBestCmap()), 'letras')
g = lambda p: sorted(glob.glob(NM + '/' + p))
L9 = g('@fontsource/londrina-solid/files/londrina-solid-latin-900-normal.woff2') + g('@fontsource/londrina-solid/files/londrina-solid-extra-900-normal.woff2')
guarda(une(L9, set(LATIN)), 'Rotulo BDP', 'titulos.woff2')
guarda(une(g('@fontsource/yanone-kaffeesatz/files/yanone-kaffeesatz-cyrillic-700-normal.woff2'), set(CIRIL)), 'Rotulo BDP Ru', 'titulos-ru.woff2')
guarda(une(g('@fontsource/reggae-one/files/reggae-one-japanese-400-normal*.woff2') + g('@fontsource/reggae-one/files/reggae-one-[0-9]*-400-normal.woff2'), cortas('ja', 16)), 'Rotulo BDP Ja', 'titulos-ja.woff2')
guarda(une(g('@fontsource/zcool-kuaile/files/zcool-kuaile-chinese-simplified-400-normal*.woff2') + g('@fontsource/zcool-kuaile/files/zcool-kuaile-[0-9]*-400-normal.woff2'), cortas('zh', 12)), 'Rotulo BDP Zh', 'titulos-zh.woff2')
SH = '@fontsource-variable/shantell-sans/files/shantell-sans-%s-wght-normal.woff2'
for sub, cps, out, n in (('latin', LATIN, 'cuerpo.woff2', 'Marcador BDP'), ('cyrillic', CIRIL, 'cuerpo-ru.woff2', 'Marcador BDP Ru')):
    f = recorta(TTFont(NM + '/' + SH % sub), set(cps)); t = tempfile.mktemp('.ttf'); f.flavor = None; f.save(t); guarda(instancer.instantiateVariableFont(TTFont(t), {'wght': (400, 800)}), n, out)
# Iconos: Noto Emoji (una sola tinta) en lugar de los emojis del sistema, que cambian en cada teléfono. Se buscan solos en el código.
usados = set()
for p in [os.path.join(b, f) for b, _, fs in os.walk(R + '/src') for f in fs if f.endswith(('.js', '.html', '.css'))]:
    usados |= {ord(c) for c in open(p, encoding='utf-8').read() if ord(c) >= 0x1F000 or 0x2190 <= ord(c) < 0x2C00}
guarda(une(g('@fontsource/noto-emoji/files/noto-emoji-emoji-700-normal.woff2'), usados), 'Iconos BDP', 'iconos.woff2')
