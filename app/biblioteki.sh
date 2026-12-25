#!/bin/bash
# Pobiera biblioteki Microsoft.Web.WebView2 1.0.3856.49 do app/sdk i sprawdza ich sumy.
set -euo pipefail
cd "$(dirname "$0")"; rm -rf sdk; mkdir sdk; T=$(mktemp -d)
python3 -m pip download -q --no-deps --only-binary :all: -d "$T" pywebview==6.2.1
python3 -I - "$T" <<'P'
import sys,glob,zipfile
z=zipfile.ZipFile(glob.glob(sys.argv[1]+"/*.whl")[0])
for n in ("Microsoft.Web.WebView2.Core.dll","Microsoft.Web.WebView2.WinForms.dll",*(f"runtimes/win-{a}/native/WebView2Loader.dll" for a in ("x64","x86","arm64"))): open("sdk/"+n.replace("/","_"),"wb").write(z.read("webview/lib/"+n))
P
cd sdk; sha256sum -c ../sdk.sha256
