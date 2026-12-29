import { useMemo } from "react";
import { __ } from "@wordpress/i18n";
import { LoaderCircleIcon } from "lucide-react";
import { cn } from "cn";
import { countProperties } from "../../lib/schema";
import JsonCode from "./JsonCode";
import LockedPreview from "./LockedPreview";
import PreviewActions from "./PreviewActions";
import PreviewSkeleton from "./PreviewSkeleton";

/**
 * The JSON-LD the site prints for this entity — built by the server, the
 * same builder the front end uses, never assembled here. While it is built
 * the panel shows lines to come; a rebuild keeps the last markup on screen.
 *
 * `outputsOn` — `{ text, ok }` — names the page the
 * schema prints on (the branch editor's "Outputs on: /gulshan/"), or why it
 * prints nowhere yet; left out, the line is not shown.
 */
export function JsonPreview({
  document,
  rootType,
  live,
  loading,
  testUrl,
  dirty,
  outputsOn,
  className,
  locked = false,
}) {
  const json = document ? JSON.stringify(document, null, 2) : "";
  const lines = useMemo(() => (json ? json.split("\n") : []), [json]);
  const props = document ? countProperties(document) : 0;

  // Without Premium: sample markup under the unlock card, here only — the
  // rest of the tab stays visible and read-only.
  if (locked) {
    return <LockedPreview className={className} />;
  }

  return (
    <aside
      aria-label={__("JSON-LD preview", "foundhint-local-seo")}
      className={cn(
        "fhint:sticky fhint:top-4 fhint:min-w-0 fhint:flex-[1_1_380px] fhint:2xl:flex-[0.6_1_380px] fhint:border fhint:border-border fhint:bg-[#1d1b1a] fhint:text-white",
        className,
      )}
    >
      <div className="fhint:flex fhint:flex-wrap fhint:items-center fhint:gap-2.5 fhint:border-b fhint:border-b-[#34302f] fhint:px-4.5 fhint:py-3.25">
        {loading ? (
          <LoaderCircleIcon
            aria-hidden="true"
            className="fhint:-mx-0.75 fhint:size-3.5 fhint:animate-spin fhint:text-primary fhint:motion-reduce:animate-none"
          />
        ) : (
          <span
            aria-hidden="true"
            className={cn(
              "fhint:size-2 fhint:rounded-full",
              live ? "fhint:bg-[#3BC27A]" : "fhint:bg-muted-foreground",
            )}
          />
        )}
        <strong className="fhint:text-sm">
          {__("JSON-LD preview", "foundhint-local-seo")}
        </strong>
        {rootType ? (
          <code className="fhint:bg-[#3a2a20] fhint:px-1.75 fhint:py-0.5 fhint:font-mono fhint:text-[11.5px] fhint:text-[#FF9D6E]">
            {`@type: ${rootType}`}
          </code>
        ) : null}
        <span className="fhint:ml-auto fhint:text-[12px] fhint:text-[#9b9797]">
          {loading ? (
            lines.length ? (
              __("Updating…", "foundhint-local-seo")
            ) : (
              __("Building…", "foundhint-local-seo")
            )
          ) : (
            <>
              <strong className="fhint:text-white">{props}</strong>{" "}
              {__("properties", "foundhint-local-seo")}
            </>
          )}
        </span>
      </div>

      <div
        className="fhint-scroll fhint-scroll-dark fhint:max-h-155 fhint:overflow-auto fhint:py-3"
        aria-busy={loading ? "true" : undefined}
      >
        {lines.length ? (
          <JsonCode lines={lines} />
        ) : loading ? (
          <PreviewSkeleton />
        ) : (
          <p className="fhint:m-0 fhint:px-4.5 fhint:text-sm fhint:text-[#9b9797]">
            {__("Nothing is printed for this yet.", "foundhint-local-seo")}
          </p>
        )}
      </div>

      {outputsOn ? (
        <div className="fhint:flex fhint:flex-wrap fhint:items-baseline fhint:gap-2 fhint:border-t fhint:border-t-[#34302f] fhint:px-4.5 fhint:py-2.5 fhint:text-[12.5px]">
          <span className="fhint:text-[#9b9797]">
            {__("Outputs on:", "foundhint-local-seo")}
          </span>
          <code
            className={cn(
              "fhint:min-w-0 fhint:font-mono fhint:break-all",
              outputsOn.ok ? "fhint:text-white" : "fhint:text-[#F2C27B]",
            )}
          >
            {outputsOn.text}
          </code>
        </div>
      ) : null}

      <PreviewActions json={json} testUrl={testUrl} dirty={dirty} />
    </aside>
  );
}

export default JsonPreview;
