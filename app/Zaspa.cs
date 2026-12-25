// Zaspa: okno z music.youtube.com i motywem. Silnikiem jest Microsoft Edge WebView2, który jest częścią Windowsa.
using System;
using System.Diagnostics;
using System.Drawing;
using System.Globalization;
using System.IO;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

[assembly: AssemblyTitle("Zaspa")]
[assembly: AssemblyProduct("Zaspa")]
[assembly: AssemblyDescription("Zaspa")]
[assembly: AssemblyVersion("/*V*/.0")]
[assembly: AssemblyFileVersion("/*V*/.0")]
[assembly: AssemblyInformationalVersion("/*V*/")]
[assembly: System.Runtime.Versioning.TargetFramework(".NETFramework,Version=v4.7.2", FrameworkDisplayName = ".NET Framework 4.7.2")]

namespace Zaspa
{
    static class Program
    {
        internal static readonly bool PL = CultureInfo.CurrentUICulture.TwoLetterISOLanguageName == "pl";
        internal static string T(string pl, string en) { return PL ? pl : en; }

        [STAThread]
        static void Main()
        {
            bool first;
            using (var one = new Mutex(true, @"Local\Zaspa.Okno", out first))
            using (var wake = new EventWaitHandle(false, EventResetMode.AutoReset, @"Local\Zaspa.Pokaz"))
            {
                // Drugie kliknięcie w ikonę pokazuje okno, które już działa.
                if (!first) { Native.AllowSetForegroundWindow(-1); wake.Set(); return; }
                Application.EnableVisualStyles();
                Application.SetCompatibleTextRenderingDefault(false);
                var w = new Okno();
                ThreadPool.RegisterWaitForSingleObject(wake, (s, t) => { try { w.BeginInvoke((Action)w.NaWierzch); } catch (InvalidOperationException) { } }, null, -1, false);
                Application.Run(w);
                GC.KeepAlive(one);
            }
        }
    }

    /// <summary>Które adresy zostają w oknie, a które idą do zwykłej przeglądarki.</summary>
    public static class Adresy
    {
        public const string Start = "https://music.youtube.com/";

        static bool Google(string host, string sub) { return Regex.IsMatch(host, "^" + sub + @"\.google\.(com|cat|[a-z]{2}|com?\.[a-z]{2})$"); }

        /// <summary>Strony logowania i zgód Google.</summary>
        public static bool Logowanie(Uri u)
        {
            var h = u.Host.ToLowerInvariant();
            return Google(h, "accounts") || Google(h, "consent") || Google(h, "myaccount") || Google(h, "gds")
                || h == "accounts.youtube.com" || h == "consent.youtube.com"
                || (h == "www.youtube.com" && u.AbsolutePath.StartsWith("/signin", StringComparison.OrdinalIgnoreCase));
        }

        public static bool Muzyka(Uri u) { return u.Host.Equals("music.youtube.com", StringComparison.OrdinalIgnoreCase); }

        public static bool WOknie(Uri u, Uri teraz)
        {
            if (u.Scheme == "about") return true;
            if (u.Scheme != "https") return false;
            if (Muzyka(u) || Logowanie(u)) return true;
            // Konta firmowe i szkolne logują się na stronie swojej organizacji, na którą kieruje Google.
            return teraz != null && teraz.Scheme == "https" && !Muzyka(teraz) && (Logowanie(teraz) || teraz.Host == u.Host);
        }

        public static bool Odrzucone(Uri u) { return Google(u.Host.ToLowerInvariant(), "accounts") && u.AbsolutePath.Contains("/signin/rejected"); }

        public static bool NaZewnatrz(Uri u) { return u.Scheme == "https" || u.Scheme == "http" || u.Scheme == "mailto"; }

        public static string Tytul(string t)
        {
            t = Regex.Replace(t ?? "", @"\s*[-|·–]\s*YouTube Music\s*$", "").Trim();
            return t.Length == 0 || t == "YouTube Music" || t.StartsWith("music.youtube.com") ? "Zaspa" : t + "  ·  Zaspa";
        }
    }

    sealed class Okno : Form
    {
        static readonly Color Noc = Color.FromArgb(10, 16, 34);
        readonly string dane = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Zaspa");
        readonly WebView2 web = new WebView2();
        bool pelny, odrzucone;
        Rectangle ramka; FormWindowState stan;

