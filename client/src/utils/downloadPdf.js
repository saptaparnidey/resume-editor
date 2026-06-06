import {
  COMPANY_GREEN_RGB,
  COMPANY_LINE_STYLE,
  EXPORT_STYLE_PINS,
  FONT_PRELOAD_SPECS,
  SERIF_STACK,
} from "../resume/resumeTypography.js";

/**
 * A4 page width in pixels at 96 dpi. Must match `--rz-page-width` in resume.css.
 */
const EXPORT_PAGE_WIDTH_PX = 794;

/**
 * A4 page height in pixels at 96 dpi. Must match `--rz-page-min-height` in resume.css.
 */
const EXPORT_PAGE_HEIGHT_PX = 1123;

/**
 * Canvas scale factor applied during PDF rasterisation for sharper output.
 */
const PDF_CANVAS_SCALE = 2;

/** jsPDF page width in millimetres (A4). */
const PDF_WIDTH_MM = 210;

/** jsPDF page height in millimetres (A4). */
const PDF_HEIGHT_MM = 297;

/** Default filename stem when the resume has no name field. */
const DEFAULT_FILENAME_STEM = "Resume";

/** CSS class added to the export wrapper while capture is in progress. */
const CAPTURING_CLASS = "resume-export-capturing";

/** CSS property used to force exact colour rendering during export. */
const PRINT_COLOR_ADJUST = "exact";

/**
 * Stylesheet injected into the html2canvas clone so sage-green company lines
 * are not washed out to grey during rasterisation.
 */
const COMPANY_GREEN_PIN_CSS = `
  .rz-entry-company,
  .rz-cert-title {
    color: ${COMPANY_GREEN_RGB} !important;
    -webkit-text-fill-color: ${COMPANY_GREEN_RGB} !important;
    font-family: ${SERIF_STACK} !important;
    font-style: italic !important;
    font-weight: 400 !important;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }
  .rz-entry-company {
    font-size: 12px !important;
  }
  .rz-cert-title {
    font-size: 10.9px !important;
  }
`;

/**
 * Wait until all web fonts (Lora, Poppins) are loaded before capturing the DOM.
 *
 * @returns {Promise<void>} Resolves when fonts are ready.
 */
async function ensureFontsReady() {
  if (document.fonts?.load) {
    await Promise.all(
      FONT_PRELOAD_SPECS.map((spec) =>
        document.fonts.load(spec).catch(() => undefined)
      )
    );
  }
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }
}

/**
 * Build a safe PDF filename from the candidate name in the resume document.
 *
 * @param {object} data Resume document used for the filename stem.
 * @returns {string} Sanitized filename ending in `.pdf`.
 */
function buildFilename(data) {
  const stem =
    (data?.name || DEFAULT_FILENAME_STEM)
      .replace(/[^\w\s-]/g, "")
      .trim()
      .replace(/\s+/g, "_") || DEFAULT_FILENAME_STEM;
  return `${stem}_Resume.pdf`;
}

/**
 * Locate the `.rz-page` element inside a container.
 *
 * @param {HTMLElement} container Export wrapper or page root.
 * @returns {HTMLElement|null} The resume page root, if present.
 */
function findResumePage(container) {
  if (!container) return null;
  if (container.classList.contains("rz-page")) return container;
  return container.querySelector(".rz-page");
}

/**
 * Prepare an export wrapper so html2canvas can see the full painted page.
 * Off-screen elements often report zero/incorrect heights — moving the wrapper
 * into the viewport (invisibly) fixes clipped PDF output.
 *
 * @param {HTMLElement} wrapper Export wrapper around the resume page.
 */
function prepareExportWrapper(wrapper) {
  if (!wrapper?.classList.contains("resume-export-target")) return;

  wrapper.classList.add(CAPTURING_CLASS);
  wrapper.style.position = "fixed";
  wrapper.style.top = "0";
  wrapper.style.left = "0";
  wrapper.style.width = `${EXPORT_PAGE_WIDTH_PX}px`;
  /* opacity must be 1 during capture — html2canvas washes out colours when 0 */
  wrapper.style.opacity = "1";
  wrapper.style.pointerEvents = "none";
  wrapper.style.zIndex = "-1";
}

/**
 * Convert a camelCase style key to its CSS property name.
 *
 * @param {string} property CamelCase style property.
 * @returns {string} Kebab-case CSS property name.
 */
function toCssProperty(property) {
  return property.replace(/[A-Z]/g, (char) => `-${char.toLowerCase()}`);
}

/**
 * Apply inline styles from a rule map onto a single element.
 *
 * @param {HTMLElement} element Target element in the cloned DOM.
 * @param {Record<string, string | number>} styles CSS properties to apply inline.
 * @param {boolean} [important=false] When true, styles use `!important`.
 */
function applyInlineStyles(element, styles, important = false) {
  const priority = important ? "important" : "";
  Object.entries(styles).forEach(([property, value]) => {
    element.style.setProperty(toCssProperty(property), String(value), priority);
  });
  element.style.setProperty("-webkit-print-color-adjust", PRINT_COLOR_ADJUST, priority);
  element.style.setProperty("print-color-adjust", PRINT_COLOR_ADJUST, priority);
}

