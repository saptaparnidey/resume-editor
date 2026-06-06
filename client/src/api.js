/**
 * Base path for all API calls. Relative so it works identically behind the
 * Vite dev proxy and when served by the Express server in production.
 */
const API_BASE = "/api";

/**
 * Perform a JSON fetch and throw a descriptive error on non-2xx responses.
 *
 * @param {string} url Request URL.
 * @param {RequestInit} [options] Fetch options.
 * @returns {Promise<*>} Parsed JSON body.
 */
async function request(url, options) {
  const response = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Request failed: ${response.status}`);
  }
  return response.json();
}

/**
 * Fetch the current editable draft resume.
 *
 * @returns {Promise<object>} The draft resume document.
 */
export function fetchDraft() {
  return request(`${API_BASE}/resume`);
}

/**
 * Persist the draft resume.
 *
 * @param {object} resume The full resume document to save.
 * @returns {Promise<{ok: boolean, savedAt: string}>} Save acknowledgement.
 */
export function saveDraft(resume) {
  return request(`${API_BASE}/resume`, {
    method: "PUT",
    body: JSON.stringify(resume),
  });
}

/**
 * Publish the given resume, snapshotting it for preview/download.
 *
 * @param {object} resume The resume document to publish.
 * @returns {Promise<{data: object, publishedAt: string}>} Published snapshot.
 */
export function publishResume(resume) {
  return request(`${API_BASE}/resume/publish`, {
    method: "POST",
    body: JSON.stringify(resume),
  });
}

/**
 * Fetch the latest published snapshot.
 *
 * @returns {Promise<{data: object, publishedAt: string}|null>} Published
 *   snapshot, or null when nothing has been published yet.
 */
export async function fetchPublished() {
  const response = await fetch(`${API_BASE}/resume/published`);
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Request failed: ${response.status}`);
  return response.json();
}

/**
 * Reset the draft back to the original PDF content.
 *
 * @returns {Promise<object>} The freshly reset resume document.
 */
export function resetDraft() {
  return request(`${API_BASE}/resume/reset`, { method: "POST" });
}