        internal Okno()
        {
            Text = "Zaspa";
            BackColor = Noc;
            MinimumSize = new Size(480, 360);
            using (var s = Zasob("zaspa.ico")) Icon = new Icon(s);
            UstawMiejsce();
            web.Dock = DockStyle.Fill;
            web.DefaultBackgroundColor = Noc;
            web.KeyDown += (s, e) => { if (e.KeyCode == Keys.F11) { e.Handled = true; Pelny(!pelny); } };
            Controls.Add(web);
        }

        internal static Stream Zasob(string n) { return Assembly.GetExecutingAssembly().GetManifestResourceStream(n); }

        protected override void OnHandleCreated(EventArgs e)
        {
            base.OnHandleCreated(e);
            // Pasek okna w kolorze motywu: ciemny od Windows 10, dokładny kolor od Windows 11.
            Native.Dwm(Handle, 20, 1); Native.Dwm(Handle, 35, 0x22100A); Native.Dwm(Handle, 36, 0xFAE6DF);
        }

        protected override void OnShown(EventArgs e) { base.OnShown(e); Uruchom(); }

        async void Uruchom()
        {
            try
            {
                var arch = RuntimeInformation.ProcessArchitecture == Architecture.Arm64 ? "arm64" : Environment.Is64BitProcess ? "x64" : "x86";
                CoreWebView2Environment.SetLoaderDllFolderPath(Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "silnik", arch));
                var opt = new CoreWebView2EnvironmentOptions { Language = CultureInfo.CurrentUICulture.Name };
                var env = await CoreWebView2Environment.CreateAsync(null, Path.Combine(dane, "Przegladarka"), opt);
                await web.EnsureCoreWebView2Async(env);
            }
            catch (WebView2RuntimeNotFoundException)
            {
                if (MessageBox.Show(this, Program.T("Zaspa potrzebuje składnika Windowsa, którego tu brakuje: Microsoft Edge WebView2.\n\nOtworzyć stronę Microsoftu z darmowym pobraniem? Po instalacji uruchom Zaspę jeszcze raz.",
                    "Zaspa needs a Windows component that is missing here: Microsoft Edge WebView2.\n\nOpen Microsoft's free download page? After installing it, start Zaspa again."), "Zaspa", MessageBoxButtons.YesNo, MessageBoxIcon.Information) == DialogResult.Yes)
                    Zewnatrz(new Uri("https://developer.microsoft.com/microsoft-edge/webview2/consumer/"));
                Close(); return;
            }
            catch (Exception x)
            {
                if (IsDisposed) return;
                MessageBox.Show(this, Program.T("Nie udało się uruchomić okna z muzyką.\n\n", "The music window could not start.\n\n") + x.Message, "Zaspa", MessageBoxButtons.OK, MessageBoxIcon.Error);
                Close(); return;
            }
            var c = web.CoreWebView2;
            c.Settings.IsStatusBarEnabled = false;
            c.Settings.AreDevToolsEnabled = false;
            c.DocumentTitleChanged += (s, e) => Text = Adresy.Tytul(c.DocumentTitle);
            c.ContainsFullScreenElementChanged += (s, e) => Pelny(c.ContainsFullScreenElement);
            c.NavigationStarting += (s, e) =>
            {
                Uri u; if (!Uri.TryCreate(e.Uri, UriKind.Absolute, out u)) { e.Cancel = true; return; }
                if (Adresy.WOknie(u, Teraz())) return;
                e.Cancel = true; Zewnatrz(u);
            };
            c.NewWindowRequested += (s, e) =>
            {
                e.Handled = true;
                Uri u; if (!Uri.TryCreate(e.Uri, UriKind.Absolute, out u) || u.Scheme == "about") return;
                if (Adresy.Muzyka(u) || Adresy.Logowanie(u)) c.Navigate(u.AbsoluteUri); else Zewnatrz(u);
            };
            c.SourceChanged += (s, e) => { var u = Teraz(); if (u != null && Adresy.Odrzucone(u) && !odrzucone) { odrzucone = true; BeginInvoke((Action)Odrzucone); } };
            c.ProcessFailed += (s, e) =>
            {
                if (e.ProcessFailedKind == CoreWebView2ProcessFailedKind.RenderProcessExited) BeginInvoke((Action)c.Reload);
                else if (e.ProcessFailedKind == CoreWebView2ProcessFailedKind.BrowserProcessExited) BeginInvoke((Action)Close);
            };
            using (var r = new StreamReader(Zasob("zaspa.js"), Encoding.UTF8)) await c.AddScriptToExecuteOnDocumentCreatedAsync(await r.ReadToEndAsync());
            c.Navigate(Adresy.Start);
            web.Focus();
        }

