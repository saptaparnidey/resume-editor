import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import Editor from "./editor/Editor.jsx";
import PreviewStage from "./components/PreviewStage.jsx";
import PreviewModal from "./components/PreviewModal.jsx";
import ResumeExportTarget from "./components/ResumeExportTarget.jsx";
import {
  fetchDraft,
  fetchPublished,
  publishResume,
  resetDraft,
  saveDraft,
} from "./api.js";
import { downloadResumePdf } from "./utils/downloadPdf.js";

/**
 * Delay (ms) before an edit is auto-saved to the draft. Keeps typing snappy
 * while still persisting work without an explicit save.
 */
const AUTOSAVE_DELAY_MS = 800;

/**
 * How long (ms) a transient toast notification stays on screen.
 */
const TOAST_DURATION_MS = 2600;

/** Save-state machine values surfaced in the toolbar. */
const SAVE_STATE = {
  idle: "idle",
  saving: "saving",
  saved: "saved",
  error: "error",
};

/**
 * Root admin application: a split layout with the content editor on the left
 * and a live, pixel-faithful preview on the right. Handles loading, autosave,
 * publishing, full-screen preview and PDF download.
 */
export default function App() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saveState, setSaveState] = useState(SAVE_STATE.idle);
  const [published, setPublished] = useState(null);
  const [publishing, setPublishing] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [toast, setToast] = useState(null);
  const [downloading, setDownloading] = useState(false);
  /** Snapshot rendered into the off-screen export target right before PDF capture. */
  const [exportData, setExportData] = useState(null);

  const autosaveTimer = useRef(null);
  const isFirstLoad = useRef(true);
  const exportRef = useRef(null);

  /**
   * Briefly show a toast message in the corner.
   *
   * @param {string} message Text to display.
   */
  const notify = useCallback((message) => {
    setToast(message);
    window.setTimeout(() => setToast(null), TOAST_DURATION_MS);
  }, []);

  useEffect(() => {
    Promise.all([fetchDraft(), fetchPublished()])
      .then(([draft, pub]) => {
        setData(draft);
        setPublished(pub);
      })
      .catch(() => notify("Could not load resume data."))
      .finally(() => setLoading(false));
  }, [notify]);

  // Debounced autosave whenever the draft changes (skips the initial load).
  useEffect(() => {
    if (data === null) return undefined;
    if (isFirstLoad.current) {
      isFirstLoad.current = false;
      return undefined;
    }
    setSaveState(SAVE_STATE.saving);
    if (autosaveTimer.current) clearTimeout(autosaveTimer.current);
    autosaveTimer.current = window.setTimeout(() => {
      saveDraft(data)
        .then(() => setSaveState(SAVE_STATE.saved))
        .catch(() => setSaveState(SAVE_STATE.error));
    }, AUTOSAVE_DELAY_MS);
    return () => {
      if (autosaveTimer.current) clearTimeout(autosaveTimer.current);
    };
  }, [data]);

  /** Persist immediately, bypassing the autosave debounce. */
  const handleSaveNow = async () => {
    if (!data) return;
    setSaveState(SAVE_STATE.saving);
    try {
      await saveDraft(data);
      setSaveState(SAVE_STATE.saved);
      notify("Draft saved.");
    } catch {
      setSaveState(SAVE_STATE.error);
      notify("Save failed.");
    }
  };

  /** Snapshot the current draft as the published resume. */
  const handlePublish = async () => {
    if (!data) return;
    setPublishing(true);
    try {
      const result = await publishResume(data);
      setPublished(result);
      setSaveState(SAVE_STATE.saved);
      notify("Published! Preview and download are ready.");
    } catch {
      notify("Publish failed.");
    } finally {
      setPublishing(false);
    }
  };

  /** Reset the draft back to the original PDF content. */
  const handleReset = async () => {
    const confirmed = window.confirm(
      "Reset all content back to the original resume? This cannot be undone."
    );
    if (!confirmed) return;
    try {
      const fresh = await resetDraft();
      isFirstLoad.current = true;
      setData(fresh);
      notify("Content reset to original.");
    } catch {
      notify("Reset failed.");
    }
  };

  /**
   * Export the resume as a PDF by capturing the visible preview DOM node.
   * When called from the preview modal, captures exactly what is on screen.
   *
   * @param {object} [overrideData] Optional resume document to export.
   * @param {HTMLElement} [sourceContainer] Visible preview container to capture.
   */
  const handleDownload = async (overrideData, sourceContainer) => {
    const payload = overrideData ?? data;
    if (!payload) return;

    setDownloading(true);
    try {
      let container = sourceContainer;

      if (!container) {
        flushSync(() => setExportData(payload));
        await new Promise((resolve) => {
          requestAnimationFrame(() => requestAnimationFrame(resolve));
        });
        container = exportRef.current;
      }

      if (!container) {
        throw new Error("Export container not found.");
      }

      await downloadResumePdf(container, payload);
      notify("PDF downloaded.");
    } catch {
      notify("Download failed.");
    } finally {
      setExportData(null);
      setDownloading(false);
    }
  };

  if (loading) {
    return (
      <div className="boot">
        <div className="boot-spinner" />
        <p>Loading your resume…</p>
      </div>
    );
  }

  const hasPublished = Boolean(published);
  const exportRenderData = exportData ?? data;
  const saveLabel = {
    [SAVE_STATE.idle]: "All changes saved",
    [SAVE_STATE.saving]: "Saving…",
    [SAVE_STATE.saved]: "All changes saved",
    [SAVE_STATE.error]: "Save error",
  }[saveState];

  return (
    <>
    <div className="app no-print">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark">R</span>
          <div className="brand-text">
            <span className="brand-title">Resume Editor</span>
            <span className="brand-sub">Admin Panel</span>
          </div>
        </div>

        <div className="topbar-status">
          <span className={`save-dot save-dot-${saveState}`} />
          {saveLabel}
        </div>

        <div className="topbar-actions">
          <button type="button" className="btn btn-ghost" onClick={handleReset}>
            Reset
          </button>
          <button type="button" className="btn btn-soft" onClick={handleSaveNow}>
            Save
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handlePublish}
            disabled={publishing}
          >
            {publishing ? "Publishing…" : "Save & Publish"}
          </button>
          <span className="divider" />
          <button
            type="button"
            className="btn btn-soft"
            onClick={() => setShowPreview(true)}
            disabled={!hasPublished}
            title={hasPublished ? "Open full preview" : "Publish to enable"}
          >
            Preview
          </button>
          <button
            type="button"
            className="btn btn-soft"
            onClick={() => handleDownload()}
            disabled={downloading || !data}
            title="Download PDF (matches live preview)"
          >
            {downloading ? "Generating…" : "↓ Download"}
          </button>
        </div>
      </header>

      <main className="workspace">
        <section className="pane pane-editor">
          <div className="pane-head">
            <h2>Content</h2>
            <p>Edit any field — the template, fonts and colours stay locked.</p>
          </div>
          <div className="pane-scroll">
            <Editor data={data} onChange={setData} />
          </div>
        </section>

        <section className="pane pane-preview">
          <div className="pane-head">
            <h2>Live Preview</h2>
            <p>Exactly how your resume looks as you type.</p>
          </div>
          <PreviewStage data={data} />
        </section>
      </main>

      {showPreview && hasPublished ? (
        <PreviewModal
          data={published.data}
          publishedAt={published.publishedAt}
          onClose={() => setShowPreview(false)}
          onDownload={(source) => handleDownload(published.data, source)}
          downloading={downloading}
        />
      ) : null}

      {toast ? <div className="toast">{toast}</div> : null}
    </div>

      <ResumeExportTarget ref={exportRef} data={exportRenderData} />
    </>
  );
}
