import { __ } from "@wordpress/i18n";
import { ChevronLeftIcon } from "lucide-react";
import { cn } from "cn";
import { quietButton } from "@/pages/profile/styles";
import { muted, panel, panelTitle } from "../styles";
import OutputStatus from "./OutputStatus";
import RoleTag from "./RoleTag";

/**
 * The head card of one location's view, a branch or a separate business:
 * the way back to the list, its name, role and whether it prints.
 *
 * @param {Object} props
 * @param {string} props.titleId
 * @param {import('react').Ref} [props.titleRef] To move focus to the title.
 * @param {string} props.name
 * @param {string} props.role
 * @param {string} [props.status]  Left out until the list has loaded.
 * @param {string} [props.address]
 * @param {import('react').ReactNode} [props.hint]    Beside the name.
 * @param {import('react').ReactNode} [props.aside]   On the right.
 * @param {Function} props.onBack
 */
export function EditorHead({
  titleId,
  titleRef,
  name,
  role,
  status,
  address,
  hint,
  aside,
  onBack,
}) {
  return (
    <div
      className={cn(
        panel,
        "fhint:flex fhint:flex-wrap fhint:items-center fhint:gap-x-4 fhint:gap-y-3 fhint:px-5 fhint:py-3.5",
      )}
    >
      <button type="button" onClick={onBack} className={quietButton}>
        <ChevronLeftIcon aria-hidden="true" className="fhint:size-4" />
        {__("All Locations", "foundhint-local-seo")}
      </button>
      <span className="fhint:grid fhint:min-w-0 fhint:flex-[1_1_260px] fhint:gap-0.5">
        <span className="fhint:flex fhint:flex-wrap fhint:items-center fhint:gap-2">
          <h2
            id={titleId}
            ref={titleRef}
            tabIndex={titleRef ? -1 : undefined}
            className={cn(panelTitle, "fhint:outline-none")}
          >
            {name}
          </h2>
          {hint}
          <RoleTag role={role} />
        </span>
        {address ? <span className={muted}>{address}</span> : null}
      </span>
      {status ? <OutputStatus status={status} /> : null}
      {aside}
    </div>
  );
}

export default EditorHead;
