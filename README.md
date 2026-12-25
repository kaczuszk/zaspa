# Zaspa

Nieoficjalna aplikacja na Windows do słuchania YouTube Music: własna tapeta na całe okno, padający śnieg, czysty wygląd i zegar na cały ekran.

![Zaspa](zrzut.jpg)

## Pobieranie

**[Pobierz instalator](../../releases/latest/download/Zaspa-instalator.exe)** (Windows 10 i 11)

1. Uruchom `Zaspa-instalator.exe`.
2. Jeśli Windows pokaże ostrzeżenie, kliknij „Więcej informacji”, potem „Uruchom mimo to”. Pojawia się, bo aplikacja nie ma płatnego podpisu.
3. Kliknij Zainstaluj.

Aplikacja działa na silniku Microsoft Edge WebView2, który jest częścią Windowsa. Jeśli go brakuje, Zaspa sama to powie i poda stronę Microsoftu.

## Dobrze wiedzieć

- Logujesz się na zwykłej stronie Google. Zaspa nie widzi hasła. Google czasem blokuje logowanie w aplikacjach. Bez konta zwykle też da się słuchać, ale YouTube może poprosić o zalogowanie.
- Zaspa zmienia tylko wygląd. Reklamy i Premium działają tak jak na stronie.
- Ustawienia i tapety zostają na Twoim komputerze.
- Klawisz `Z` włącza tapetę z zegarem, `X` albo `F11` cały ekran.

Zaspa jest nieoficjalna i nie jest związana z Google ani YouTube. YouTube Music jest znakiem towarowym Google LLC.

## English

An unofficial Windows app for listening to YouTube Music, with your own wallpaper, falling snow, a clean look and a full-screen clock. Download the installer above. Not affiliated with Google or YouTube.

## Budowanie

`python3 build.py` składa motyw, a `python3 app/build_app.py` aplikację i instalator. Dokładne kroki są w `.github/workflows/aplikacja.yml`.
