import { useState } from "react";
import { StringList, TextArea, TextInput } from "./fields.jsx";

/**
 * Collapsible panel that groups one logical part of the resume in the editor.
 *
 * @param {{title: string, badge?: string|number, defaultOpen?: boolean,
 *   children: React.ReactNode}} props
 */
function Section({ title, badge, defaultOpen = false, children }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className={`acc ${open ? "acc-open" : ""}`}>
      <button
        type="button"
        className="acc-head"
        onClick={() => setOpen((value) => !value)}
      >
        <span className="acc-title">{title}</span>
        {badge !== undefined ? <span className="acc-badge">{badge}</span> : null}
        <span className="acc-chevron">{open ? "▾" : "▸"}</span>
      </button>
      {open ? <div className="acc-body">{children}</div> : null}
    </section>
  );
}

/**
 * Header + remove/reorder controls shared by every repeatable card (an
 * experience entry, education entry or certification).
 *
 * @param {{index: number, total: number, label: string,
 *   onMove: (from: number, delta: number) => void,
 *   onRemove: (index: number) => void}} props
 */
function CardControls({ index, total, label, onMove, onRemove }) {
  return (
    <div className="card-head">
      <span className="card-label">{label}</span>
      <div className="row-actions">
        <button
          type="button"
          className="icon-btn"
          title="Move up"
          onClick={() => onMove(index, -1)}
          disabled={index === 0}
        >
          ↑
        </button>
        <button
          type="button"
          className="icon-btn"
          title="Move down"
          onClick={() => onMove(index, 1)}
          disabled={index === total - 1}
        >
          ↓
        </button>
        <button
          type="button"
          className="icon-btn icon-btn-danger"
          title="Remove"
          onClick={() => onRemove(index)}
        >
          ✕
        </button>
      </div>
    </div>
  );
}

/**
 * The full resume editing form. It renders controlled inputs for every field
 * of the resume document and reports any change upward via `onChange`, which
 * immediately re-renders the live preview.
 *
 * @param {{data: object, onChange: (next: object) => void}} props
 */
