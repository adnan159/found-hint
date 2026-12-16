import { __ } from "@wordpress/i18n";
import { CheckIcon } from "lucide-react";
import SectionCard from "@/components/SectionCard";
import { upgradeUrl } from "@/lib/pro";
import { primaryButton } from "@/pages/profile/styles";

const FEATURES = [
  [
    () => __("Schema Manager", "foundhint-local-seo"),
    () =>
      __(
        "Tells search engines what your business is, where each branch is and when it is open.",
        "foundhint-local-seo",
      ),
  ],
  [
    () => __("Post scheduling", "foundhint-local-seo"),
    () =>
      __(
        "Write a Google post now and have it go out at the date and time you choose.",
        "foundhint-local-seo",
      ),
  ],
  [
    () => __("Reply templates", "foundhint-local-seo"),
    () =>
      __(
        "Save the replies you write often and use them on any review.",
        "foundhint-local-seo",
      ),
  ],
  [
    () => __("Auto-reply", "foundhint-local-seo"),
    () =>
      __(
        "Answer new reviews for you, by star rating, with your own templates.",
        "foundhint-local-seo",
      ),
  ],
  [
    () => __("Blog sharing", "foundhint-local-seo"),
    () =>
      __(
        "Share a blog post to your Business Profile from the editor when you publish it.",
        "foundhint-local-seo",
      ),
  ],
];

/**
 * Settings → Licence without FoundHint Premium: what the add-on adds and a
 * link to buy it. A description only — nothing here is locked or disabled.
 */
export function BuyPremium() {
  return (
    <SectionCard
      title={__("FoundHint Premium", "foundhint-local-seo")}
      description={__(
        "FoundHint works fully on its own. FoundHint Premium is a separate plugin that adds more.",
        "foundhint-local-seo",
      )}
    >
      <div className="fhint:grid fhint:max-w-180 fhint:justify-items-start fhint:gap-5">
        <ul className="fhint:m-0 fhint:grid fhint:gap-3 fhint:p-0">
          {FEATURES.map(([title, text], index) => (
            <li key={index} className="fhint:m-0 fhint:flex fhint:gap-2.5">
              <CheckIcon
                aria-hidden="true"
                className="fhint:mt-0.5 fhint:size-4 fhint:shrink-0 fhint:text-primary"
              />
              <span className="fhint:text-sm fhint:leading-relaxed">
                <strong>{title()}</strong> — {text()}
              </span>
            </li>
          ))}
        </ul>
        <a
          href={upgradeUrl()}
          target="_blank"
          rel="noopener noreferrer"
          className={`${primaryButton} fhint:text-primary-foreground! fhint:no-underline`}
        >
          {__("Buy Premium", "foundhint-local-seo")}
          <span className="fhint:sr-only">
            {__("(opens in a new tab)", "foundhint-local-seo")}
          </span>
        </a>
        <p className="fhint:m-0 fhint:text-sm fhint:text-muted-strong">
          {__(
            "Already bought it? Install and activate FoundHint Premium, then enter your licence key here, under Licence.",
            "foundhint-local-seo",
          )}
        </p>
      </div>
    </SectionCard>
  );
}

export default BuyPremium;
