import fs from "node:fs";
import { PID_FILE } from "./paths.js";

/**
 * Number of milliseconds to wait for a graceful shutdown (SIGTERM) before
 * escalating to a forceful kill (SIGKILL).
 */
const GRACEFUL_SHUTDOWN_MS = 800;

/**
 * Check whether a process is currently alive using a no-op signal probe.
 *
 * @param {number} pid Process id to probe.
 * @returns {boolean} True when the process exists and is reachable.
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
 * Stop the background server: send SIGTERM, then SIGKILL if it lingers, and
 * finally remove the stale pid file.
 */
function main() {
  if (!fs.existsSync(PID_FILE)) {
    console.log("No running server found (pid file missing).");
    return;
  }

  const pid = Number.parseInt(fs.readFileSync(PID_FILE, "utf8").trim(), 10);
  if (Number.isNaN(pid) || !isProcessAlive(pid)) {
    console.log("Server is not running; cleaning up pid file.");
    fs.rmSync(PID_FILE, { force: true });
    return;
  }

  try {
    process.kill(pid, "SIGTERM");
  } catch {
    // Process may have exited between the probe and the signal; ignore.
  }

  setTimeout(() => {
    if (isProcessAlive(pid)) {
      try {
        process.kill(pid, "SIGKILL");
      } catch {
        // Already gone.
      }
    }
    fs.rmSync(PID_FILE, { force: true });
    console.log(`Stopped server (pid ${pid}).`);
  }, GRACEFUL_SHUTDOWN_MS);
}

main();
