import { useEffect, useState } from "react";

/**
 * Horizontal padding (px) kept around the scaled page inside its container so
 * the preview never touches the panel edges.
 */
const STAGE_PADDING = 48;

/**
 * Largest scale factor allowed; we never enlarge the page beyond its natural
 * 1:1 size so text stays crisp and proportions match the PDF.
 */
const MAX_SCALE = 1;

/**
 * Observe a container element and compute the scale factor needed to fit a
 * fixed-width page (e.g. the 794px A4 resume) inside it.
 *
 * @param {React.RefObject<HTMLElement>} containerRef Ref to the measured box.
 * @param {number} pageWidth Natural width of the page being scaled, in px.
 * @returns {number} Scale factor in the range (0, MAX_SCALE].
 */
export function useFitScale(containerRef, pageWidth) {
  const [scale, setScale] = useState(MAX_SCALE);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return undefined;

    const update = () => {
      const available = element.clientWidth - STAGE_PADDING;
      if (available <= 0) return;
      setScale(Math.min(MAX_SCALE, available / pageWidth));
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, [containerRef, pageWidth]);

  return scale;
}
