import express from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { getDefaultResume } from "./defaultResume.js";

/** Absolute path of this server module's directory. */
const SERVER_DIR = path.dirname(fileURLToPath(import.meta.url));

/** Directory where the draft and published JSON documents live. */
const DATA_DIR = path.join(SERVER_DIR, "data");

/** Path to the editable draft document (the live "work in progress"). */
const DRAFT_FILE = path.join(DATA_DIR, "draft.json");

/** Path to the published snapshot (what Preview/Download render). */
const PUBLISHED_FILE = path.join(DATA_DIR, "published.json");

/** Path to the built client assets served in production. */
const CLIENT_DIST_DIR = path.join(SERVER_DIR, "..", "client", "dist");

/** Default port used when the PORT environment variable is not set. */
const DEFAULT_PORT = 4178;

/** Maximum accepted JSON body size; resume documents are tiny, so this is ample. */
const JSON_BODY_LIMIT = "1mb";

/** HTTP status code for a resource that has not been created yet. */
const STATUS_NOT_FOUND = 404;

/** HTTP status code for a malformed request payload. */
const STATUS_BAD_REQUEST = 400;

/**
 * Read and parse a JSON file, returning a fallback when it does not exist.
 *
 * @param {string} filePath Absolute path to the JSON file.
 * @param {*} fallback Value returned when the file is missing.
 * @returns {*} Parsed JSON content, or the fallback.
 */
function readJson(filePath, fallback) {
  if (!fs.existsSync(filePath)) return fallback;
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

/**
 * Write a value to disk as pretty-printed JSON, creating the data dir first.
 *
 * @param {string} filePath Absolute path to write to.
 * @param {*} value Serialisable value to persist.
 */
function writeJson(filePath, value) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(value, null, 2), "utf8");
}

/**
 * Ensure a draft document exists on first run by seeding it from the default
 * resume content transcribed from the source PDF.
 */
function ensureSeed() {
  if (!fs.existsSync(DRAFT_FILE)) {
    writeJson(DRAFT_FILE, getDefaultResume());
  }
}

/**
 * Lightweight structural validation for an incoming resume payload. Guards
 * against obviously broken saves while keeping the schema flexible.
 *
 * @param {*} data Candidate resume document.
 * @returns {boolean} True when the payload has the required top-level shape.
 */
function isValidResume(data) {
  return (
    data &&
    typeof data === "object" &&
    typeof data.name === "string" &&
    typeof data.contact === "object" &&
    Array.isArray(data.experience) &&
    Array.isArray(data.education)
  );
}

const app = express();
app.use(express.json({ limit: JSON_BODY_LIMIT }));

ensureSeed();

/** Return the current editable draft. */
app.get("/api/resume", (_req, res) => {
  res.json(readJson(DRAFT_FILE, getDefaultResume()));
});

/** Persist the editable draft (auto-save / explicit save from the editor). */
app.put("/api/resume", (req, res) => {
  if (!isValidResume(req.body)) {
    return res
      .status(STATUS_BAD_REQUEST)
      .json({ error: "Invalid resume payload." });
  }
  writeJson(DRAFT_FILE, req.body);
  res.json({ ok: true, savedAt: new Date().toISOString() });
});

/** Reset the draft back to the original PDF content. */
app.post("/api/resume/reset", (_req, res) => {
  const fresh = getDefaultResume();
  writeJson(DRAFT_FILE, fresh);
  res.json(fresh);
});

/** Publish: snapshot the current draft as the published resume. */
app.post("/api/resume/publish", (req, res) => {
  const payload = isValidResume(req.body)
    ? req.body
    : readJson(DRAFT_FILE, getDefaultResume());
  if (isValidResume(req.body)) {
    writeJson(DRAFT_FILE, req.body);
  }
  const published = { data: payload, publishedAt: new Date().toISOString() };
  writeJson(PUBLISHED_FILE, published);
  res.json(published);
});

/** Return the published snapshot, or 404 when nothing has been published. */
app.get("/api/resume/published", (_req, res) => {
  const published = readJson(PUBLISHED_FILE, null);
  if (!published) {
    return res.status(STATUS_NOT_FOUND).json({ error: "Nothing published yet." });
  }
  res.json(published);
});

// Serve the built client (production) with SPA fallback.
if (fs.existsSync(CLIENT_DIST_DIR)) {
  app.use(express.static(CLIENT_DIST_DIR));
  app.get("*", (_req, res) => {
    res.sendFile(path.join(CLIENT_DIST_DIR, "index.html"));
  });
}

const port = Number.parseInt(process.env.PORT || String(DEFAULT_PORT), 10);
app.listen(port, () => {
  console.log(`Resume Editor server listening on http://localhost:${port}`);
});
