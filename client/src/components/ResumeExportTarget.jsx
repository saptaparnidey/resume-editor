import { forwardRef } from "react";
import ResumePreview from "../resume/ResumePreview.jsx";

/**
 * Off-screen, full-size resume render used exclusively as the PDF export source.
 * It is positioned off-screen (not `display:none`) so fonts and layout are fully
 * computed — matching the live preview — before html2pdf captures the DOM.
 *
 * @type {React.ForwardRefExoticComponent<{data: object} & React.RefAttributes<HTMLDivElement>>}
 */
const ResumeExportTarget = forwardRef(function ResumeExportTarget({ data }, ref) {
  return (
    <div ref={ref} className="resume-export-target" aria-hidden="true">
      <ResumePreview data={data} />
    </div>
  );
});

export default ResumeExportTarget;
