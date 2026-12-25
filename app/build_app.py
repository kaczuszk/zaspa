# Buduje dist/Zaspa-instalator.exe. Potrzebne: mono i nsis (ścieżka w ZASPA_NARZEDZIA) oraz biblioteki WebView2 w app/sdk.
import os,subprocess,shutil,io,struct,sys
A=os.path.dirname(os.path.abspath(__file__)); R=os.path.dirname(A); W="1.0.0"; E=os.environ["ZASPA_NARZEDZIA"].rstrip("/")+"/"; SDK=A+"/sdk/"
os.chdir(A)
# ── ikona i obrazek w instalatorze
FL='<g transform="translate({x} {y}) scale({s})" fill="none" stroke="#ffc27a" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"><path d="{d}"/></g>'
D1="M12 2.5v19M3.8 7.2l16.4 9.6M20.2 7.2L3.8 16.8"; D2=D1+"M9.6 3.9L12 6.2l2.4-2.3M9.6 20.1l2.4-2.3 2.4 2.3M3.6 10.4l3.2-.9-.8-3.2M20.4 13.6l-3.2.9.8 3.2M6 17.7l.8-3.2-3.2-.9M18 6.3l-.8 3.2 3.2.9"
BG='<defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a1330"/><stop offset="1" stop-color="#3a4c80"/></linearGradient></defs>'
SNOW='<path d="M0 96C28 80 52 84 74 90s38 4 54-6v14a30 30 0 0 1-30 30H30A30 30 0 0 1 0 98z" fill="#e6eeff"/>'
def ikona(n):
    f=FL.format(x=21,y=9,s=3.6,w=2.9,d=D1) if n<=32 else FL.format(x=31,y=17,s=2.75,w=1.9,d=D2)
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{n}" height="{n}" viewBox="0 0 128 128">{BG}<rect width="128" height="128" rx="30" fill="url(#a)"/>{SNOW}{f}</svg>'
if not os.path.exists("zaspa.ico") or "--ikona" in sys.argv:
    from PIL import Image
    from playwright.sync_api import sync_playwright
    S=[16,20,24,32,40,48,64,96,128,256]; im=[]
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg=b.new_page(viewport={"width":700,"height":700})
        def shot(html,w,h): pg.set_viewport_size({"width":w,"height":h}); pg.set_content("<style>*{margin:0}svg{display:block}</style>"+html); return pg.screenshot(omit_background=True)
        for n in S: im.append(shot(ikona(n),n,n))
        fl="".join(f'<circle cx="{(i*73)%164}" cy="{(i*131)%300}" r="{1+(i*7)%3*.6}" fill="#e6eeff" opacity="{.35+(i%4)*.15}"/>' for i in range(46))
        bok=shot(f'<svg width="164" height="314" viewBox="0 0 164 314">{BG}<rect width="164" height="314" fill="url(#a)"/>{fl}<path d="M0 262c34-18 62-14 88-6s50 4 76-10v68H0z" fill="#e6eeff"/>{FL.format(x=46,y=84,s=3,w=1.7,d=D2)}</svg>',164,314); b.close()
    Image.open(io.BytesIO(bok)).convert("RGB").save("bok.bmp")
    o=struct.pack("<HHH",0,1,len(S)); at=6+16*len(S); body=b""
    for n,d in zip(S,im):
        if n<256:                                   # małe rozmiary jako zwykłe bitmapy, bo starsze części Windowsa nie czytają PNG
            q=Image.open(io.BytesIO(d)).convert("RGBA"); px=q.transpose(Image.FLIP_TOP_BOTTOM).tobytes("raw","BGRA"); mask=bytes(((n+31)//32*4)*n)
            d=struct.pack("<IiiHHIIiiII",40,n,n*2,1,32,0,len(px)+len(mask),0,0,0,0)+px+mask
        o+=struct.pack("<BBBBHHII",n%256,n%256,0,0,1,32,len(d),at+len(body)); body+=d
    open("zaspa.ico","wb").write(o+body)
# ── motyw: ta sama wersja co do sklepu, bez zdjęcia z filmu
subprocess.run([sys.executable,R+"/build.py"],check=True)
js=open(R+"/dist/sklep/zaspa.js",encoding="utf8").read(); assert "data:image/webp;base64" not in js
os.makedirs("tmp",exist_ok=True); open("tmp/zaspa.js","w",encoding="utf8").write("if (location.hostname === 'music.youtube.com' && window.top === window) {\n"+js+"\n}\n")
open("tmp/Zaspa.cs","w",encoding="utf8").write(open("Zaspa.cs",encoding="utf8").read().replace("/*V*/",W))
P="pliki"; shutil.rmtree(P,ignore_errors=True)
for a in ("x64","x86","arm64"): os.makedirs(f"{P}/silnik/{a}"); shutil.copy(f"{SDK}runtimes_win-{a}_native_WebView2Loader.dll",f"{P}/silnik/{a}/WebView2Loader.dll")
for d in ("Core","WinForms"): shutil.copy(f"{SDK}Microsoft.Web.WebView2.{d}.dll",P)
api=E+"lib/mono/4.7.2-api/"
subprocess.run([E+"bin/csc","-nologo","-target:winexe","-platform:anycpu","-optimize+","-warnaserror","-nowarn:1701,1702","-noconfig","-nostdlib","-codepage:65001",f"-out:{P}/Zaspa.exe","-win32icon:zaspa.ico","-win32manifest:Zaspa.manifest","-resource:tmp/zaspa.js,zaspa.js","-resource:zaspa.ico,zaspa.ico"]
  +[f"-r:{api}{x}.dll" for x in ("mscorlib","System","System.Core","System.Drawing","System.Windows.Forms")]+[f"-r:{P}/Microsoft.Web.WebView2.{d}.dll" for d in ("Core","WinForms")]+["tmp/Zaspa.cs"],check=True,env={**os.environ,"PATH":E+"bin:"+os.environ["PATH"]})
shutil.copy("Zaspa.exe.config",P)
open(P+"/LICENCJE.txt","w",encoding="utf-8-sig",newline="\r\n").write("Zaspa jest nieoficjalna i nie jest związana z Google ani YouTube.\nZaspa is unofficial and not affiliated with Google or YouTube.\n\nMicrosoft.Web.WebView2 (Core, WinForms, Loader): Copyright (C) Microsoft Corporation. All rights reserved.\n"+open("webview2-licencja.txt",encoding="utf8").read()+"\n\n----\nUnbounded\n\n"+open(R+"/font/package/LICENSE").read()+"\n\n----\nOnest\n\n"+open(R+"/font/onest/package/LICENSE").read())
kb=sum(os.path.getsize(os.path.join(a,f)) for a,_,fs in os.walk(P) for f in fs)//1024
out=R+"/dist/Zaspa-instalator.exe"
if os.path.exists(out): os.remove(out)
subprocess.run([E+"bin/makensis","-V2","-INPUTCHARSET","UTF8",f"-DWYNIK={out}",f"-DWERSJA={W}",f"-DROZMIAR={kb}","Zaspa.nsi"],check=True,env={**os.environ,"NSISDIR":next((d for d in (E+"share/nsis",E+"NSIS") if os.path.isdir(d)),"")})
print("exe",os.path.getsize(P+"/Zaspa.exe"),"instalator",os.path.getsize(out))
