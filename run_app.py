import os
import socket
import subprocess
import sys
import time
import webbrowser
import threading

# Configuration
# When packaged with PyInstaller, __file__ points into a temp folder.
# The bundled EXE usually lives in a 'dist' folder next to the project.
# So when frozen, the project root is typically one level above sys.executable.
if getattr(sys, "frozen", False):
    exe_dir = os.path.dirname(sys.executable)
    # If the EXE is in a dist/ folder, use its parent as the project root.
    parent = os.path.dirname(exe_dir)
    if os.path.isdir(os.path.join(parent, "backend")) and os.path.isdir(os.path.join(parent, "frontend")):
        BASE_DIR = parent
    else:
        BASE_DIR = exe_dir
else:
    BASE_DIR = os.path.dirname(os.path.abspath(__file__))

BACKEND_DIR = os.path.join(BASE_DIR, "backend")
FRONTEND_DIR = os.path.join(BASE_DIR, "frontend")
BACKEND_PORT = 8000
FRONTEND_PORT = 3000  # base port for react; will auto-increment if taken

import shutil

# Determine commands
if getattr(sys, "frozen", False):
    # When frozen into an EXE, sys.executable is the EXE itself; use system python instead.
    python_cmd = shutil.which("python") or shutil.which("py")
else:
    python_cmd = sys.executable

if not python_cmd:
    raise RuntimeError("Python executable not found in PATH; please install Python or add it to PATH.")

UVICORN_CMD = [python_cmd, "-m", "uvicorn", "server:app", "--reload", "--host", "0.0.0.0", "--port", str(BACKEND_PORT)]

# Determine npm path
npm_path = shutil.which("npm")
if not npm_path:
    # Common Windows install locations
    candidates = [
        os.path.join(os.environ.get("PROGRAMFILES", ""), "nodejs", "npm.cmd"),
        os.path.join(os.environ.get("PROGRAMFILES(X86)", ""), "nodejs", "npm.cmd"),
    ]
    npm_path = next((p for p in candidates if p and os.path.exists(p)), None)

if not npm_path:
    raise RuntimeError("npm not found in PATH; please install Node.js and ensure npm is on PATH.")

NPM_CMD = [npm_path, "start"]


def find_free_port(start_port=3000, end_port=3100):
    """Find a free TCP port on localhost."""
    for port in range(start_port, end_port + 1):
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            try:
                s.bind(("", port))
                return port
            except OSError:
                continue
    raise RuntimeError("No free ports available")


def _run_process(cmd, cwd, env=None):
    """Run a subprocess and stream stdout/stderr."""
    try:
        return subprocess.Popen(
            cmd,
            cwd=cwd,
            env=env or os.environ.copy(),
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True,
        )
    except FileNotFoundError as e:
        raise FileNotFoundError(f"Command not found: {cmd[0]}\n" + str(e))


def _print_output(proc, name):
    """Print process output if it exists."""
    try:
        while True:
            line = proc.stdout.readline()
            if not line:
                break
            print(f"[{name}] {line.rstrip()}")
    except Exception:
        pass


def main():
    # Ensure environment files are available
    dotenv_path = os.path.join(BACKEND_DIR, ".env")
    if not os.path.exists(dotenv_path):
        print(f"Warning: {dotenv_path} not found. Backend may fail if it needs env vars.")

    # Validate directories exist (useful when running as an exe from elsewhere)
    if not os.path.isdir(BACKEND_DIR):
        raise FileNotFoundError(f"Backend directory not found: {BACKEND_DIR}")
    if not os.path.isdir(FRONTEND_DIR):
        raise FileNotFoundError(f"Frontend directory not found: {FRONTEND_DIR}")

    print("Starting backend server...")
    try:
        backend_proc = _run_process(UVICORN_CMD, cwd=BACKEND_DIR)
    except Exception as e:
        raise RuntimeError(f"Failed to start backend process: {e}")

    time.sleep(2)
    # Find an available port for the frontend (React defaults to 3000)
    frontend_port = find_free_port(FRONTEND_PORT, FRONTEND_PORT + 10)
    env = os.environ.copy()
    env["PORT"] = str(frontend_port)

    print(f"Starting frontend server on port {frontend_port}...")
    frontend_proc = _run_process(NPM_CMD, cwd=FRONTEND_DIR, env=env)

    # Open browser (prefer Chrome)
    url = f"http://localhost:{frontend_port}"
    print(f"Opening browser at {url}")

    chrome_paths = [
        os.path.join(os.environ.get("PROGRAMFILES", ""), "Google", "Chrome", "Application", "chrome.exe"),
        os.path.join(os.environ.get("PROGRAMFILES(X86)", ""), "Google", "Chrome", "Application", "chrome.exe"),
    ]

    chrome_path = next((p for p in chrome_paths if p and os.path.exists(p)), None)

    if chrome_path:
        try:
            # Use Chrome in app mode so it opens as a standalone window
            subprocess.Popen([chrome_path, "--app=" + url])
        except Exception:
            webbrowser.open(url)
    else:
        try:
            webbrowser.open(url)
        except Exception:
            pass

    # Print live output from both servers
    threading.Thread(target=_print_output, args=(backend_proc, "BACKEND"), daemon=True).start()
    threading.Thread(target=_print_output, args=(frontend_proc, "FRONTEND"), daemon=True).start()

    try:
        while True:
            if backend_proc.poll() is not None:
                print("Backend server exited.")
                break
            if frontend_proc.poll() is not None:
                print("Frontend server exited.")
                break
            time.sleep(1)
    except KeyboardInterrupt:
        print("Shutting down servers...")
    finally:
        for p in (frontend_proc, backend_proc):
            if p and p.poll() is None:
                p.terminate()
                try:
                    p.wait(timeout=5)
                except Exception:
                    p.kill()


if __name__ == "__main__":
    main()
