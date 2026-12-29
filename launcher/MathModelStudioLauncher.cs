using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Text;
using System.Threading;
using System.Windows.Forms;

namespace MathModelStudioLauncher
{
    internal static class Program
    {
        [STAThread]
        private static void Main()
        {
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);

            string baseDir = AppDomain.CurrentDomain.BaseDirectory;
            string distDir = Path.GetFullPath(Path.Combine(baseDir, "dist"));
            string indexPath = Path.Combine(distDir, "index.html");

            if (!File.Exists(indexPath))
            {
                DialogResult res = MessageBox.Show(
                    "Production bundle not found at:\n" + distDir + "\n\nWould you like to build it now using Node/Vite?",
                    "MathModel Studio",
                    MessageBoxButtons.YesNo,
                    MessageBoxIcon.Warning);

                if (res == DialogResult.Yes)
                {
                    if (!RunViteBuild(baseDir) || !File.Exists(indexPath))
                    {
                        MessageBox.Show(
                            "Build did not produce dist\\index.html.\nPlease ensure Node.js is installed and run 'npm run build' in:\n" + baseDir,
                            "MathModel Studio - Build Error",
                            MessageBoxButtons.OK,
                            MessageBoxIcon.Error);
                        return;
                    }
                }
                else
                {
                    return;
                }
            }

            using (var form = new LauncherForm(baseDir, distDir))
            {
                Application.Run(form);
            }
        }

