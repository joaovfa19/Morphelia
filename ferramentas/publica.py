#!/usr/bin/env python3
"""Publica uma versão nova do jogo para quem já tem o programa instalado.
Uso: python3 ferramentas/publica.py jogo.html "o que mudou"      (jogo.html é o HTML atual do artifact Morphelia)
Depois: git add -A, commit e push na main. Em até 5 minutos, os programas instalados encontram a versão ao abrir.
A versão vem de VERSAO, no código do jogo, e precisa ser maior que a publicada.
"""
import sys,re,json,gzip,hashlib,pathlib,subprocess
R=pathlib.Path(__file__).resolve().parent.parent;A=R/'atualizacao';A.mkdir(exist_ok=True)
subprocess.run([sys.executable,R/'ferramentas/comum/prepara.py',sys.argv[1]],check=True)
b=(R/'ferramentas/windows/app/jogo.html').read_bytes();v=re.search(rb"VERSAO='(\d+\.\d+\.\d+)'",b)[1].decode();J=A/'versao.json'
n=lambda q:[int(i) for i in q.split('.')]
if J.exists():
    o=json.loads(J.read_text('utf8'));assert n(v)>n(o['versao']) or '--de-novo' in sys.argv,f"a versão {v} não é maior que a publicada ({o['versao']})"
f=f'morphelia-{v}.bin';(A/f).write_bytes(gzip.compress(b,9,mtime=0))
J.write_text(json.dumps({'versao':v,'arquivo':f,'sha256':hashlib.sha256(b).hexdigest(),'casca':1,'notas':sys.argv[2] if len(sys.argv)>2 and sys.argv[2][0]!='-' else ''},ensure_ascii=False,indent=1)+'\n','utf8')
# guarda só as duas últimas
for q in sorted(A.glob('morphelia-*.bin'),key=lambda q:n(q.stem[10:]))[:-2]:q.unlink()
print('pronta:',v,f,(A/f).stat().st_size)
