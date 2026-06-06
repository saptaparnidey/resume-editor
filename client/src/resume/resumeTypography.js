/**
 * Typography tokens extracted from TrishaHalder_Resume.pdf.
 * Used by PDF export to pin exact font styles onto the cloned DOM so the
 * downloaded file matches the live preview and source PDF.
 */

/** Terracotta used for rules, bars, and filled shapes in the source PDF. */
export const ACCENT_RULE = "#bf6649";

/** Terracotta used for section titles, bullets, dashes, and tagline dots. */
export const ACCENT_TEXT = "#c0664a";

/** Sage green for company · location and certification titles (source PDF #5a7a5d). */
export const COMPANY_GREEN = "#5a7a5d";

/**
 * RGB form of {@link COMPANY_GREEN}. Used for live preview and PDF export because
 * html2canvas preserves `rgb()` values more reliably than hex on styled text.
 */
export const COMPANY_GREEN_RGB = "rgb(90, 122, 93)";

/**
 * Locked inline style for Company · Location lines — Lora Italic 9 pt sage green.
 * Applied in the template so preview and export share the exact same colour.
 */
export const COMPANY_LINE_STYLE = {
  color: COMPANY_GREEN_RGB,
  fontFamily: '"Lora", Georgia, "Times New Roman", serif',
  fontStyle: "italic",
  fontWeight: 400,
  fontSize: "12px",
  WebkitTextFillColor: COMPANY_GREEN_RGB,
};

/** Primary body and heading ink colour. */
export const INK = "#1c1c1e";

/** Muted secondary text (dates, degrees, availability). */
export const MUTED = "#8a8580";

/** Header name colour. */
export const HEADER_TEXT = "#ffffff";

/** Header job title colour. */
export const HEADER_TITLE = "#ddd0c4";

/** Header tagline colour. */
export const HEADER_MUTED = "#a89888";

/** Serif stack matching the source PDF (Lora). */
export const SERIF_STACK = '"Lora", Georgia, "Times New Roman", serif';

/** Sans stack matching the source PDF (Poppins). */
export const SANS_STACK = '"Poppins", "Inter", system-ui, sans-serif';

/**
 * Exact font faces to preload before PDF rasterisation.
 * Each entry is passed to `document.fonts.load()`.
 */
export const FONT_PRELOAD_SPECS = [
  `400 36px ${SERIF_STACK}`,
  `300 16px ${SANS_STACK}`,
  `300 10.4px ${SANS_STACK}`,
  `700 9.6px ${SANS_STACK}`,
  `700 9.1px ${SANS_STACK}`,
  `400 10.4px ${SANS_STACK}`,
  `300 10px ${SANS_STACK}`,
  `400 12.5px ${SERIF_STACK}`,
  `500 13.6px ${SANS_STACK}`,
  `500 12.7px ${SANS_STACK}`,
  `300 10.9px ${SANS_STACK}`,
  `italic 400 12px ${SERIF_STACK}`,
  `italic 400 10.9px ${SERIF_STACK}`,
  `300 11.3px ${SANS_STACK}`,
  `300 12px ${SANS_STACK}`,
  `300 11.2px ${SANS_STACK}`,
];

/**
 * CSS selectors mapped to inline styles applied during PDF export.
 * Mirrors resume.css so html2canvas preserves fonts and colours.
 */