        private static bool RunViteBuild(string baseDir)
        {
            string viteScript = Path.Combine(baseDir, "node_modules", "vite", "bin", "vite.js");
            if (!File.Exists(viteScript))
            {
                return false;
            }

            try
            {
                var psi = new ProcessStartInfo
                {
                    FileName = "node",
                    Arguments = "\"" + viteScript + "\" build",
                    WorkingDirectory = baseDir,
                    UseShellExecute = false,
                    CreateNoWindow = false
                };
                using (Process p = Process.Start(psi))
                {
                    if (p == null) return false;
                    p.WaitForExit();
                    return p.ExitCode == 0;
                }
            }
            catch
            {
                return false;
            }
        }
    }

    internal sealed class LauncherForm : Form
    {
        private readonly string _baseDir;
        private readonly string _distDir;
        private StaticHttpServer _server;
        private string _url;
        private Label _statusLabel;
        private Label _urlLabel;
        private NotifyIcon _trayIcon;
        private bool _exiting;

        public LauncherForm(string baseDir, string distDir)
        {
            _baseDir = baseDir;
            _distDir = distDir;

            InitializeWindow();
            StartServerAndLaunch();
        }

        private void InitializeWindow()
        {
            Text = "MathModel Studio";
            FormBorderStyle = FormBorderStyle.FixedSingle;
            MaximizeBox = false;
            StartPosition = FormStartPosition.CenterScreen;
            ClientSize = new Size(460, 235);
            BackColor = Color.FromArgb(10, 15, 29);
            ForeColor = Color.FromArgb(241, 245, 249);
            Font = new Font("Segoe UI", 9.5f, FontStyle.Regular);

            try
            {
                Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
            }
            catch
            {
                // Ignore if no icon embedded
            }

            var titleLabel = new Label
            {
                Text = "MathModel Studio",
                Font = new Font("Segoe UI", 16f, FontStyle.Bold),
                ForeColor = Color.FromArgb(56, 189, 248),
                AutoSize = true,
                Location = new Point(22, 18)
            };

            var subtitleLabel = new Label
            {
                Text = "Interactive 2D & 3D Mathematical Modelling Lab",
                Font = new Font("Segoe UI", 9.5f, FontStyle.Regular),
                ForeColor = Color.FromArgb(148, 163, 184),
                AutoSize = true,
                Location = new Point(24, 50)
            };

            _statusLabel = new Label
            {
                Text = "Starting local server...",
                Font = new Font("Segoe UI", 9.5f, FontStyle.Bold),
                ForeColor = Color.FromArgb(52, 211, 153),
                AutoSize = true,
                Location = new Point(24, 86)
            };

            _urlLabel = new Label
            {
                Text = "URL: initializing...",
                Font = new Font("Consolas", 9.5f, FontStyle.Regular),
                ForeColor = Color.FromArgb(203, 213, 225),
                AutoSize = true,
                Location = new Point(24, 112)
            };

            var openAppBtn = CreateButton("Open App Window", new Point(24, 152), new Size(140, 36), Color.FromArgb(14, 165, 233), Color.FromArgb(5, 8, 17));
            openAppBtn.Click += (s, e) => OpenAppWindow();

            var openBrowserBtn = CreateButton("Open in Browser", new Point(174, 152), new Size(135, 36), Color.FromArgb(30, 41, 59), Color.FromArgb(241, 245, 249));
            openBrowserBtn.Click += (s, e) => OpenDefaultBrowser();

            var stopBtn = CreateButton("Stop && Exit", new Point(319, 152), new Size(115, 36), Color.FromArgb(190, 18, 60), Color.White);
            stopBtn.Click += (s, e) => ExitApplication();

            var footerLabel = new Label
            {
                Text = "Close this window or click Stop & Exit to shut down the local server.",
                Font = new Font("Segoe UI", 8.25f, FontStyle.Regular),
                ForeColor = Color.FromArgb(100, 116, 139),
                AutoSize = true,
                Location = new Point(24, 202)
            };

            Controls.Add(titleLabel);
            Controls.Add(subtitleLabel);
            Controls.Add(_statusLabel);
            Controls.Add(_urlLabel);
            Controls.Add(openAppBtn);
            Controls.Add(openBrowserBtn);
            Controls.Add(stopBtn);
            Controls.Add(footerLabel);

            var trayMenu = new ContextMenuStrip();
            trayMenu.Items.Add("Open App Window", null, (s, e) => OpenAppWindow());
            trayMenu.Items.Add("Open in Default Browser", null, (s, e) => OpenDefaultBrowser());
            trayMenu.Items.Add("Show Launcher", null, (s, e) => { Show(); WindowState = FormWindowState.Normal; Activate(); });
            trayMenu.Items.Add(new ToolStripSeparator());
            trayMenu.Items.Add("Stop & Exit", null, (s, e) => ExitApplication());

            _trayIcon = new NotifyIcon
            {
                Text = "MathModel Studio",
                Icon = Icon ?? SystemIcons.Application,
                ContextMenuStrip = trayMenu,
                Visible = true
            };
            _trayIcon.DoubleClick += (s, e) => { Show(); WindowState = FormWindowState.Normal; Activate(); };
        }

        private static Button CreateButton(string text, Point location, Size size, Color back, Color fore)
        {
            var btn = new Button
            {
                Text = text,
                Location = location,
                Size = size,
                BackColor = back,
                ForeColor = fore,
                FlatStyle = FlatStyle.Flat,
                Font = new Font("Segoe UI", 9f, FontStyle.Bold),
                Cursor = Cursors.Hand
            };
            btn.FlatAppearance.BorderSize = 0;
            return btn;
        }

        private void StartServerAndLaunch()
        {
            try
            {
                _server = new StaticHttpServer(_distDir);
                int port = _server.Start(new[] { 4173, 5173, 4174, 4175, 0 });
                _url = "http://127.0.0.1:" + port + "/";

                _statusLabel.Text = "● Server Running (Static Production Mode)";
                _urlLabel.Text = "URL: " + _url;

                OpenAppWindow();
            }
            catch (Exception ex)
            {
                _statusLabel.ForeColor = Color.FromArgb(248, 113, 113);
                _statusLabel.Text = "Failed to start local server";
                _urlLabel.Text = ex.Message;
                MessageBox.Show("Unable to start MathModel Studio server:\n" + ex.Message, "MathModel Studio", MessageBoxButtons.OK, MessageBoxIcon.Error);
            }
        }

        private void OpenAppWindow()
        {
            if (string.IsNullOrEmpty(_url)) return;

            string[] browserCandidates =
            {
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86), @"Microsoft\Edge\Application\msedge.exe"),
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), @"Microsoft\Edge\Application\msedge.exe"),
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), @"Google\Chrome\Application\chrome.exe"),
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86), @"Google\Chrome\Application\chrome.exe"),
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), @"Google\Chrome\Application\chrome.exe")
            };

            foreach (string exePath in browserCandidates)
            {
                if (File.Exists(exePath))
                {
                    try
                    {
                        Process.Start(new ProcessStartInfo
                        {
                            FileName = exePath,
                            Arguments = "--app=\"" + _url + "\" --new-window",
                            UseShellExecute = true
                        });
                        return;
                    }
                    catch
                    {
                        // Try next browser candidate
                    }
                }
            }

            OpenDefaultBrowser();
        }

        private void OpenDefaultBrowser()
        {
            if (string.IsNullOrEmpty(_url)) return;
            try
            {
                Process.Start(new ProcessStartInfo
                {
                    FileName = _url,
                    UseShellExecute = true
                });
            }
            catch (Exception ex)
            {
                MessageBox.Show("Could not open browser:\n" + ex.Message, "MathModel Studio", MessageBoxButtons.OK, MessageBoxIcon.Warning);
            }
        }

        private void ExitApplication()
        {
            _exiting = true;
            Close();
        }

        protected override void OnFormClosing(FormClosingEventArgs e)
        {
            if (!_exiting && e.CloseReason == CloseReason.UserClosing)
            {
                // Clicking X shuts down server and exits cleanly
                _exiting = true;
            }

            try
            {
                if (_server != null)
                {
                    _server.Stop();
                    _server = null;
                }
            }
            catch
            {
                // Ignore shutdown errors
            }

            if (_trayIcon != null)
            {
                _trayIcon.Visible = false;
                _trayIcon.Dispose();
                _trayIcon = null;
            }

            base.OnFormClosing(e);
        }
    }

    internal sealed class StaticHttpServer
    {
        private static readonly Dictionary<string, string> MimeTypes = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase)
        {
            { ".html", "text/html; charset=utf-8" },
            { ".htm", "text/html; charset=utf-8" },
            { ".js", "application/javascript; charset=utf-8" },
            { ".mjs", "application/javascript; charset=utf-8" },
            { ".css", "text/css; charset=utf-8" },
            { ".json", "application/json; charset=utf-8" },
            { ".svg", "image/svg+xml" },
            { ".png", "image/png" },
            { ".jpg", "image/jpeg" },
            { ".jpeg", "image/jpeg" },
            { ".gif", "image/gif" },
            { ".ico", "image/x-icon" },
            { ".woff", "font/woff" },
            { ".woff2", "font/woff2" },
            { ".ttf", "font/ttf" },
            { ".txt", "text/plain; charset=utf-8" },
            { ".map", "application/json; charset=utf-8" }
        };

        private readonly string _rootDir;
        private TcpListener _listener;
        private Thread _acceptThread;
        private volatile bool _running;

        public StaticHttpServer(string rootDir)
        {
            _rootDir = Path.GetFullPath(rootDir);
            if (!_rootDir.EndsWith(Path.DirectorySeparatorChar.ToString()))
            {
                _rootDir += Path.DirectorySeparatorChar;
            }
        }

        public int Start(int[] candidatePorts)
        {
            Exception lastEx = null;
            foreach (int port in candidatePorts)
            {
                try
                {
                    var listener = new TcpListener(IPAddress.Loopback, port);
                    listener.Start();
                    _listener = listener;
                    _running = true;
                    int boundPort = ((IPEndPoint)listener.LocalEndpoint).Port;

                    _acceptThread = new Thread(AcceptLoop)
                    {
                        IsBackground = true,
                        Name = "StaticHttpAccept"
                    };
                    _acceptThread.Start();
                    return boundPort;
                }
                catch (Exception ex)
                {
                    lastEx = ex;
                }
            }

            throw lastEx ?? new InvalidOperationException("Failed to bind any local port.");
        }

        public void Stop()
        {
            _running = false;
            try
            {
                if (_listener != null) _listener.Stop();
            }
            catch
            {
                // Ignore
            }
        }

        private void AcceptLoop()
        {
            while (_running)
            {
                try
                {
                    TcpClient client = _listener.AcceptTcpClient();
                    ThreadPool.QueueUserWorkItem(HandleClient, client);
                }
                catch
                {
                    if (!_running) break;
                }
            }
        }

        private void HandleClient(object state)
        {
            using (TcpClient client = (TcpClient)state)
            {
                try
                {
                    client.ReceiveTimeout = 5000;
                    client.SendTimeout = 10000;
                    using (NetworkStream stream = client.GetStream())
                    {
                        string requestLine = ReadRequestHeaders(stream);
                        if (string.IsNullOrEmpty(requestLine)) return;

                        string[] parts = requestLine.Split(' ');
                        if (parts.Length < 2)
                        {
                            SendStatus(stream, 400, "Bad Request", "Bad Request");
                            return;
                        }

                        string method = parts[0].ToUpperInvariant();
                        if (method != "GET" && method != "HEAD")
                        {
                            SendStatus(stream, 405, "Method Not Allowed", "Method Not Allowed");
                            return;
                        }

                        string rawTarget = parts[1];
                        int qIdx = rawTarget.IndexOf('?');
                        if (qIdx >= 0) rawTarget = rawTarget.Substring(0, qIdx);

                        string relPath = Uri.UnescapeDataString(rawTarget).TrimStart('/');
                        if (string.IsNullOrEmpty(relPath)) relPath = "index.html";
                        relPath = relPath.Replace('/', Path.DirectorySeparatorChar);

                        string fullPath = Path.GetFullPath(Path.Combine(_rootDir, relPath));
                        if (!fullPath.StartsWith(_rootDir, StringComparison.OrdinalIgnoreCase))
                        {
                            SendStatus(stream, 403, "Forbidden", "Forbidden");
                            return;
                        }

                        if (Directory.Exists(fullPath))
                        {
                            fullPath = Path.Combine(fullPath, "index.html");
                        }

                        if (!File.Exists(fullPath))
                        {
                            if (!Path.HasExtension(fullPath))
                            {
                                fullPath = Path.Combine(_rootDir, "index.html");
                            }
                            if (!File.Exists(fullPath))
                            {
                                SendStatus(stream, 404, "Not Found", "Not Found");
                                return;
                            }
                        }

                        byte[] body = File.ReadAllBytes(fullPath);
                        string ext = Path.GetExtension(fullPath);
                        string mime;
                        if (!MimeTypes.TryGetValue(ext, out mime))
                        {
                            mime = "application/octet-stream";
                        }

                        string cacheControl = ext.Equals(".html", StringComparison.OrdinalIgnoreCase)
                            ? "no-cache"
                            : "public, max-age=3600";

                        string header =
                            "HTTP/1.1 200 OK\r\n" +
                            "Content-Type: " + mime + "\r\n" +
                            "Content-Length: " + body.Length + "\r\n" +
                            "Cache-Control: " + cacheControl + "\r\n" +
                            "Connection: close\r\n\r\n";

                        byte[] headerBytes = Encoding.ASCII.GetBytes(header);
                        stream.Write(headerBytes, 0, headerBytes.Length);
                        if (method == "GET")
                        {
                            stream.Write(body, 0, body.Length);
                        }
                        stream.Flush();
                    }
                }
                catch
                {
                    // Client disconnected or timed out
                }
            }
        }

        private static string ReadRequestHeaders(NetworkStream stream)
        {
            var buffer = new byte[8192];
            var sb = new StringBuilder();
            int totalRead = 0;

            while (totalRead < 65536)
            {
                int read = stream.Read(buffer, 0, buffer.Length);
                if (read <= 0) break;
                totalRead += read;
                sb.Append(Encoding.ASCII.GetString(buffer, 0, read));
                string current = sb.ToString();
                int headerEnd = current.IndexOf("\r\n\r\n", StringComparison.Ordinal);
                if (headerEnd >= 0)
                {
                    int lineEnd = current.IndexOf("\r\n", StringComparison.Ordinal);
                    return lineEnd > 0 ? current.Substring(0, lineEnd) : current.Substring(0, headerEnd);
                }
            }

            return null;
        }

        private static void SendStatus(NetworkStream stream, int code, string reason, string bodyText)
        {
            byte[] body = Encoding.UTF8.GetBytes(bodyText);
            string header =
                "HTTP/1.1 " + code + " " + reason + "\r\n" +
                "Content-Type: text/plain; charset=utf-8\r\n" +
                "Content-Length: " + body.Length + "\r\n" +
                "Connection: close\r\n\r\n";
            byte[] headerBytes = Encoding.ASCII.GetBytes(header);
            stream.Write(headerBytes, 0, headerBytes.Length);
            stream.Write(body, 0, body.Length);
            stream.Flush();
        }
    }
}