/**
 * Pin company-line styles on the live DOM before capture as a fallback when
 * html2canvas does not honour stylesheet colours on the clone alone.
 *
 * @param {HTMLElement} page The `.rz-page` element about to be captured.
 * @returns {() => void} Restores any inline overrides applied by this call.
 */
function pinLiveCompanyStyles(page) {
  const restores = [];

  page.querySelectorAll(".rz-entry-company").forEach((element) => {
    const previous = element.getAttribute("style") ?? "";
    Object.entries(COMPANY_LINE_STYLE).forEach(([property, value]) => {
      element.style.setProperty(toCssProperty(property), String(value), "important");
    });
    element.style.setProperty("-webkit-print-color-adjust", PRINT_COLOR_ADJUST, "important");
    element.style.setProperty("print-color-adjust", PRINT_COLOR_ADJUST, "important");
    restores.push(() => {
      if (previous) {
        element.setAttribute("style", previous);
      } else {
        element.removeAttribute("style");
      }
    });
  });

  return () => {
    restores.forEach((restore) => restore());
  };
}

/**
 * Inject a high-specificity stylesheet into the cloned document head.
 *
 * @param {Document} clonedDoc The cloned document html2canvas will paint.
 */
function injectExportStylesheet(clonedDoc) {
  const style = clonedDoc.createElement("style");
  style.textContent = COMPANY_GREEN_PIN_CSS;
  clonedDoc.head.appendChild(style);
}

/**
 * Pin exact PDF fonts and colours onto the cloned DOM before html2canvas
 * rasterises it, ensuring the downloaded PDF matches the live preview.
 *
 * @param {Document} _clonedDoc The cloned document html2canvas will paint.
 * @param {HTMLElement} clonedPage The cloned `.rz-page` root element.
 */
function pinExactTemplateStylesInClone(clonedDoc, clonedPage) {
  clonedPage.style.overflow = "visible";
  clonedPage.style.boxShadow = "none";
  clonedPage.style.minHeight = `${EXPORT_PAGE_HEIGHT_PX}px`;
  clonedPage.style.height = "auto";
  clonedPage.style.setProperty("-webkit-print-color-adjust", PRINT_COLOR_ADJUST);
  clonedPage.style.setProperty("print-color-adjust", PRINT_COLOR_ADJUST);

  injectExportStylesheet(clonedDoc);

  EXPORT_STYLE_PINS.forEach(({ selector, styles, important = false }) => {
    clonedPage.querySelectorAll(selector).forEach((element) => {
      applyInlineStyles(element, styles, important);
    });
  });
}

/**
 * Restore the export wrapper after capture completes.
 *
 * @param {HTMLElement} wrapper Export wrapper around the resume page.
 */
function restoreExportWrapper(wrapper) {
  if (!wrapper?.classList.contains("resume-export-target")) return;
  wrapper.classList.remove(CAPTURING_CLASS);
  wrapper.style.position = "";
  wrapper.style.top = "";
  wrapper.style.left = "";
  wrapper.style.width = "";
  wrapper.style.opacity = "";
  wrapper.style.pointerEvents = "";
  wrapper.style.zIndex = "";
}

/**
 * Export a resume DOM node to a PDF that matches the on-screen preview.
 * Captures the rendered HTML/CSS with html2canvas + jsPDF so fonts, colours,
 * and layout match the preview exactly.
 *
 * @param {HTMLElement} container Element containing the `.rz-page` to capture.
 * @param {object} data Resume document (used for the download filename).
 * @returns {Promise<void>} Resolves when the PDF has been saved.
 */
export async function downloadResumePdf(container, data) {
  const page = findResumePage(container);
  if (!page) {
    throw new Error("Resume page element not found.");
  }

  await ensureFontsReady();

  const wrapper = page.parentElement;
  prepareExportWrapper(wrapper);

  /* Force layout recalculation after moving into the viewport. */
  await new Promise((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(resolve));
  });

  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
    import("html2canvas"),
    import("jspdf"),
  ]);

  try {
    const width = EXPORT_PAGE_WIDTH_PX;
    const height = Math.max(
      page.scrollHeight,
      page.offsetHeight,
      page.getBoundingClientRect().height,
      EXPORT_PAGE_HEIGHT_PX
    );

    const restoreCompanyStyles = pinLiveCompanyStyles(page);

    try {
      const canvas = await html2canvas(page, {
        scale: PDF_CANVAS_SCALE,
        width,
        height,
        windowWidth: width,
        windowHeight: height,
        useCORS: true,
        allowTaint: true,
        backgroundColor: null,
        logging: false,
        scrollX: 0,
        scrollY: 0,
        x: 0,
        y: 0,
        onclone: pinExactTemplateStylesInClone,
      });

      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({
        unit: "mm",
        format: "a4",
        orientation: "portrait",
        compress: true,
      });

      pdf.addImage(imgData, "PNG", 0, 0, PDF_WIDTH_MM, PDF_HEIGHT_MM);
      pdf.save(buildFilename(data));
    } finally {
      restoreCompanyStyles();
    }
  } finally {
    restoreExportWrapper(wrapper);
  }
}
