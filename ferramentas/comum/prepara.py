# Transforma o HTML do artifact Morphelia na versão offline (um HTML para o PC, outro para o Android).
# Uso: python3 prepara.py jogo.html   ->  windows/app/jogo.html  e  android/assets/jogo.html
import base64,re,pathlib,sys
P=pathlib.Path(__file__).resolve().parent; R=P.parent
t=pathlib.Path(sys.argv[1]).read_text('utf8')
i=t.find('<!doctype html>\n<html lang'); assert i>=0; t=t[i:]
def troca(a,b):
    global t
    assert t.count(a)==1,(t.count(a),a[:60]); t=t.replace(a,b)
F=[('Jacquard 24','jacquard-24'),('Pixelify Sans','pixelify-sans')]
LAT='U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'
EXT='U+0100-0130,U+0132-0151,U+0154-02BA,U+1E00-1E9F,U+1EF2-1EFF,U+20A0-20AB,U+2113'
css=''.join("@font-face{font-family:'%s';src:url(data:font/woff2;base64,%s) format('woff2');unicode-range:%s}\n"%(n,base64.b64encode((P/f'{a}-{s}-400-normal.woff2').read_bytes()).decode(),u) for n,a in F for s,u in(('latin',LAT),('latin-ext',EXT)))
m=re.findall(r'<link href="https://fonts\.googleapis[^>]*>',t); assert len(m)==1
troca(m[0],'<style>'+css+'</style>\n<script>\n'+(P/'ponte.js').read_text('utf8')+'</script>')
assert not re.search(r'(src|href)="https?:|url\(https?:|@import',t)
for d in('windows/app','android/assets'): (R/d).mkdir(parents=True,exist_ok=True);(R/d/'jogo.html').write_text(t,'utf8')
print('ok, versão',re.search(r"VERSAO='([^']+)'",t)[1],len(t))
