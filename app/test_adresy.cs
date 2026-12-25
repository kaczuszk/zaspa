using System; using Zaspa;
static class X { static int bad,n; static void Ok(bool v,string s){ n++; if(!v){bad++; Console.WriteLine("FAIL "+s);} }
 static Uri U(string s){ return s==null?null:new Uri(s); }
 static void Main(){
  string M="https://music.youtube.com/";
  foreach (var s in new[]{M,M+"watch?v=abc","https://accounts.google.com/v3/signin/identifier?x=1","https://accounts.google.pl/accounts/SetSID?x","https://accounts.google.co.uk/a","https://accounts.google.com.tr/a","https://accounts.youtube.com/accounts/SetSID","https://consent.youtube.com/m?x","https://www.youtube.com/signin?action","about:blank","https://myaccount.google.com/x"}) Ok(Adresy.WOknie(U(s),U(M)),"w oknie: "+s);
  foreach (var s in new[]{"https://www.youtube.com/watch?v=abc","https://example.com/","http://music.youtube.com/","https://music.youtube.com.zly.pl/","https://accounts.google.com.zly.pl/x","https://accounts.google.zly/x.com","https://xaccounts.google.com/","https://support.google.com/a","file:///C:/a.txt","javascript:alert(1)","data:text/html,x","https://twitter.com/intent"}) Ok(!Adresy.WOknie(U(s),U(M)),"na zewnatrz: "+s);
  Ok(Adresy.WOknie(U("https://login.firma.pl/sso"),U("https://accounts.google.com/x")),"SSO"); Ok(Adresy.WOknie(U("https://login.firma.pl/2"),U("https://login.firma.pl/sso")),"SSO dalej"); Ok(!Adresy.WOknie(U("https://inna.pl/2"),U("https://login.firma.pl/sso")),"SSO obce");
  Ok(!Adresy.WOknie(U("http://login.firma.pl/sso"),U("https://accounts.google.com/x")),"SSO bez https"); Ok(Adresy.WOknie(U(M),null),"start");
  Ok(!Adresy.NaZewnatrz(U("file:///C:/a.exe"))&&!Adresy.NaZewnatrz(U("ms-settings:abc"))&&Adresy.NaZewnatrz(U("https://a.pl")),"zewn");
  Ok(Adresy.Odrzucone(U("https://accounts.google.com/v3/signin/rejected?x=1"))&&!Adresy.Odrzucone(U("https://accounts.google.com/v3/signin/identifier")),"odrzucone");
  Ok(Adresy.Tytul("Kominek - YouTube Music")=="Kominek  ·  Zaspa"&&Adresy.Tytul("YouTube Music")=="Zaspa"&&Adresy.Tytul(null)=="Zaspa"&&Adresy.Tytul("Mega Bass | YouTube Music")=="Mega Bass  ·  Zaspa","tytul");
  Console.WriteLine((n-bad)+" / "+n); } }