        Uri Teraz() { Uri u; return Uri.TryCreate(web.CoreWebView2.Source, UriKind.Absolute, out u) ? u : null; }

        /* Google samo decyduje, czy wpuścić logowanie w oknie aplikacji. Zaspa tego nie obchodzi, tylko mówi, co się stało. */
        void Odrzucone()
        {
            MessageBox.Show(this, Program.T("Google nie pozwolił zalogować się w tym oknie.\n\nTo zabezpieczenie Google, które czasem blokuje logowanie w aplikacjach. Twoje hasło jest w porządku.\n\nMożesz spróbować ponownie później albo słuchać bez konta.",
                "Google did not allow signing in inside this window.\n\nThis is a Google safeguard that sometimes blocks sign-in inside apps. Your password is fine.\n\nYou can try again later or listen without an account."), "Zaspa", MessageBoxButtons.OK, MessageBoxIcon.Information);
            odrzucone = false; web.CoreWebView2.Navigate(Adresy.Start);
        }

        static void Zewnatrz(Uri u) { if (Adresy.NaZewnatrz(u)) try { Process.Start(new ProcessStartInfo(u.AbsoluteUri) { UseShellExecute = true }); } catch (System.ComponentModel.Win32Exception) { } }

        void Pelny(bool on)
        {
            if (on == pelny) return;
            pelny = on;
            if (on)
            {
                stan = WindowState; ramka = stan == FormWindowState.Normal ? Bounds : RestoreBounds;
                var ekran = Screen.FromHandle(Handle).Bounds;
                WindowState = FormWindowState.Normal; FormBorderStyle = FormBorderStyle.None; Bounds = ekran;
            }
            else { FormBorderStyle = FormBorderStyle.Sizable; Bounds = ramka; WindowState = stan; }
        }

        internal void NaWierzch() { if (WindowState == FormWindowState.Minimized) Native.ShowWindow(Handle, 9); Activate(); Native.SetForegroundWindow(Handle); }

        /* Okno otwiera się tam, gdzie było zamknięte. */
        string Plik { get { return Path.Combine(dane, "okno.txt"); } }

        void UstawMiejsce()
        {
            StartPosition = FormStartPosition.Manual;
            var p = Screen.PrimaryScreen.WorkingArea; var w = Math.Min(1600, p.Width * 4 / 5); var h = Math.Min(1000, p.Height * 5 / 6);
            Bounds = new Rectangle(p.X + (p.Width - w) / 2, p.Y + (p.Height - h) / 2, w, h);
            try
            {
                var n = Array.ConvertAll(File.ReadAllText(Plik).Split(' '), s => int.Parse(s, CultureInfo.InvariantCulture));
                var r = new Rectangle(n[0], n[1], n[2], n[3]);
                foreach (var s in Screen.AllScreens) { var c = Rectangle.Intersect(s.WorkingArea, r); if (c.Width > 200 && c.Height > 120 && r.Width >= MinimumSize.Width && r.Height >= MinimumSize.Height) { Bounds = r; if (n[4] == 1) WindowState = FormWindowState.Maximized; break; } }
            }
            catch (Exception x) when (x is IOException || x is UnauthorizedAccessException || x is FormatException || x is OverflowException || x is IndexOutOfRangeException) { }
        }

        protected override void OnFormClosing(FormClosingEventArgs e)
        {
            if (pelny) Pelny(false);
            var r = WindowState == FormWindowState.Normal ? Bounds : RestoreBounds;
            try { Directory.CreateDirectory(dane); File.WriteAllText(Plik, string.Join(" ", new[] { r.X, r.Y, r.Width, r.Height, WindowState == FormWindowState.Maximized ? 1 : 0 })); }
            catch (Exception x) when (x is IOException || x is UnauthorizedAccessException) { }
            base.OnFormClosing(e);
        }
    }

    static class Native
    {
        [DllImport("user32.dll")] internal static extern bool AllowSetForegroundWindow(int pid);
        [DllImport("user32.dll")] internal static extern bool SetForegroundWindow(IntPtr h);
        [DllImport("user32.dll")] internal static extern bool ShowWindow(IntPtr h, int cmd);
        [DllImport("dwmapi.dll")] static extern int DwmSetWindowAttribute(IntPtr h, int attr, ref int v, int size);
        internal static void Dwm(IntPtr h, int attr, int v) { try { DwmSetWindowAttribute(h, attr, ref v, 4); } catch (Exception x) when (x is DllNotFoundException || x is EntryPointNotFoundException) { } }
    }
}
