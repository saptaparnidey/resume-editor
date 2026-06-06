/**
 * Reusable, controlled form primitives for the resume editor. They are kept
 * deliberately small and presentational; all state lives in the parent so the
 * single source of truth (the resume draft) drives the live preview.
 */

/**
 * Labelled single-line text input.
 *
 * @param {{label: string, value: string, onChange: (v: string) => void,
 *   placeholder?: string}} props
 */
export function TextInput({ label, value, onChange, placeholder }) {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      <input
        type="text"
        className="field-input"
        value={value ?? ""}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

/**
 * Labelled multi-line text area used for longer prose such as the profile.
 *
 * @param {{label: string, value: string, onChange: (v: string) => void,
 *   rows?: number, placeholder?: string}} props
 */
export function TextArea({ label, value, onChange, rows = 4, placeholder }) {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      <textarea
        className="field-input field-textarea"
        rows={rows}
        value={value ?? ""}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

/**
 * Editor for an ordered list of plain strings (skills, tools, tagline,
 * bullet points). Supports add, edit, remove and reorder.
 *
 * @param {{label: string, items: string[], onChange: (items: string[]) => void,
 *   placeholder?: string, addLabel?: string}} props
 */
export function StringList({ label, items, onChange, placeholder, addLabel }) {
  const list = Array.isArray(items) ? items : [];

  const updateAt = (index, value) => {
    const next = [...list];
    next[index] = value;
    onChange(next);
  };

  const removeAt = (index) => {
    onChange(list.filter((_, i) => i !== index));
  };

  const move = (index, delta) => {
    const target = index + delta;
    if (target < 0 || target >= list.length) return;
    const next = [...list];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  return (
    <div className="field">
      {label ? <span className="field-label">{label}</span> : null}
      <div className="string-list">
        {list.map((item, index) => (
          <div className="string-row" key={index}>
            <input
              type="text"
              className="field-input"
              value={item}
              placeholder={placeholder}
              onChange={(event) => updateAt(index, event.target.value)}
            />
            <div className="row-actions">
              <button
                type="button"
                className="icon-btn"
                title="Move up"
                onClick={() => move(index, -1)}
                disabled={index === 0}
              >
                ↑
              </button>
              <button
                type="button"
                className="icon-btn"
                title="Move down"
                onClick={() => move(index, 1)}
                disabled={index === list.length - 1}
              >
                ↓
              </button>
              <button
                type="button"
                className="icon-btn icon-btn-danger"
                title="Remove"
                onClick={() => removeAt(index)}
              >
                ✕
              </button>
            </div>
          </div>
        ))}
      </div>
      <button
        type="button"
        className="add-btn"
        onClick={() => onChange([...list, ""])}
      >
        + {addLabel || "Add item"}
      </button>
    </div>
  );
}
