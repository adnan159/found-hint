import { useEffect, useRef } from "react";
import { __, sprintf } from "@wordpress/i18n";
import { CopyIcon, TriangleAlertIcon } from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";
import { useGetSeparateSchemaQuery } from "@/store/api/schemaManagerApi";
import JsonPreview from "../shared/JsonPreview";
import { dialogButton, panel, primaryAction } from "../styles";
import EditorHead from "./EditorHead";
import SeparateGuide from "./SeparateGuide";

const TITLE_ID = "fhint-schema-separate-title";

/**
 * A separate business (design B): its Google profile links to a website of
 * its own, so its schema belongs on that site — FoundHint publishes nothing
 * for it here. Opened from the Locations list like a branch: its details and
 * actions on the left, its schema in the preview beside them.
 *
 * @param {Object}   props
 * @param {Object}   props.row             Its row in the Locations list.
 * @param {Function} props.onBack          Back to all locations.
 * @param {Function} props.onTreatAsBranch Make it a branch.
 */
export function SeparatePanel({ row, onBack, onTreatAsBranch }) {
  const { data: document, isLoading } = useGetSeparateSchemaQuery(row.id);
  const heading = useRef(null);

  // A new view: take the reader (and focus) to its heading.
  useEffect(() => {
    heading.current?.focus();
    heading.current?.scrollIntoView?.({ block: "nearest" });
  }, [row.id]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(
        `<script type="application/ld+json">\n${JSON.stringify(document, null, 2)}\n</script>`,
      );
      toast.success(__("Schema copied.", "foundhint-local-seo"));
    } catch {
      toast.error(
        __("Could not copy. Select the text instead.", "foundhint-local-seo"),
      );
    }
  };

  return (
    <div className="fhint:flex fhint:flex-wrap fhint:items-start fhint:gap-4">
      <section
        aria-labelledby={TITLE_ID}
        className="fhint:grid fhint:min-w-0 fhint:flex-[1_1_580px] fhint:gap-4"
      >
        <EditorHead
          titleId={TITLE_ID}
          titleRef={heading}
          name={row.name}
          role="separate"
          status="separate"
          address={row.address}
          onBack={onBack}
        />

        <div className={cn(panel, "fhint:grid fhint:gap-4 fhint:p-5")}>
          <SeparateGuide name={row.name} domain={row.domain} />

          <div className="fhint:flex fhint:flex-wrap fhint:gap-2.5">
            <button
              type="button"
              onClick={copy}
              disabled={!document}
              className={primaryAction}
            >
              <CopyIcon aria-hidden="true" className="fhint:size-3.5" />
              {__("Copy Schema", "foundhint-local-seo")}
            </button>
            <button
              type="button"
              onClick={onTreatAsBranch}
              className={dialogButton}
            >
              <TriangleAlertIcon
                aria-hidden="true"
                className="fhint:size-3.5 fhint:text-warning-foreground"
              />
              {__("Treat as a Branch Anyway", "foundhint-local-seo")}
            </button>
          </div>
        </div>
      </section>

      <JsonPreview
        document={document}
        rootType={document?.["@type"] ?? ""}
        live={false}
        loading={isLoading}
        dirty={false}
        outputsOn={{
          text: sprintf(
            /* translators: %s: a website domain. */
            __("not this site. Copy it to %s.", "foundhint-local-seo"),
            row.domain,
          ),
          ok: false,
        }}
      />
    </div>
  );
}

export default SeparatePanel;
