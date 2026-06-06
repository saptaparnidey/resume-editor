import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import {
  CLIENT_DIR,
  DEFAULT_PORT,
  LOG_FILE,
  LOGS_DIR,
  PID_FILE,
  ROOT_DIR,
  SERVER_DIR,
} from "./paths.js";

/**
 * Exit code returned by the npm child processes on success.
 * Centralised so the success check reads clearly.
 */
const SUCCESS_EXIT_CODE = 0;

/**
 * Milliseconds to wait after spawning the server before reporting the URL.
 * Gives the process enough time to bind the port (or fail fast and log).
 */
const STARTUP_GRACE_MS = 1200;

/**
 * Determine whether a process with the given PID is currently alive.
 * Uses signal 0 which performs an existence/permission check without
 * actually delivering a signal to the target process.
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
 * Read the tracked PID from the pid file, if a live process owns it.
 *
 * @returns {number|null} The running server PID, or null when none is active.
 */
function readRunningPid() {
  if (!fs.existsSync(PID_FILE)) return null;
  const pid = Number.parseInt(fs.readFileSync(PID_FILE, "utf8").trim(), 10);
  if (Number.isNaN(pid)) return null;
  return isProcessAlive(pid) ? pid : null;
}

/**
 * Install dependencies for a package only when its node_modules is missing.
 * Avoids slow reinstalls on every start while still bootstrapping a fresh
 * checkout automatically.
 *
 * @param {string} cwd Absolute path to the package directory.
 * @param {string} label Human readable name used in log output.
 */
function ensureDependencies(cwd, label) {
  if (fs.existsSync(`${cwd}/node_modules`)) return;
  console.log(`Installing ${label} dependencies...`);
  const result = spawnSync("npm", ["install"], { cwd, stdio: "inherit" });
  if (result.status !== SUCCESS_EXIT_CODE) {
    throw new Error(`Failed to install ${label} dependencies.`);
  }
}

/**
 * Build the client into static assets that the server will serve.
 */
function buildClient() {
  console.log("Building client...");
  const result = spawnSync("npm", ["run", "build"], {
    cwd: CLIENT_DIR,
    stdio: "inherit",
  });
  if (result.status !== SUCCESS_EXIT_CODE) {
    throw new Error("Client build failed.");
  }
}

/**
 * Entry point: ensure deps, build the client, then launch the Express server
 * as a detached background process whose output is captured to a log file.
 */
function main() {
  const runningPid = readRunningPid();
  if (runningPid !== null) {
    console.log(`Server already running (pid ${runningPid}).`);
    console.log(`Open http://localhost:${process.env.PORT || DEFAULT_PORT}`);
    console.log("Run `npm stop` to stop it.");
    return;
  }

  fs.mkdirSync(LOGS_DIR, { recursive: true });

  ensureDependencies(SERVER_DIR, "server");
  ensureDependencies(CLIENT_DIR, "client");
  buildClient();

  const logFd = fs.openSync(LOG_FILE, "a");
  const child = spawn("node", ["index.js"], {
    cwd: SERVER_DIR,
    detached: true,
    stdio: ["ignore", logFd, logFd],
    env: { ...process.env, PORT: process.env.PORT || String(DEFAULT_PORT) },
  });

  fs.writeFileSync(PID_FILE, String(child.pid));
  child.unref();

  setTimeout(() => {
    const port = process.env.PORT || DEFAULT_PORT;
    if (isProcessAlive(child.pid)) {
      console.log(`\nResume Editor is running in the background.`);
      console.log(`  URL:  http://localhost:${port}`);
      console.log(`  PID:  ${child.pid}`);
      console.log(`  Logs: ${LOG_FILE.replace(`${ROOT_DIR}/`, "")}`);
      console.log(`\nStop it any time with: npm stop`);
    } else {
      console.error("Server failed to start. Check the log:");
      console.error(`  ${LOG_FILE}`);
      process.exitCode = 1;
    }
  }, STARTUP_GRACE_MS);
}

main();
