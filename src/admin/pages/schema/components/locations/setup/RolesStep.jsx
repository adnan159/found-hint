import { __, sprintf } from "@wordpress/i18n";
import { cn } from "cn";
import { chip, muted } from "../../styles";

/** Step 3: each other profile, a branch or a separate business. */
export function RolesStep({ form }) {
  const choices = [
    ["branch", __("Branch", "foundhint-local-seo")],
    ["separate", __("Separate", "foundhint-local-seo")],
  ];

  if (!form.others.length) {
    return (
      <p className={cn(muted, "fhint:m-0")}>
        {__(
          "There are no other profiles. Your main business is your only location.",
          "foundhint-local-seo",
        )}
      </p>
    );
  }

  return (
    <ul className="fhint:m-0 fhint:list-none fhint:border fhint:border-border fhint:p-0">
      {form.others.map((profile) => (
        <li
          key={profile.id}
          className="fhint:m-0 fhint:flex fhint:flex-wrap fhint:items-center fhint:gap-3 fhint:border-b fhint:border-b-border fhint:px-3.5 fhint:py-3 fhint:last:border-b-0"
        >
          <span className="fhint:grid fhint:min-w-0 fhint:flex-[1_1_240px] fhint:gap-0.5">
            <strong className="fhint:text-sm">{profile.name}</strong>
            <span className={muted}>{profile.address}</span>
            <span className={muted}>
              {profile.suggest === "separate"
                ? sprintf(
                    /* translators: %s: a website domain. */
                    __("Website is %s", "foundhint-local-seo"),
                    profile.domain,
                  )
                : __("Same website as yours", "foundhint-local-seo")}
            </span>
          </span>
          <span
            role="radiogroup"
            aria-label={sprintf(
              /* translators: %s: a location. */
              __("Role for %s", "foundhint-local-seo"),
              profile.name,
            )}
            className="fhint:flex fhint:gap-1.5"
          >
            {choices.map(([key, text]) => {
              const on = form.roles[profile.id] === key;

              return (
                <button
                  key={key}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() =>
                    form.setRoles((current) => ({
                      ...current,
                      [profile.id]: key,
                    }))
                  }
                  className={chip(on)}
                >
                  {text}
                  {profile.suggest === key ? (
                    <span className="fhint:ml-1.5 fhint:text-[12px] fhint:font-normal">
                      {__("Suggested", "foundhint-local-seo")}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </span>
        </li>
      ))}
    </ul>
  );
}

export default RolesStep;
