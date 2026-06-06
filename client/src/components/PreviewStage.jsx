import { useRef } from "react";
import ResumePreview from "../resume/ResumePreview.jsx";
import { useFitScale } from "../hooks/useFitScale.js";

/**
 * Natural width of the resume page in pixels (A4 @ 96dpi). Must match the
 * --rz-page-width declared in resume.css so scaling math is accurate.
 */
const PAGE_WIDTH = 794;

/**
 * A scrollable stage that renders the locked resume template scaled to fit the
 * width of its container. Uses CSS `zoom` so the scaled page still occupies
 * real layout space (correct scroll height + centering) without distorting the
 * template itself.
 *
 * @param {{data: object}} props The resume document to preview.
 */
export default function PreviewStage({ data }) {
  const stageRef = useRef(null);
  const scale = useFitScale(stageRef, PAGE_WIDTH);

  return (
    <div className="stage" ref={stageRef}>
      <div className="stage-inner" style={{ zoom: scale }}>
        <ResumePreview data={data} />
      </div>
    </div>
  );
}