export default function Editor({ data, onChange }) {
  /**
   * Produce a new resume object with a single top-level key replaced.
   *
   * @param {string} key Top-level field name.
   * @param {*} value New value for that field.
   */
  const setField = (key, value) => onChange({ ...data, [key]: value });

  /**
   * Replace a single nested field on the contact object.
   *
   * @param {string} key Contact field name.
   * @param {string} value New value.
   */
  const setContact = (key, value) =>
    onChange({ ...data, contact: { ...data.contact, [key]: value } });

  /**
   * Immutably update one item inside a list-valued top-level field.
   *
   * @param {string} key Top-level list field name (e.g. "experience").
   * @param {number} index Index of the item to update.
   * @param {object} patch Partial object merged into the item.
   */
  const updateListItem = (key, index, patch) => {
    const next = [...data[key]];
    next[index] = { ...next[index], ...patch };
    setField(key, next);
  };

  /**
   * Move an item within a list-valued top-level field.
   *
   * @param {string} key Top-level list field name.
   * @param {number} index Item index to move.
   * @param {number} delta Direction (-1 up, +1 down).
   */
  const moveListItem = (key, index, delta) => {
    const target = index + delta;
    const list = data[key];
    if (target < 0 || target >= list.length) return;
    const next = [...list];
    [next[index], next[target]] = [next[target], next[index]];
    setField(key, next);
  };

  /**
   * Remove an item from a list-valued top-level field.
   *
   * @param {string} key Top-level list field name.
   * @param {number} index Item index to remove.
   */
  const removeListItem = (key, index) =>
    setField(key, data[key].filter((_, i) => i !== index));

  return (
    <div className="editor">
      <Section title="Header" defaultOpen>
        <TextInput
          label="Full name"
          value={data.name}
          onChange={(value) => setField("name", value)}
        />
        <TextInput
          label="Headline / role"
          value={data.title}
          onChange={(value) => setField("title", value)}
        />
        <StringList
          label="Tagline keywords"
          items={data.tagline}
          placeholder="e.g. SEO Content"
          addLabel="Add keyword"
          onChange={(value) => setField("tagline", value)}
        />
      </Section>

      <Section title="Contact">
        <TextInput
          label="Location"
          value={data.contact?.location}
          onChange={(value) => setContact("location", value)}
        />
        <TextInput
          label="Availability"
          value={data.contact?.availability}
          onChange={(value) => setContact("availability", value)}
        />
        <TextInput
          label="Phone"
          value={data.contact?.phone}
          onChange={(value) => setContact("phone", value)}
        />
        <TextInput
          label="Email"
          value={data.contact?.email}
          onChange={(value) => setContact("email", value)}
        />
        <TextInput
          label="LinkedIn"
          value={data.contact?.linkedin}
          onChange={(value) => setContact("linkedin", value)}
        />
        <TextInput
          label="Postal code"
          value={data.contact?.postalCode}
          onChange={(value) => setContact("postalCode", value)}
        />
      </Section>

      <Section title="Skills" badge={data.skills?.length ?? 0}>
        <StringList
          items={data.skills}
          placeholder="e.g. Keyword Research"
          addLabel="Add skill"
          onChange={(value) => setField("skills", value)}
        />
      </Section>

      <Section title="Tools" badge={data.tools?.length ?? 0}>
        <StringList
          items={data.tools}
          placeholder="e.g. Grammarly"
          addLabel="Add tool"
          onChange={(value) => setField("tools", value)}
        />
      </Section>

      <Section
        title="Certifications"
        badge={data.certifications?.length ?? 0}
      >
        {(data.certifications ?? []).map((cert, index) => (
          <div className="card" key={index}>
            <CardControls
              index={index}
              total={data.certifications.length}
              label={`Certification ${index + 1}`}
              onMove={(i, delta) => moveListItem("certifications", i, delta)}
              onRemove={(i) => removeListItem("certifications", i)}
            />
            <TextInput
              label="Title"
              value={cert.title}
              onChange={(value) =>
                updateListItem("certifications", index, { title: value })
              }
            />
            <TextInput
              label="Issuer"
              value={cert.issuer}
              onChange={(value) =>
                updateListItem("certifications", index, { issuer: value })
              }
            />
          </div>
        ))}
        <button
          type="button"
          className="add-btn"
          onClick={() =>
            setField("certifications", [
              ...(data.certifications ?? []),
              { title: "", issuer: "" },
            ])
          }
        >
          + Add certification
        </button>
      </Section>

      <Section title="Profile">
        <TextArea
          label="Profile summary"
          rows={5}
          value={data.profile}
          onChange={(value) => setField("profile", value)}
        />
      </Section>

      <Section title="Experience" badge={data.experience?.length ?? 0}>
        {(data.experience ?? []).map((job, index) => (
          <div className="card" key={index}>
            <CardControls
              index={index}
              total={data.experience.length}
              label={`Role ${index + 1}`}
              onMove={(i, delta) => moveListItem("experience", i, delta)}
              onRemove={(i) => removeListItem("experience", i)}
            />
            <TextInput
              label="Role / title"
              value={job.role}
              onChange={(value) =>
                updateListItem("experience", index, { role: value })
              }
            />
            <TextInput
              label="Date range"
              value={job.date}
              onChange={(value) =>
                updateListItem("experience", index, { date: value })
              }
            />
            <TextInput
              label="Company · Location"
              value={job.company}
              onChange={(value) =>
                updateListItem("experience", index, { company: value })
              }
            />
            <StringList
              label="Bullet points"
              items={job.bullets}
              placeholder="Describe an achievement"
              addLabel="Add bullet"
              onChange={(value) =>
                updateListItem("experience", index, { bullets: value })
              }
            />
          </div>
        ))}
        <button
          type="button"
          className="add-btn"
          onClick={() =>
            setField("experience", [
              ...(data.experience ?? []),
              { role: "", date: "", company: "", bullets: [""] },
            ])
          }
        >
          + Add experience
        </button>
      </Section>

      <Section title="Education" badge={data.education?.length ?? 0}>
        {(data.education ?? []).map((edu, index) => (
          <div className="card" key={index}>
            <CardControls
              index={index}
              total={data.education.length}
              label={`Education ${index + 1}`}
              onMove={(i, delta) => moveListItem("education", i, delta)}
              onRemove={(i) => removeListItem("education", i)}
            />
            <TextInput
              label="Institution"
              value={edu.institution}
              onChange={(value) =>
                updateListItem("education", index, { institution: value })
              }
            />
            <TextInput
              label="Date range"
              value={edu.date}
              onChange={(value) =>
                updateListItem("education", index, { date: value })
              }
            />
            <TextInput
              label="Degree · Location"
              value={edu.degree}
              onChange={(value) =>
                updateListItem("education", index, { degree: value })
              }
            />
          </div>
        ))}
        <button
          type="button"
          className="add-btn"
          onClick={() =>
            setField("education", [
              ...(data.education ?? []),
              { institution: "", date: "", degree: "" },
            ])
          }
        >
          + Add education
        </button>
      </Section>
    </div>
  );
}
