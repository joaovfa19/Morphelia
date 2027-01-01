# Morphelia: como publicar

O código do jogo é o HTML do artifact Morphelia, no claude.ai. Ele não fica aqui em forma legível: vai compactado em `atualizacao/`.

## Atualização comum (só o jogo mudou)
1. Salve o HTML atual do artifact como `jogo.html`, fora do repositório, com `VERSAO` maior que a publicada.
2. `python3 ferramentas/publica.py /caminho/jogo.html "o que mudou"`
3. Commit e push na `main`. Quem já tem o programa recebe ao abrir (o GitHub pode levar até 5 minutos).

Não precisa de instalador novo, de APK novo nem da chave.

## Programa novo (mudou a casca: `windows/app/*.js` ou `android/src`)
1. Suba `version` em `windows/app/package.json`; `versionName` e `versionCode` em `android/AndroidManifest.xml` (0.31.1 = 3101).
2. No Ubuntu: `apt install aapt apksigner zipalign dalvik-exchange libandroid-23-java default-jdk nsis` e, em `windows/`, `npm i resedit`.
3. `python3 ferramentas/comum/prepara.py /caminho/jogo.html`
   O ícone vem de `python3 ferramentas/comum/icones.py`, com um desenho para cada tamanho da barra de tarefas.
4. `bash ferramentas/windows/monta.sh /caminho/electron-v45.8.3-win32-x64.zip` (baixar das versões oficiais do Electron).
5. `CHAVE=/caminho/chave bash ferramentas/android/monta.sh`. A pasta `chave/` está no `Morphelia-projeto-e-chave.zip`, guardado pelo João Vitor. **Ela nunca entra neste repositório.**
6. Envie `ferramentas/saida/Morphelia-Instalador.exe` e `Morphelia.apk` para uma versão nova em Releases, com esses mesmos nomes.
7. Se o jogo novo só funciona no programa novo, aumente `CASCA` em `atualiza.js` e `Atualiza.java`, e `casca` em `publica.py`. Quem tem o programa antigo recebe um aviso com o link.

## Nunca mudar, senão os saves somem
O endereço `morphelia://jogo/jogo.html`, o `name` do package.json, o pacote `com.morphelia.jogo` e a chave do Android.
O endereço deste repositório também não pode mudar: é onde os programas instalados procuram a atualização.
