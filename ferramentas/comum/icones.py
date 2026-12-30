# Ícone: o coração partido do jogo (matriz BIG + função pix), em fundo preto.
from PIL import Image
import re,pathlib
R=pathlib.Path(__file__).resolve().parent.parent
t=(R/'comum/jogo-original.html').read_text('utf8')
B=re.findall(r"'([.A-Z]+)'",re.search(r"BIG=\[(.*?)\]",t)[1])
HC=dict(re.findall(r"(\w):'(#[0-9a-f]+)'",re.search(r"HC=\{(.*?)\}",t)[1]))
def rgb(h):
    h=h[1:]; h=''.join(c*2 for c in h) if len(h)==3 else h
    return tuple(int(h[i:i+2],16) for i in(0,2,4))+(255,)
ra=[-1,-1,1,0,1,2,1,0,1,0,0,0,0]
def coracao(bg):
    im=Image.new('RGBA',(17,15),bg);W=(238,238,238,255)
    for j,r in enumerate(B):
        for i,k in enumerate(r):
            if k!='.':
                for a,b in((-1,0),(1,0),(0,-1),(0,1),(0,0)): im.putpixel((i+1+a,j+1+b),W)
    for j,r in enumerate(B):
        for i,k in enumerate(r):
            if k=='.':continue
            d,w=abs(i-7),ra[j]
            c=HC.get('O','#000') if d<=w and k!='O' else '#ff7d80' if d==w+1 and w>=0 and k!='O' else HC.get(k,'#000')
            im.putpixel((i+1,j+1),rgb(c))
    return im
def icone(n,frac,bg=(0,0,0,255)):
    z=max(1,int(n*frac/17)); h=coracao((0,0,0,0)).resize((17*z,15*z),0)
    im=Image.new('RGBA',(n,n),bg); im.alpha_composite(h,((n-17*z)//2,(n-15*z)//2+z//2)); return im
S=[16,20,24,32,40,48,64,128,256]
ims=[icone(n,1 if n<34 else .86,(0,0,0,0) if n<34 else (0,0,0,255)) for n in S]
ims[-1].save(R/'windows/icone.ico',sizes=[(n,n) for n in S],append_images=ims[:-1])
icone(256,.86).save(R/'windows/app/icone.png')
icone(432,.52,(0,0,0,0)).save(R/'android/res/drawable/frente.png')
