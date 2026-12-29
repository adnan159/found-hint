import { __ } from "@wordpress/i18n";
import ActionButton from "@/components/ActionButton";

/** A button that opens a page outside FoundHint, and says so when read. */
export function ExternalAction({ href, variant, children }) {
  return (
    <ActionButton
      variant={variant}
      render={<a href={href} target="_blank" rel="noopener noreferrer" />}
    >
      {children}
      <span className="fhint:sr-only">
        {__("(opens in a new tab)", "foundhint-local-seo")}
      </span>
    </ActionButton>
  );
}

export default ExternalAction;
