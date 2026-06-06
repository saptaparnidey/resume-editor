import fs from "node:fs";
import { DEFAULT_PORT, PID_FILE } from "./paths.js";

/**
 * Probe whether a PID maps to a live process.
 *
 * @param {number} pid Process id to probe.
 * @returns {boolean} True when the process is alive.
 */
function isProcessAlive(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

/**
 * Print whether the background server is currently running.
 */
function main() {
  const port = process.env.PORT || DEFAULT_PORT;
  if (!fs.existsSync(PID_FILE)) {
    console.log("Status: stopped");
    return;
  }
  const pid = Number.parseInt(fs.readFileSync(PID_FILE, "utf8").trim(), 10);
  if (!Number.isNaN(pid) && isProcessAlive(pid)) {
    console.log(`Status: running (pid ${pid}) at http://localhost:${port}`);
  } else {
    console.log("Status: stopped (stale pid file)");
  }
}

main();
