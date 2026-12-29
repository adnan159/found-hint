import { __, sprintf } from "@wordpress/i18n";
import { CopyIcon, ExternalLinkIcon, FlaskConicalIcon } from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";
import { focus } from "@/pages/profile/styles";
import { isPublicSite } from "../../lib/schema";

const action = cn(
  "fhint:inline-flex fhint:items-center fhint:justify-center fhint:gap-2 fhint:px-3.5 fhint:min-h-8.5 fhint:py-1.25 fhint:text-sm fhint:font-bold fhint:no-underline",
  focus,
);

/**
 * Under the preview: copy the markup, or test the page that carries it.
 *
 * @param {Object}  props
 * @param {string}  props.json      The markup; empty while there is none.
 * @param {string}  [props.testUrl] The page to test; the home page without.
 * @param {boolean} props.dirty     Unsaved changes: the page is behind.
 */
export function PreviewActions({ json, testUrl, dirty }) {
  const publicSite = isPublicSite();
  const url = testUrl || window.location.origin + "/";

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(
        `<script type="application/ld+json">\n${json}\n</script>`,
      );
      toast.success(__("Schema copied.", "foundhint-local-seo"));
    } catch {
      toast.error(
        __("Could not copy. Select the text instead.", "foundhint-local-seo"),
      );
    }
  };

  return (
    <div className="fhint:grid fhint:grid-cols-[repeat(auto-fit,minmax(min(100%,150px),1fr))] fhint:gap-2.5 fhint:border-t fhint:border-t-border fhint:bg-card fhint:px-4.5 fhint:py-3.5">
      <button
        type="button"
        onClick={copy}
        disabled={!json}
        className={cn(
          action,
          "fhint:cursor-pointer fhint:border-0 fhint:bg-primary fhint:text-primary-foreground fhint:disabled:cursor-not-allowed fhint:disabled:bg-border fhint:disabled:text-muted-foreground",
        )}
      >
        <CopyIcon aria-hidden="true" className="fhint:size-3.5" />
        {__("Copy Schema", "foundhint-local-seo")}
      </button>
      <a
        href={`https://search.google.com/test/rich-results?url=${encodeURIComponent(url)}`}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(action, "fhint:bg-foreground fhint:text-background!")}
      >
        <FlaskConicalIcon aria-hidden="true" className="fhint:size-3.5" />
        {__("Test with Google", "foundhint-local-seo")}
        <span className="fhint:sr-only">
          {__("(opens in a new tab)", "foundhint-local-seo")}
        </span>
      </a>
      <a
        href={`https://validator.schema.org/#url=${encodeURIComponent(url)}`}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          action,
          "fhint:col-span-full fhint:border fhint:border-input fhint:bg-card fhint:py-2 fhint:text-sm fhint:text-foreground!",
        )}
      >
        <ExternalLinkIcon aria-hidden="true" className="fhint:size-3.5" />
        {__("Check with Schema.org", "foundhint-local-seo")}
        <span className="fhint:sr-only">
          {__("(opens in a new tab)", "foundhint-local-seo")}
        </span>
      </a>
      {!publicSite || dirty ? (
        <p className="fhint:col-span-full fhint:m-0 fhint:text-[12px] fhint:leading-relaxed fhint:text-muted-strong">
          {dirty
            ? __("Save first to test the live page.", "foundhint-local-seo")
            : sprintf(
                /* translators: %s: the site's address. */
                __(
                  "Google can't reach %s. Copy the schema and paste it into the test's Code tab instead.",
                  "foundhint-local-seo",
                ),
                window.location.host,
              )}
        </p>
      ) : null}
    </div>
  );
}

export default PreviewActions;
