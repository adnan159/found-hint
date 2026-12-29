import { useId } from "react";
import { __ } from "@wordpress/i18n";
import { groupHead, muted } from "../styles";
import StatusDot from "../shared/StatusDot";

/** Whether a plugin publishes local business markup; `null`: it may. */
function verdict(emits) {
  if (emits === true) {
    return [
      "warn",
      __("Publishes local business markup of its own.", "foundhint-local-seo"),
    ];
  }

  return emits === false
    ? [
        "ok",
        __("Does not publish local business markup.", "foundhint-local-seo"),
      ]
    : [
        "quiet",
        __(
          "May publish local business markup, depending on how it is set up. Check your page source if you are not sure.",
          "foundhint-local-seo",
        ),
      ];
}

/** The SEO plugins found on this site, beside "Who publishes it". */
export function DetectedPlugins({ plugins }) {
  const id = useId();

  return (
    <div className="fhint:grid fhint:content-start fhint:gap-2">
      <span id={id} className={groupHead}>
        {__("Also installed", "foundhint-local-seo")}
      </span>
      <ul
        aria-labelledby={id}
        className="fhint:m-0 fhint:list-none fhint:border fhint:border-border fhint:p-0"
      >
        {plugins.map((plugin) => {
          const [tone, text] = verdict(plugin.emits_local_business);

          return (
            <li
              key={plugin.id}
              className="fhint:m-0 fhint:border-b fhint:border-b-border fhint:px-3.5 fhint:py-3 fhint:last:border-b-0"
            >
              <StatusDot tone={tone}>
                <span className="fhint:grid fhint:min-w-0 fhint:gap-0.5">
                  <strong>{plugin.name}</strong>
                  <span className={muted}>{text}</span>
                </span>
              </StatusDot>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default DetectedPlugins;
