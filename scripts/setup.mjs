// One-time setup: install frontend + backend dependencies.
import { ensureAll } from "./lib.mjs";

ensureAll();
console.log("\n✓ Setup complete. Run `npm run dev` to start the app.");
