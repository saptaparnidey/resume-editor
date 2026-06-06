import { useEffect, useRef } from "react";
import ResumePreview from "../resume/ResumePreview.jsx";

/**
 * Full-screen modal that displays the published resume at full fidelity and
 * offers the Download action. The download captures this visible preview node
 * directly so the PDF matches what you see here.
 *
 * @param {{data: object, publishedAt?: string, onClose: () => void,
 *   onDownload: (source: HTMLElement) => void, downloading?: boolean}} props
 */
export default function PreviewModal({ data, publishedAt, onClose, onDownload, downloading = false }) {
  const previewRef = useRef(null);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(event) => event.stopPropagation()}>
        <div className="modal-bar">
          <div className="modal-bar-info">
            <strong>Published preview</strong>
            {publishedAt ? (
              <span className="modal-bar-time">
                Published {new Date(publishedAt).toLocaleString()}
              </span>
            ) : null}
          </div>
          <div className="modal-bar-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => previewRef.current && onDownload(previewRef.current)}
              disabled={downloading}
            >
              {downloading ? "Generating…" : "↓ Download PDF"}
            </button>
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Close
            </button>
          </div>
        </div>
        <div className="modal-scroll">
          <div ref={previewRef} className="modal-preview-root">
            <ResumePreview data={data} />
          </div>
        </div>
      </div>
    </div>
  );
}
