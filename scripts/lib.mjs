// Shared helpers for the setup/dev launchers. Pure Node, no dependencies.
import { spawn, spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(__dirname, "..");
export const FRONTEND = path.join(ROOT, "frontend");
export const BACKEND = path.join(ROOT, "backend");
export const VENV = path.join(BACKEND, ".venv");

const isWin = process.platform === "win32";

// npm needs the .cmd shim on Windows; spawning via shell handles both.
export const NPM = isWin ? "npm.cmd" : "npm";

export function venvPython() {
  return isWin
    ? path.join(VENV, "Scripts", "python.exe")
    : path.join(VENV, "bin", "python");
}

function basePython() {
  // Prefer the Windows launcher `py`, fall back to python/python3.
  for (const cmd of isWin ? ["py", "python"] : ["python3", "python"]) {
    const r = spawnSync(cmd, ["--version"], { stdio: "ignore", shell: true });
    if (r.status === 0) return cmd;
  }
  throw new Error("Python not found on PATH. Install Python 3.10+.");
}

function run(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { stdio: "inherit", shell: true, ...opts });
  if (r.status !== 0) {
    throw new Error(`Command failed: ${cmd} ${args.join(" ")}`);
  }
}

// Create the venv + install backend deps if needed.
export function ensureBackend() {
  if (!existsSync(venvPython())) {
    console.log("→ Creating Python virtual environment (backend/.venv)…");
    run(basePython(), ["-m", "venv", ".venv"], { cwd: BACKEND });
    console.log("→ Installing backend dependencies…");
    run(venvPython(), ["-m", "pip", "install", "--upgrade", "pip"], {
      cwd: BACKEND,
    });
    run(venvPython(), ["-m", "pip", "install", "-r", "requirements.txt"], {
      cwd: BACKEND,
    });
  }
}

// Install frontend deps if needed.
export function ensureFrontend() {
  if (!existsSync(path.join(FRONTEND, "node_modules"))) {
    console.log("→ Installing frontend dependencies (this can take a minute)…");
    run(NPM, ["install"], { cwd: FRONTEND });
  }
}

export function ensureAll() {
  ensureFrontend();
  ensureBackend();
}

// Spawn a long-running child and prefix its output.
export function launch(name, color, cmd, args, cwd) {
  const child = spawn(cmd, args, { cwd, shell: true });
  const tag = `\x1b[${color}m[${name}]\x1b[0m`;
  const pipe = (stream, out) => {
    let buf = "";
    stream.on("data", (chunk) => {
      buf += chunk.toString();
      const lines = buf.split("\n");
      buf = lines.pop();
      for (const line of lines) out.write(`${tag} ${line}\n`);
    });
  };
  pipe(child.stdout, process.stdout);
  pipe(child.stderr, process.stderr);
  return child;
}
