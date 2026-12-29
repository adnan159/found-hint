import { __ } from "@wordpress/i18n";
import { label } from "../styles";

/** What a page's source gets, in outline: the dark code panel. */
export function OutputSample({ placement }) {
  return (
    <div className="fhint:grid fhint:content-start fhint:gap-1.5">
      <span className={label}>
        {__("What gets added", "foundhint-local-seo")}
      </span>
      <pre className="fhint:m-0 fhint-scroll fhint-scroll-dark fhint:overflow-x-auto fhint:bg-[#1d1b1a] fhint:px-4 fhint:py-3 fhint:font-mono fhint:text-[12px] fhint:leading-relaxed fhint:text-[#cfcaca]">
        {[
          placement === "footer" ? "<body>" : "<head>",
          `  ${__("…your theme's tags…", "foundhint-local-seo")}`,
          '  <script type="application/ld+json" id="fhint-schema">',
          `    ${__("{ one @graph: business, locations, services, website }", "foundhint-local-seo")}`,
          "  </script>",
          placement === "footer" ? "</body>" : "</head>",
        ].join("\n")}
      </pre>
    </div>
  );
}

export default OutputSample;
