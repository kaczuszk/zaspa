Unicode true
!include "MUI2.nsh"
!include "LogicLib.nsh"
!define NAZWA "Zaspa"
!define UN "Software\Microsoft\Windows\CurrentVersion\Uninstall\Zaspa"
Name "${NAZWA}"
OutFile "${WYNIK}"
InstallDir "$LOCALAPPDATA\Programs\Zaspa"
InstallDirRegKey HKCU "${UN}" "InstallLocation"
RequestExecutionLevel user
SetCompressor /SOLID lzma
ManifestDPIAware true
BrandingText " "
VIProductVersion "${WERSJA}.0"
VIAddVersionKey /LANG=0 "ProductName" "Zaspa"
VIAddVersionKey /LANG=0 "FileDescription" "Instalator Zaspa"
VIAddVersionKey /LANG=0 "FileVersion" "${WERSJA}"
VIAddVersionKey /LANG=0 "ProductVersion" "${WERSJA}"
VIAddVersionKey /LANG=0 "LegalCopyright" "Nieoficjalna, niezwiazana z Google ani YouTube"

!define MUI_ICON "zaspa.ico"
!define MUI_UNICON "zaspa.ico"
!define MUI_WELCOMEFINISHPAGE_BITMAP "bok.bmp"
!define MUI_UNWELCOMEFINISHPAGE_BITMAP "bok.bmp"
!define MUI_WELCOMEPAGE_TITLE "$(WITAJ)"
!define MUI_WELCOMEPAGE_TEXT "$(OPIS)"
!define MUI_FINISHPAGE_TITLE "$(GOTOWE)"
!define MUI_FINISHPAGE_TEXT "$(GOTOWE2)"
!define MUI_FINISHPAGE_RUN "$INSTDIR\Zaspa.exe"
!define MUI_FINISHPAGE_RUN_TEXT "$(URUCHOM)"
!define MUI_FINISHPAGE_NOREBOOTSUPPORT
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"
!insertmacro MUI_LANGUAGE "Polish"
LangString WITAJ ${LANG_POLISH} "Instalujesz Zaspę"
LangString WITAJ ${LANG_ENGLISH} "Installing Zaspa"
LangString OPIS ${LANG_POLISH} "Własne okno na YouTube Music z tapetą, śniegiem i zegarem na cały ekran.$\r$\n$\r$\nInstalacja nie wymaga hasła administratora i zajmuje kilka sekund.$\r$\n$\r$\nZaspa jest nieoficjalna i nie jest związana z Google ani YouTube."
LangString OPIS ${LANG_ENGLISH} "A window of its own for YouTube Music, with your wallpaper, snow and a full-screen clock.$\r$\n$\r$\nNo administrator password is needed and it takes a few seconds.$\r$\n$\r$\nZaspa is unofficial and not affiliated with Google or YouTube."
LangString GOTOWE ${LANG_POLISH} "Zaspa jest gotowa"
LangString GOTOWE ${LANG_ENGLISH} "Zaspa is ready"
LangString GOTOWE2 ${LANG_POLISH} "Znajdziesz ją na pulpicie i w menu Start."
LangString GOTOWE2 ${LANG_ENGLISH} "You will find it on the desktop and in the Start menu."
LangString URUCHOM ${LANG_POLISH} "Uruchom Zaspę"
LangString URUCHOM ${LANG_ENGLISH} "Start Zaspa"
LangString ZAMKNIJ ${LANG_POLISH} "Zaspa jest teraz włączona. Zamknij ją i kliknij Ponów."
LangString ZAMKNIJ ${LANG_ENGLISH} "Zaspa is running. Close it and click Retry."
LangString DANE ${LANG_POLISH} "Usunąć też ustawienia, dodane tła i logowanie?$\r$\n$\r$\nJeśli chcesz kiedyś wrócić do Zaspy, wybierz Nie."
LangString DANE ${LANG_ENGLISH} "Also delete settings, added wallpapers and the sign-in?$\r$\n$\r$\nIf you may come back to Zaspa, choose No."

; Plik programu jest zablokowany, dopóki okno działa.
!macro CZEKAJ un
Function ${un}Czekaj
  ${Do}
    ${IfNot} ${FileExists} "$INSTDIR\Zaspa.exe"
      Return
    ${EndIf}
    ClearErrors
    FileOpen $0 "$INSTDIR\Zaspa.exe" a
    ${IfNot} ${Errors}
      FileClose $0
      Return
    ${EndIf}
    MessageBox MB_RETRYCANCEL|MB_ICONINFORMATION "$(ZAMKNIJ)" /SD IDCANCEL IDRETRY +2
    Abort
  ${Loop}
FunctionEnd
!macroend
!insertmacro CZEKAJ ""
!insertmacro CZEKAJ "un."

Section
  Call Czekaj
  SetOutPath "$INSTDIR"
  File /r "pliki/*.*"
  WriteUninstaller "$INSTDIR\Odinstaluj.exe"
  CreateShortcut "$DESKTOP\Zaspa.lnk" "$INSTDIR\Zaspa.exe"
  CreateShortcut "$SMPROGRAMS\Zaspa.lnk" "$INSTDIR\Zaspa.exe"
  WriteRegStr HKCU "${UN}" "DisplayName" "Zaspa"
  WriteRegStr HKCU "${UN}" "DisplayVersion" "${WERSJA}"
  WriteRegStr HKCU "${UN}" "DisplayIcon" "$INSTDIR\Zaspa.exe"
  WriteRegStr HKCU "${UN}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${UN}" "UninstallString" '"$INSTDIR\Odinstaluj.exe"'
  WriteRegStr HKCU "${UN}" "QuietUninstallString" '"$INSTDIR\Odinstaluj.exe" /S'
  WriteRegDWORD HKCU "${UN}" "EstimatedSize" ${ROZMIAR}
  WriteRegDWORD HKCU "${UN}" "NoModify" 1
  WriteRegDWORD HKCU "${UN}" "NoRepair" 1
SectionEnd

Section "Uninstall"
  Call un.Czekaj
  Delete "$INSTDIR\Zaspa.exe"
  Delete "$INSTDIR\Zaspa.exe.config"
  Delete "$INSTDIR\Microsoft.Web.WebView2.Core.dll"
  Delete "$INSTDIR\Microsoft.Web.WebView2.WinForms.dll"
  Delete "$INSTDIR\LICENCJE.txt"
  Delete "$INSTDIR\silnik\x64\WebView2Loader.dll"
  Delete "$INSTDIR\silnik\x86\WebView2Loader.dll"
  Delete "$INSTDIR\silnik\arm64\WebView2Loader.dll"
  RMDir "$INSTDIR\silnik\x64"
  RMDir "$INSTDIR\silnik\x86"
  RMDir "$INSTDIR\silnik\arm64"
  RMDir "$INSTDIR\silnik"
  Delete "$INSTDIR\Odinstaluj.exe"
  RMDir "$INSTDIR"
  Delete "$DESKTOP\Zaspa.lnk"
  Delete "$SMPROGRAMS\Zaspa.lnk"
  DeleteRegKey HKCU "${UN}"
  MessageBox MB_YESNO|MB_ICONQUESTION|MB_DEFBUTTON2 "$(DANE)" /SD IDNO IDNO zostaw
  RMDir /r "$LOCALAPPDATA\Zaspa"
  zostaw:
SectionEnd
