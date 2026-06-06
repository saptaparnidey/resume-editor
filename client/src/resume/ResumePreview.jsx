import "./resume.css";
import { COMPANY_LINE_STYLE } from "./resumeTypography.js";

/**
 * A fixed, non-editable section heading used across both columns. The visual
 * treatment (accent color, condensed uppercase, rule under the title) is part of the
 * locked template and must never be configurable from the editor.
 *
 * @param {{children: React.ReactNode}} props
 */
function SectionTitle({ children }) {
  return <h2 className="rz-section-title">{children}</h2>;
}

/**
 * Renders the resume exactly as the source PDF template: a dark full-width
 * header band with a left terracotta stripe (name / title / tagline),
 * a terracotta divider, then a cream sidebar (contact / skills / tools /
 * certification) and a white main column (profile / experience / education).
 *
 * This component is purely presentational. It receives the resume document
 * and lays it out; it never exposes any styling controls, which guarantees
 * the template, fonts and colours stay identical regardless of edits.
 *
 * @param {{data: object}} props The resume document to render.
 */
export default function ResumePreview({ data }) {
  if (!data) return null;
  const {
    name,
    title,
    tagline = [],
    contact = {},
    skills = [],
    tools = [],
    certifications = [],
    profile,
    experience = [],
    education = [],
  } = data;

  return (
    <article className="rz-page" id="resume-print-root">
      <header className="rz-header">
        <h1 className="rz-name">{name}</h1>
        {title ? <div className="rz-title">{title}</div> : null}
        {tagline.length > 0 ? (
          <div className="rz-tagline">
            {tagline.map((item, index) => (
              <span key={index} className="rz-tagline-item">
                {item}
              </span>
            ))}
          </div>
        ) : null}
      </header>

      <div className="rz-header-rule" aria-hidden="true" />

      <div className="rz-body">
        <aside className="rz-sidebar">
          <section className="rz-section">
            <SectionTitle>Contact</SectionTitle>
            <ul className="rz-contact">
              {contact.location ? <li>{contact.location}</li> : null}
              {contact.availability ? (
                <li className="rz-contact-muted">{contact.availability}</li>
              ) : null}
              {contact.phone ? <li>{contact.phone}</li> : null}
              {contact.email ? <li>{contact.email}</li> : null}
              {contact.linkedin ? <li>{contact.linkedin}</li> : null}
              {contact.postalCode ? <li>{contact.postalCode}</li> : null}
            </ul>
          </section>

          {skills.length > 0 ? (
            <section className="rz-section">
              <SectionTitle>Skills</SectionTitle>
              <ul className="rz-dash-list">
                {skills.map((skill, index) => (
                  <li key={index}>{skill}</li>
                ))}
              </ul>
            </section>
          ) : null}

          {tools.length > 0 ? (
            <section className="rz-section">
              <SectionTitle>Tools</SectionTitle>
              <ul className="rz-dash-list">
                {tools.map((tool, index) => (
                  <li key={index}>{tool}</li>
                ))}
              </ul>
            </section>
          ) : null}

          {certifications.length > 0 ? (
            <section className="rz-section">
              <SectionTitle>Certification</SectionTitle>
              <ul className="rz-cert-list">
                {certifications.map((cert, index) => (
                  <li key={index}>
                    <span className="rz-cert-title">{cert.title}</span>
                    {cert.issuer ? (
                      <span className="rz-cert-issuer">{cert.issuer}</span>
                    ) : null}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </aside>

        <main className="rz-main">
          {profile ? (
            <section className="rz-section">
              <SectionTitle>Profile</SectionTitle>
              <p className="rz-profile">{profile}</p>
            </section>
          ) : null}

          {experience.length > 0 ? (
            <section className="rz-section">
              <SectionTitle>Experience</SectionTitle>
              {experience.map((job, index) => (
                <div key={index} className="rz-entry">
                  <div className="rz-entry-head">
                    <span className="rz-entry-role">{job.role}</span>
                    <span className="rz-entry-date">{job.date}</span>
                  </div>
                  {job.company ? (
                    <div className="rz-entry-company" style={COMPANY_LINE_STYLE}>
                      {job.company}
                    </div>
                  ) : null}
                  {Array.isArray(job.bullets) && job.bullets.length > 0 ? (
                    <ul className="rz-bullets">
                      {job.bullets.map((bullet, bulletIndex) => (
                        <li key={bulletIndex}>{bullet}</li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              ))}
            </section>
          ) : null}

          {education.length > 0 ? (
            <section className="rz-section">
              <SectionTitle>Education</SectionTitle>
              {education.map((edu, index) => (
                <div key={index} className="rz-entry">
                  <div className="rz-entry-head">
                    <span className="rz-entry-institution">{edu.institution}</span>
                    <span className="rz-entry-date">{edu.date}</span>
                  </div>
                  {edu.degree ? (
                    <div className="rz-edu-degree">{edu.degree}</div>
                  ) : null}
                </div>
              ))}
            </section>
          ) : null}
        </main>
      </div>
    </article>
  );
}
