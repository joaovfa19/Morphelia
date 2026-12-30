Unicode true
!include MUI2.nsh
Name "Morphelia"
OutFile "..\saida\Morphelia-Instalador.exe"
InstallDir "$LOCALAPPDATA\Programs\Morphelia"
RequestExecutionLevel user
SetCompressor /SOLID lzma
!define MUI_ICON "icone.ico"
!define MUI_UNICON "icone.ico"
!define MUI_FINISHPAGE_RUN "$INSTDIR\Morphelia.exe"
!define UN "Software\Microsoft\Windows\CurrentVersion\Uninstall\Morphelia"
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "PortugueseBR"
Section
  nsExec::Exec 'taskkill /IM Morphelia.exe'
  Sleep 1500
  RMDir /r "$INSTDIR\resources"
  SetOutPath "$INSTDIR"
  File /r "obra\Morphelia\*.*"
  WriteUninstaller "$INSTDIR\Desinstalar.exe"
  CreateShortcut "$DESKTOP\Morphelia.lnk" "$INSTDIR\Morphelia.exe"
  CreateShortcut "$SMPROGRAMS\Morphelia.lnk" "$INSTDIR\Morphelia.exe"
  WriteRegStr HKCU "${UN}" "DisplayName" "Morphelia"
  WriteRegStr HKCU "${UN}" "DisplayVersion" "${VERSAO}"
  WriteRegStr HKCU "${UN}" "DisplayIcon" "$INSTDIR\Morphelia.exe"
  WriteRegStr HKCU "${UN}" "UninstallString" '"$INSTDIR\Desinstalar.exe"'
SectionEnd
; Os saves ficam em %APPDATA%\Morphelia e não são apagados
Section "Uninstall"
  nsExec::Exec 'taskkill /IM Morphelia.exe'
  Sleep 1500
  Delete "$DESKTOP\Morphelia.lnk"
  Delete "$SMPROGRAMS\Morphelia.lnk"
  RMDir /r "$INSTDIR"
  DeleteRegKey HKCU "${UN}"
SectionEnd
