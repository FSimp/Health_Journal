// Single-command launcher: ensures deps are installed, then runs the Flask
// backend and the Vite frontend together. Ctrl+C stops both.
import { ensureAll, launch, NPM, venvPython, BACKEND, FRONTEND } from "./lib.mjs";

ensureAll();

console.log("\n\x1b[1mStarting Health Journal…\x1b[0m");
console.log("  Frontend → http://localhost:5173");
console.log("  Backend  → http://127.0.0.1:5000\n");

const backend = launch("api", "36", venvPython(), ["app.py"], BACKEND); // cyan
const frontend = launch("web", "35", NPM, ["run", "dev"], FRONTEND); // magenta

let shuttingDown = false;
function shutdown() {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log("\nShutting down…");
  backend.kill();
  frontend.kill();
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

// If either process dies, take the other down too.
backend.on("exit", (code) => {
  if (!shuttingDown) {
    console.error(`\n[api] exited (code ${code}).`);
    shutdown();
  }
});
frontend.on("exit", (code) => {
  if (!shuttingDown) {
    console.error(`\n[web] exited (code ${code}).`);
    shutdown();
  }
});
