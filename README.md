# Resume Editor — Admin Panel

A fullstack admin panel for editing the content of a fixed resume template
(transcribed from `TrishaHalder_Resume.pdf`). You can add or modify **content
only** — the template, layout, fonts and colours are locked and never change.
A live preview sits on the right of the editor so you see every change as you
type. After you **Save & Publish**, the **Preview** and **Download (PDF)**
actions become available.

## Stack

- **Frontend:** React + Vite (admin panel + live preview, rendered from the
  same locked template used for export).
- **Backend:** Express API that persists the draft and the published snapshot
  as JSON.

## Quick start

From the project root:

```bash
# Start the site in the background (installs deps + builds on first run)
npm start

# Check whether it is running
npm run status

# Stop the background site
npm stop
```

`npm start` prints the local URL (default <http://localhost:4178>). Logs are
written to `logs/server.log` and the process id to `logs/server.pid`.

### Development (hot reload)

```bash
npm run install:all   # one-time: install root, server and client deps
npm run dev           # Vite dev server + API with live reload
```

The Vite dev server runs on <http://localhost:5173> and proxies `/api` to the
Express server on port `4178`.

## How it works

| Area | What you can do | What stays locked |
| --- | --- | --- |
| Editor (left) | Edit name, contact, skills, tools, certifications, profile, experience, education; add/remove/reorder items | — |
| Preview (right) | See changes live | Template, fonts, colours, layout |
| Publish | Snapshot the current content | — |
| Preview / Download | View full-screen and export to PDF | Matches the live preview exactly |

### Why the look never changes

All editing flows through a single data document. The template
(`client/src/resume/ResumePreview.jsx` + `resume.css`) renders that data with
fixed styling and exposes **no** styling controls, so edits can only ever
change text — never the design.

### Download / PDF

Download captures the same full-size resume template shown in the live preview
(using `html2pdf.js`) and saves it directly as a PDF file. It no longer uses
the browser print dialog, so fonts, colours, and layout match what you see on
screen.

## Scripts

| Command | Description |
| --- | --- |
| `npm start` | Build client + run the server in the background |
| `npm stop` | Stop the background server |
| `npm run status` | Report running/stopped state |
| `npm run dev` | Run server + client with hot reload (foreground) |
| `npm run build` | Build the client only |
| `npm run install:all` | Install all dependencies |
```
