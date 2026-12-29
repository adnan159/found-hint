import { useId } from "react";
import { __, _n, sprintf } from "@wordpress/i18n";
import { cn } from "cn";
import { MANUAL } from "../../../hooks/useLocationSetup";
import { linkAction, pill } from "../../styles";
import OptionCard from "../../shared/OptionCard";

/** "smile.example · ★ 4.8 · 120 reviews": what tells two profiles apart. */
function profileLine(profile) {
  return [
    profile.domain,
    profile.rating
      ? sprintf(
          /* translators: 1: rating, 2: reviews. */
          _n(
            "★ %1$s · %2$d review",
            "★ %1$s · %2$d reviews",
            profile.reviews,
            "foundhint-local-seo",
          ),
          profile.rating,
          profile.reviews,
        )
      : null,
  ]
    .filter(Boolean)
    .join(" · ");
}

/** Step 1: which Google profile is the main business. */
export function MainStep({ form, hadHeadOffice }) {
  const id = useId();

  return (
    <>
      <div
        role="radiogroup"
        aria-label={__("Main business", "foundhint-local-seo")}
        className="fhint:grid fhint:gap-2"
      >
        {form.profiles.map((profile) => (
          <OptionCard
            key={profile.id}
            name={id}
            checked={form.main === profile.id}
            onPick={() => form.setMain(profile.id)}
            title={profile.name}
            tag={
              profile.primary && !hadHeadOffice ? (
                <span
                  className={cn(pill, "fhint:bg-muted fhint:text-muted-strong")}
                >
                  {__("Current main", "foundhint-local-seo")}
                </span>
              ) : null
            }
            detail={profile.address}
            body={profileLine(profile)}
          />
        ))}
      </div>
      <button
        type="button"
        onClick={() => form.setMain(MANUAL)}
        className={cn(linkAction, "fhint:justify-self-start")}
      >
        {__("Enter a Head Office That Isn't on Google", "foundhint-local-seo")}
      </button>
    </>
  );
}

export default MainStep;
