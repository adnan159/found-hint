import { useState } from "react";
import { __, sprintf } from "@wordpress/i18n";
import { ExternalLinkIcon, PlusIcon } from "lucide-react";
import { cn } from "cn";
import { quietLink } from "@/pages/profile/styles";
import { dialogButton, linkAction } from "../styles";

/**
 * What the Locations card says with one Google profile: the main business
 * covers it, and how to add another.
 *
 * @param {Object}   props
 * @param {string}   props.name       The main business.
 * @param {boolean}  props.refreshing Google is being read.
 * @param {Function} props.onRefresh
 * @param {Function} props.onOpenMain Open 02.
 */
export function SingleLocation({ name, refreshing, onRefresh, onOpenMain }) {
  const [helpOpen, setHelpOpen] = useState(false);

  return (
    <div className="fhint:grid fhint:justify-items-start fhint:gap-3.5 fhint:px-5.5 fhint:py-6">
      <h3 className="fhint:m-0 fhint:text-base fhint:leading-snug fhint:font-bold">
        {__(
          "You have one location. Your main business schema covers it.",
          "foundhint-local-seo",
        )}
      </h3>
      <p className="fhint:m-0 fhint:max-w-160 fhint:text-sm fhint:leading-relaxed fhint:text-muted-strong">
        {sprintf(
          /* translators: %s: the main business. */
          __(
            "%s is described in 02 LocalBusiness schema. When you add another location to your Google Business Profile, FoundHint finds it here and creates branch schema linked to your business.",
            "foundhint-local-seo",
          ),
          name ?? __("Your business", "foundhint-local-seo"),
        )}
      </p>
      <div className="fhint:flex fhint:flex-wrap fhint:items-center fhint:gap-4">
        <button
          type="button"
          aria-expanded={helpOpen}
          onClick={() => setHelpOpen((open) => !open)}
          className={dialogButton}
        >
          <PlusIcon aria-hidden="true" className="fhint:size-4" />
          {helpOpen
            ? __("Hide Steps", "foundhint-local-seo")
            : __("Add Another Location", "foundhint-local-seo")}
        </button>
        <button type="button" onClick={onOpenMain} className={linkAction}>
          {__("Open 02 LocalBusiness Schema", "foundhint-local-seo")}
        </button>
      </div>
      {helpOpen ? (
        <div className="fhint:grid fhint:max-w-160 fhint:gap-2.5 fhint:border fhint:border-border fhint:bg-muted/50 fhint:px-4 fhint:py-3.5">
          <span className="fhint:text-sm fhint:leading-relaxed">
            <strong>
              {__("Add the location on Google first.", "foundhint-local-seo")}
            </strong>{" "}
            {__(
              "Create it in Google Business Profile with its own address and phone. FoundHint picks it up on the next refresh and suggests it as a branch.",
              "foundhint-local-seo",
            )}
          </span>
          <span className="fhint:flex fhint:flex-wrap fhint:gap-2">
            <a
              href="https://business.google.com/locations"
              target="_blank"
              rel="noopener noreferrer"
              className={cn(quietLink, "fhint:px-4")}
            >
              {__("Open Business Profile", "foundhint-local-seo")}
              <ExternalLinkIcon aria-hidden="true" className="fhint:size-3.5" />
              <span className="fhint:sr-only">
                {__("(opens in a new tab)", "foundhint-local-seo")}
              </span>
            </a>
            <button
              type="button"
              disabled={refreshing}
              onClick={onRefresh}
              className={dialogButton}
            >
              {refreshing
                ? __("Refreshing…", "foundhint-local-seo")
                : __("Refresh from Google", "foundhint-local-seo")}
            </button>
          </span>
        </div>
      ) : null}
    </div>
  );
}

export default SingleLocation;
