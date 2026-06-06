import { spawn } from "node:child_process";
import { CLIENT_DIR, SERVER_DIR } from "./paths.js";

/**
 * Color codes used to visually distinguish interleaved server/client logs.
 */
const COLORS = {
  server: "\x1b[36m", // cyan
  client: "\x1b[35m", // magenta
  reset: "\x1b[0m",
};

/**
 * Spawn a long-lived child process and prefix every output line so the two
 * concurrent dev processes are easy to tell apart in a shared terminal.
 *
 * @param {string} label Short tag shown before each log line.
 * @param {string} color ANSI color code for the label.
 * @param {string} command Executable to run.
 * @param {string[]} args Arguments passed to the executable.
 * @param {string} cwd Working directory for the process.
 * @returns {import('node:child_process').ChildProcess} The spawned process.
 */
function run(label, color, command, args, cwd) {
  const child = spawn(command, args, { cwd, env: process.env });
  const prefix = `${color}[${label}]${COLORS.reset} `;
  const pipe = (stream) => {
    stream.setEncoding("utf8");
    stream.on("data", (chunk) => {
      chunk
        .split("\n")
        .filter((line) => line.length > 0)
        .forEach((line) => console.log(prefix + line));
    });
  };
  pipe(child.stdout);
  pipe(child.stderr);
  return child;
}

/**
 * Start the API server and the Vite dev server together for local
 * development (with hot reloading on the client).
 */
function main() {
  const server = run("server", COLORS.server, "node", ["index.js"], SERVER_DIR);
  const client = run("client", COLORS.client, "npm", ["run", "dev"], CLIENT_DIR);

  const shutdown = () => {
    server.kill("SIGTERM");
    client.kill("SIGTERM");
    process.exit(0);
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

main();
