# Instaluje i uruchamia Zaspę na prawdziwym Windowsie. Robi zrzuty: zwykłe okno, tapeta z zegarem (Z), cały ekran (F11).
$ErrorActionPreference = 'Stop'
try { Set-DisplayResolution -Width 1920 -Height 1080 -Force | Out-Null } catch { Write-Host "Rozdzielczość bez zmian: $_" }
Add-Type -AssemblyName System.Windows.Forms, System.Drawing
Add-Type 'using System; using System.Runtime.InteropServices; public static class Mysz { [DllImport("user32.dll")] public static extern bool SetCursorPos(int x, int y); [DllImport("user32.dll")] public static extern void mouse_event(uint f, uint x, uint y, uint d, IntPtr e); [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr h, out R r); [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h); [StructLayout(LayoutKind.Sequential)] public struct R { public int L, T, P, D; } public static void Klik(int x, int y) { SetCursorPos(x, y); mouse_event(2, 0, 0, 0, IntPtr.Zero); mouse_event(4, 0, 0, 0, IntPtr.Zero); } }'
New-Item -ItemType Directory -Force zrzuty | Out-Null
function Zrzut($n) {
  $b = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds
  $i = New-Object System.Drawing.Bitmap $b.Width, $b.Height
  $g = [System.Drawing.Graphics]::FromImage($i); $g.CopyFromScreen($b.Location, [System.Drawing.Point]::Empty, $b.Size)
  $m = New-Object System.Drawing.Bitmap $i, 1200, ([int](1200 * $b.Height / $b.Width))
  $m.Save("$PWD\zrzuty\$n.jpg", [System.Drawing.Imaging.ImageFormat]::Jpeg)
  $t = [Convert]::ToBase64String([IO.File]::ReadAllBytes("$PWD\zrzuty\$n.jpg"))
  for ($k = 0; $k -lt $t.Length; $k += 4000) { Write-Host "OBRAZ ${n} $($t.Substring($k, [Math]::Min(4000, $t.Length - $k)))" }
}
function Okno($p) { $p.Refresh(); if ($p.HasExited) { throw 'Aplikacja sama się zamknęła.' }; $r = New-Object Mysz+R; [void][Mysz]::GetWindowRect($p.MainWindowHandle, [ref]$r); Write-Host "Tytuł: $($p.MainWindowTitle) | okno: $($r.L),$($r.T) - $($r.P),$($r.D)"; return $r }
Start-Process .\Zaspa-instalator.exe -ArgumentList '/S' -Wait
$p = Start-Process "$env:LOCALAPPDATA\Programs\Zaspa\Zaspa.exe" -PassThru
Start-Sleep 40
if (-not (Test-Path "$env:LOCALAPPDATA\Zaspa\Przegladarka\EBWebView")) { throw 'Silnik WebView2 nie wystartował.' }
$r = Okno $p; Zrzut 'okno'
[void][Mysz]::SetForegroundWindow($p.MainWindowHandle); [Mysz]::Klik($r.P - 40, [int](($r.T + $r.D) / 2)); Start-Sleep 1
[System.Windows.Forms.SendKeys]::SendWait('z'); Start-Sleep 4; [void](Okno $p); Zrzut 'zegar'
[System.Windows.Forms.SendKeys]::SendWait('{ESC}'); Start-Sleep 2
[System.Windows.Forms.SendKeys]::SendWait('{F11}'); Start-Sleep 3; $f = Okno $p; Zrzut 'f11'
$b = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds
Write-Host "F11 na cały ekran: $(($f.P - $f.L) -eq $b.Width -and ($f.D - $f.T) -eq $b.Height)"
# Muzyka: otwieramy pierwszą kartę, a na stronie playlisty duży przycisk odtwarzania (szukany po kolorze motywu)
[Mysz]::Klik(453, 400); Start-Sleep 10; $o = Okno $p; Zrzut 'playlista'
$e = New-Object System.Drawing.Bitmap 1920, 1080; [System.Drawing.Graphics]::FromImage($e).CopyFromScreen(0, 0, 0, 0, $e.Size)
$sx = 0; $sy = 0; $n = 0
for ($y = 400; $y -lt 900; $y += 3) { for ($x = 420; $x -lt 780; $x += 3) { $c = $e.GetPixel($x, $y); if ($c.R -gt 235 -and $c.G -gt 160 -and $c.G -lt 215 -and $c.B -gt 85 -and $c.B -lt 150) { $sx += $x; $sy += $y; $n++ } } }
Write-Host "Tytuł: punktów przycisku: $n"
if ($n -gt 40) { [Mysz]::Klik([int]($sx / $n), [int]($sy / $n)); Start-Sleep 14 }
[void](Okno $p); Zrzut 'gra'
[Mysz]::Klik(200, 1036); Start-Sleep 3; Zrzut 'ustawienia'; [System.Windows.Forms.SendKeys]::SendWait('{ESC}'); Start-Sleep 1
# Logowanie: czy otwiera się strona Google (bez wpisywania czegokolwiek)
[Mysz]::Klik(1770, 32); Start-Sleep 10; [void](Okno $p); Zrzut 'logowanie'
[System.Windows.Forms.SendKeys]::SendWait('{F11}'); Start-Sleep 2; [void](Okno $p)
[void]$p.CloseMainWindow(); Start-Sleep 5; $p.Refresh(); Write-Host "Zamyka się normalnie: $($p.HasExited)"
Write-Host "Zapamiętane miejsce: $(Get-Content "$env:LOCALAPPDATA\Zaspa\okno.txt")"
