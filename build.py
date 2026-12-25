import base64,re,json,zipfile,os,shutil
R=os.path.dirname(os.path.abspath(__file__)); rd=lambda p:open(os.path.join(R,p),encoding="utf8").read()
V="2.5.1"
css=re.sub(r"\n\s*\n","\n",rd("src/zaspa.css")+rd("src/page.css")+rd("src/motion.css").replace("/*__SPRING__*/",rd("src/spring.txt"))+rd("src/gui.css")); assert "`" not in css and "${" not in css and "\\" not in css
import glob,mimetypes
# tapety wbudowane: każdy plik z src/tla/ (nazwa pliku = podpis)
def packed():
    o=[]
    for f in sorted(glob.glob(R+"/src/tla/*")):
        n=os.path.splitext(os.path.basename(f))[0].split("_",1)[-1].replace("-"," "); t=mimetypes.guess_type(f)[0] or "image/webp"
        o.append(json.dumps(["w:"+n,n[:1].upper()+n[1:],f"data:{t};base64,"+base64.b64encode(open(f,"rb").read()).decode()],ensure_ascii=False))
    return ",".join(o)
def full(pack):
    return (rd("src/zaspa.src.js").replace("//__FIT__",rd("src/fit.js")).replace("//__CLEAN__",rd("src/clean.js")).replace("//__MOTION0__",rd("src/motion0.js").replace("/*__SPRING__*/",rd("src/spring.txt"))).replace("//__MOTION__",rd("src/motion.js")).replace("/*__CSS__*/",css).replace("/*__F1__*/",rd("font/z.b64")).replace("/*__O1__*/",rd("font/o-latin.b64")).replace("/*__O2__*/",rd("font/o-latin-ext.b64")).replace("/*__PACK__*/",pack))
js=full(packed()); assert "__CSS" not in js and "__CLEAN" not in js and "__O1" not in js
note="/* Zaspa: motyw do YouTube Music. Nieoficjalny, niezwiązany z Google ani YouTube.\n   Kroje: Unbounded i Onest (SIL Open Font License 1.1). */\n"
hdr=f"""// ==UserScript==
// @name         Zaspa: motyw do YouTube Music
// @namespace    zaspa
// @version      {V}
// @description  Tapeta na całe okno, padający śnieg, szklany interfejs i nocny zegar z odtwarzaczem.
// @match        https://music.youtube.com/*
// @run-at       document-start
// @grant        none
// @noframes
// ==/UserScript==
"""
os.makedirs(R+"/dist/zaspa",exist_ok=True)
open(R+"/dist/zaspa.user.js","w",encoding="utf8").write(hdr+note+js)
open(R+"/dist/zaspa/zaspa.js","w",encoding="utf8").write(note+js)
man={"manifest_version":3,"name":"Zaspa: motyw do YouTube Music","version":V,"description":"Tapeta na całe okno, padający śnieg, szklany interfejs i nocny zegar z odtwarzaczem. Nieoficjalny motyw.","minimum_chrome_version":"111","icons":{"128":"ikona.png"},
"content_scripts":[{"matches":["https://music.youtube.com/*"],"js":["zaspa.js"],"run_at":"document_start","world":"MAIN"}]}
json.dump(man,open(R+"/dist/zaspa/manifest.json","w",encoding="utf8"),ensure_ascii=False,indent=2)
open(R+"/dist/zaspa/LICENCJA-czcionki.txt","w").write(rd("font/package/LICENSE")+"\n\n----\n\n"+rd("font/onest/package/LICENSE"))

import zipfile
p=R+"/dist/zaspa.zip"
if os.path.exists(p): os.remove(p)
with zipfile.ZipFile(p,"w",zipfile.ZIP_DEFLATED) as z:
    for f in sorted(os.listdir(R+"/dist/zaspa")): z.write(R+"/dist/zaspa/"+f,"zaspa/"+f)

# ── wersja do sklepu: bez tapety z filmu, manifest w katalogu głównym ZIP-a ──
D=R+"/dist/sklep"; shutil.rmtree(D,ignore_errors=True); os.makedirs(D+"/_locales/pl"); os.makedirs(D+"/_locales/en")
sj=full("")
assert "data:image/webp;base64" not in sj
sn="/* Zaspa. Unofficial, not affiliated with Google or YouTube.\n   Typefaces: Unbounded and Onest (SIL Open Font License 1.1). */\n"
open(D+"/zaspa.js","w",encoding="utf8").write(sn+sj)
sm={"manifest_version":3,"default_locale":"en","name":"__MSG_name__","description":"__MSG_desc__","version":"1.1.0","minimum_chrome_version":"111","icons":{"128":"ikona.png"},
"content_scripts":[{"matches":["https://music.youtube.com/*"],"js":["zaspa.js"],"run_at":"document_start","world":"MAIN"}]}
json.dump(sm,open(D+"/manifest.json","w",encoding="utf8"),ensure_ascii=False,indent=2)
L={"pl":("Zaspa: zimowa tapeta i nocny zegar","Zimowa tapeta, padający śnieg i zegar na pełnym ekranie na stronie music.youtube.com. Dodatek nieoficjalny."),
   "en":("Zaspa: winter wallpaper and night clock","Winter wallpaper, falling snow and a full-screen clock on music.youtube.com. Unofficial add-on.")}
for k,(n,d) in L.items():
    assert len(d)<=132 and len(n)<=75; json.dump({"name":{"message":n},"desc":{"message":d}},open(f"{D}/_locales/{k}/messages.json","w",encoding="utf8"),ensure_ascii=False,indent=2)
open(D+"/LICENSE-font.txt","w").write(rd("font/package/LICENSE")+"\n\n----\n\n"+rd("font/onest/package/LICENSE"))
if os.path.exists(R+"/src/ikona-sklep.png"): shutil.copy(R+"/src/ikona-sklep.png",D+"/ikona.png")
p=R+"/dist/zaspa-sklep.zip"
if os.path.exists(p): os.remove(p)
with zipfile.ZipFile(p,"w",zipfile.ZIP_DEFLATED) as z:
    for a,_,fs in os.walk(D):
        for f in sorted(fs): z.write(a+"/"+f,os.path.relpath(a+"/"+f,D))
