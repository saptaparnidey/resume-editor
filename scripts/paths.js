import path from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Absolute path of the directory containing this module.
 * Used as the anchor for resolving every other project path so the scripts
 * behave identically regardless of the current working directory.
 */
const SCRIPTS_DIR = path.dirname(fileURLToPath(import.meta.url));

/** Absolute path to the repository root (parent of the scripts directory). */
export const ROOT_DIR = path.resolve(SCRIPTS_DIR, "..");

/** Directory where runtime artifacts (logs + pid file) are stored. */
export const LOGS_DIR = path.join(ROOT_DIR, "logs");

/**
 * File holding the PID of the background server process.
 * Used by the start/stop/status scripts to track the running instance.
 */
export const PID_FILE = path.join(LOGS_DIR, "server.pid");

/** Combined stdout/stderr log file for the background server process. */
export const LOG_FILE = path.join(LOGS_DIR, "server.log");

/** Absolute path to the server package directory. */
export const SERVER_DIR = path.join(ROOT_DIR, "server");

/** Absolute path to the client package directory. */
export const CLIENT_DIR = path.join(ROOT_DIR, "client");

/**
 * Default port the site is served on when no PORT env var is supplied.
 * Kept in one place so start/status scripts report a consistent URL.
 */
export const DEFAULT_PORT = 4178;
