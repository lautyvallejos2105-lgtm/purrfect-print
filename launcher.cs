using System;
using System.IO;
using System.Diagnostics;
using System.Threading;

class Launcher {
    static Process backendProcess = null;
    static Process frontendProcess = null;

    static void Main() {
        Console.Title = "PurrfectPrint - Launch Control 🐾";
        Console.ForegroundColor = ConsoleColor.Magenta;
        Console.WriteLine(@"
 ┌────────────────────────────────────────────────────────┐
 │        🐾 BIENVENIDO A PURRFECT PRINT DEV LAUNCHER 🐾   │
 └────────────────────────────────────────────────────────┘
");
        Console.ForegroundColor = ConsoleColor.White;

        string currentDir = AppDomain.CurrentDomain.BaseDirectory;
        string backendDir = Path.Combine(currentDir, "backend");
        string frontendDir = Path.Combine(currentDir, "frontend");

        // 1. Verificar Node.js
        Console.WriteLine("⏳ Verificando instalación de Node.js...");
        if (!IsCommandAvailable("node")) {
            Console.ForegroundColor = ConsoleColor.Red;
            Console.WriteLine("❌ Node.js no está instalado en este equipo. Por favor, descargalo de https://nodejs.org/");
            Console.ResetColor();
            Console.WriteLine("\nPresioná cualquier tecla para salir...");
            Console.ReadKey();
            return;
        }
        Console.WriteLine("✅ Node.js detectado.");

        // 2. Verificar/Instalar dependencias del Backend
        string backendModules = Path.Combine(backendDir, "node_modules");
        if (!Directory.Exists(backendModules)) {
            Console.ForegroundColor = ConsoleColor.Yellow;
            Console.WriteLine("📦 Instalando librerías del Backend (esto puede tardar unos momentos)...");
            Console.ResetColor();
            RunNpmInstall(backendDir);
        } else {
            Console.WriteLine("✅ Librerías del Backend ya instaladas.");
        }

        // 3. Verificar/Instalar dependencias del Frontend
        string frontendModules = Path.Combine(frontendDir, "node_modules");
        if (!Directory.Exists(frontendModules)) {
            Console.ForegroundColor = ConsoleColor.Yellow;
            Console.WriteLine("📦 Instalando librerías del Frontend (esto puede tardar unos momentos)...");
            Console.ResetColor();
            RunNpmInstall(frontendDir);
        } else {
            Console.WriteLine("✅ Librerías del Frontend ya instaladas.");
        }

        // Registrar handler para detener procesos al cerrar
        AppDomain.CurrentDomain.ProcessExit += (s, e) => CleanUp();
        Console.CancelKeyPress += (s, e) => {
            CleanUp();
            Environment.Exit(0);
        };

        // 4. Iniciar Backend
        Console.WriteLine("⚙️ Iniciando Backend (Puerto 3001)...");
        backendProcess = StartNodeProcess(backendDir, "server.js");

        // 5. Iniciar Frontend
        Console.WriteLine("⚛️ Iniciando Frontend (Vite)...");
        frontendProcess = StartNpmProcess(frontendDir, "run dev");

        Thread.Sleep(3000);

        // 6. Abrir navegador
        string htmlPath = Path.Combine(currentDir, "iniciar.html");
        if (File.Exists(htmlPath)) {
            Console.WriteLine("🌐 Abriendo panel de control...");
            Process.Start(new ProcessStartInfo(htmlPath) { UseShellExecute = true });
        } else {
            Console.WriteLine("🌐 Abriendo aplicación en el navegador...");
            Process.Start(new ProcessStartInfo("http://localhost:5173") { UseShellExecute = true });
        }

        Console.ForegroundColor = ConsoleColor.Green;
        Console.WriteLine("\n🚀 ¡PurrfectPrint está corriendo exitosamente!");
        Console.ForegroundColor = ConsoleColor.Gray;
        Console.WriteLine("--------------------------------------------------");
        Console.WriteLine(" Presioná CUALQUIER TECLA en esta ventana para");
        Console.WriteLine(" detener todos los servidores y salir limpiamente.");
        Console.WriteLine("--------------------------------------------------");
        Console.ReadKey();

        CleanUp();
    }

    static bool IsCommandAvailable(string cmd) {
        try {
            ProcessStartInfo psi = new ProcessStartInfo("cmd.exe", "/c " + cmd + " --version") {
                RedirectStandardOutput = true,
                RedirectStandardError = true,
                UseShellExecute = false,
                CreateNoWindow = true
            };
            using (Process p = Process.Start(psi)) {
                p.WaitForExit();
                return p.ExitCode == 0;
            }
        } catch {
            return false;
        }
    }

    static void RunNpmInstall(string workingDir) {
        ProcessStartInfo psi = new ProcessStartInfo("cmd.exe", "/c npm install") {
            WorkingDirectory = workingDir,
            UseShellExecute = false,
            CreateNoWindow = false // Mostrar ventana para ver el progreso de la descarga
        };
        using (Process p = Process.Start(psi)) {
            p.WaitForExit();
        }
    }

    static Process StartNodeProcess(string workingDir, string script) {
        ProcessStartInfo psi = new ProcessStartInfo("cmd.exe", "/c node " + script) {
            WorkingDirectory = workingDir,
            UseShellExecute = false,
            CreateNoWindow = true
        };
        return Process.Start(psi);
    }

    static Process StartNpmProcess(string workingDir, string args) {
        ProcessStartInfo psi = new ProcessStartInfo("cmd.exe", "/c npm " + args) {
            WorkingDirectory = workingDir,
            UseShellExecute = false,
            CreateNoWindow = true
        };
        return Process.Start(psi);
    }

    static void CleanUp() {
        Console.WriteLine("\n🛑 Apagando servidores...");
        try {
            if (backendProcess != null && !backendProcess.HasExited) {
                KillProcessTree(backendProcess);
            }
            if (frontendProcess != null && !frontendProcess.HasExited) {
                KillProcessTree(frontendProcess);
            }
        } catch (Exception ex) {
            Console.WriteLine("Error cerrando procesos: " + ex.Message);
        }
    }

    static void KillProcessTree(Process p) {
        try {
            ProcessStartInfo psi = new ProcessStartInfo("taskkill", "/F /T /PID " + p.Id) {
                CreateNoWindow = true,
                UseShellExecute = false
            };
            using (Process killer = Process.Start(psi)) {
                killer.WaitForExit();
            }
        } catch {
            try { p.Kill(); } catch {}
        }
    }
}
