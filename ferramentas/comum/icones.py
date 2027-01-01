# Ícone do programa: o coração partido, desenhado de novo para cada tamanho, sem fundo e com borda clara (v0.38.0).
# A barra de tarefas do Windows usa 16, 24, 32 ou 48 pixels, conforme a tela. Cada um tem o seu desenho, ocupando quase tudo.
# O ícone do Android (android/res) é outro desenho e não muda aqui.
# Uso: python3 ferramentas/comum/icones.py
from PIL import Image
import pathlib
R=pathlib.Path(__file__).resolve().parent.parent
C={'w':(244,239,230),'k':(28,4,8),'D':(122,14,26),'R':(200,28,42),'r':(224,32,44),'L':(255,120,126),'B':(255,214,216)}
def dentro(x,y):  # coração numa caixa de -1 a 1: dois arcos em cima, ponta embaixo
    a=abs(x)
    if y<-.3: return ((a-.5)/.5)**2+((y+.3)/.66)**2<=1
    return a<=(1-((y+.3)/1.28)**1.45) if y<.98 else False
def coracao(n,borda=1):
    im=Image.new('RGBA',(n,n));m=1+borda;g=n-2*m  # miolo, sem a borda clara e o contorno escuro
    S={(i+m,j+m) for j in range(g) for i in range(g) if dentro((i+.5)/g*2-1,(j+.5)/g*2-1)}
    viz=lambda s,d:{(x+a,y+b) for x,y in s for a in range(-d,d+1) for b in range(-d,d+1) if abs(a)+abs(b)<=d}
    k=viz(S,1);w=viz(k,borda)
    for p in w: im.putpixel(p,C['w']+(255,)) if 0<=p[0]<n and 0<=p[1]<n else 0
    for p in k: im.putpixel(p,C['k']+(255,))
    c=(n-1)/2
    for x,y in S:
        u,v=(x-m+.5)/g*2-1,(y-m+.5)/g*2-1;q=u*.55+v*.8
        cor='r' if q<-.1 else 'R' if q<.42 else 'D'
        if -.8<u<-.22 and -.78<v<-.2 and (v<-.5 or u<-.52): cor='L'
        if -.72<u<-.46 and -.72<v<-.44: cor='B'
        if .26<u<.5 and -.76<v<-.56: cor='L'
        im.putpixel((x,y),C[cor]+(255,))
    # a rachadura: um raio do alto até perto da ponta
    e=max(1,round(n/15));P=[(0,-.75),(-.06,-.45),(.16,-.16),(-.14,.08),(.1,.3),(0,.56)]
    for (a,b),(a2,b2) in zip(P,P[1:]):
        for t in range(n*2):
            t/=n*2;x=m+(a+(a2-a)*t+1)/2*g;y=m+(b+(b2-b)*t+1)/2*g
            for i in range(e):
                p=(int(x-e/2+i+.5),int(y))
                if p in S: im.putpixel(p,C['k']+(255,))
    return im
def icone(n): return coracao(n,1 if n<40 else 2) if n<64 else coracao(32,1).resize((n,n),0)
if __name__=='__main__':
    S=[16,20,24,32,40,48,64,96,128,256];ims=[icone(n) for n in S]
    ims[-1].save(R/'windows/icone.ico',sizes=[(n,n) for n in S],append_images=ims[:-1]);(R/'windows/app/icone.ico').write_bytes((R/'windows/icone.ico').read_bytes())
    icone(256).save(R/'windows/app/icone.png')
    for n,i in zip(S,ims):  # ocupa pelo menos 90% da largura e da altura
        b=i.getbbox();assert (b[2]-b[0])>=.9*n and (b[3]-b[1])>=.88*n,(n,b)