export const EXPORT_STYLE_PINS = [
  {
    selector: ".rz-name",
    styles: {
      fontFamily: SERIF_STACK,
      fontWeight: "400",
      fontSize: "36px",
      color: HEADER_TEXT,
    },
  },
  {
    selector: ".rz-title",
    styles: {
      fontFamily: SANS_STACK,
      fontWeight: "300",
      fontSize: "16px",
      color: HEADER_TITLE,
    },
  },
  {
    selector: ".rz-tagline",
    styles: {
      fontFamily: SANS_STACK,
      fontWeight: "300",
      fontSize: "10.4px",
      color: HEADER_MUTED,
    },
  },
  {
    selector: ".rz-tagline-item",
    styles: {
      fontFamily: SANS_STACK,
      fontWeight: "300",
      fontSize: "10.4px",
      color: HEADER_MUTED,
    },
  },
  {
    selector: ".rz-sidebar .rz-section-title",
    styles: {
      fontFamily: SANS_STACK,
      fontWeight: "700",
      fontSize: "9.1px",
      letterSpacing: "1px",
      color: ACCENT_TEXT,
      textTransform: "uppercase",
    },
  },
  {
    selector: ".rz-main .rz-section-title",
    styles: {
      fontFamily: SANS_STACK,
      fontWeight: "700",
      fontSize: "9.6px",
      letterSpacing: "1px",
      color: ACCENT_TEXT,
      textTransform: "uppercase",
    },
  },
  {
    selector: ".rz-contact",
    styles: {
      fontFamily: SANS_STACK,
      fontWeight: "400",
      fontSize: "10.4px",
      color: INK,
    },
  },
  {
    selector: ".rz-contact-muted",
    styles: {
      fontFamily: SANS_STACK,
      fontWeight: "300",
      fontSize: "10px",
      color: MUTED,
    },
  },
  {
    selector: ".rz-dash-list",
    styles: {
      fontFamily: SANS_STACK,
      fontWeight: "400",
      fontSize: "10.4px",
      color: INK,
    },
  },
  {
    selector: ".rz-dash-list li",
    styles: {
      fontFamily: SANS_STACK,
      fontWeight: "400",
      fontSize: "10.4px",
      color: INK,
    },
  },
  {
    selector: ".rz-cert-title",
    styles: {
      fontFamily: SERIF_STACK,
      fontStyle: "italic",
      fontWeight: "400",
      fontSize: "10.9px",
      color: COMPANY_GREEN_RGB,
      webkitTextFillColor: COMPANY_GREEN_RGB,
    },
    important: true,
  },
  {
    selector: ".rz-cert-issuer",
    styles: {
      fontFamily: SANS_STACK,
      fontWeight: "300",
      fontSize: "10px",
      color: MUTED,
    },
  },
  {
    selector: ".rz-profile",
    styles: {
      fontFamily: SERIF_STACK,
      fontWeight: "400",
      fontSize: "12.5px",
      color: INK,
    },
  },
  {
    selector: ".rz-entry-role",
    styles: {
      fontFamily: SANS_STACK,
      fontWeight: "500",
      fontSize: "13.6px",
      color: INK,
    },
  },
  {
    selector: ".rz-entry-institution",
    styles: {
      fontFamily: SANS_STACK,
      fontWeight: "500",
      fontSize: "12.7px",
      color: INK,
    },
  },
  {
    selector: ".rz-entry-date",
    styles: {
      fontFamily: SANS_STACK,
      fontWeight: "300",
      fontSize: "10.9px",
      color: MUTED,
    },
  },
  {
    selector: ".rz-entry-company",
    styles: {
      fontFamily: SERIF_STACK,
      fontStyle: "italic",
      fontWeight: "400",
      fontSize: "12px",
      color: COMPANY_GREEN_RGB,
      webkitTextFillColor: COMPANY_GREEN_RGB,
    },
    important: true,
  },
  {
    selector: ".rz-bullets",
    styles: {
      fontFamily: SANS_STACK,
      fontWeight: "300",
      fontSize: "11.3px",
      color: INK,
    },
  },
  {
    selector: ".rz-bullets li",
    styles: {
      fontFamily: SANS_STACK,
      fontWeight: "300",
      fontSize: "11.3px",
      color: INK,
    },
  },
  {
    selector: ".rz-edu-degree",
    styles: {
      fontFamily: SANS_STACK,
      fontWeight: "300",
      fontSize: "11.2px",
      color: MUTED,
    },
  },
];
