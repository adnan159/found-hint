import { __ } from "@wordpress/i18n";
import { cn } from "cn";
import { ZapIcon } from "lucide-react";
import { tag, tagTones } from "@/pages/profile/styles";

/** "Sent by auto-reply", beside a reply auto-reply wrote. */
export function AutoLabel() {
  return (
    <span
      className={cn(
        tag,
        tagTones.accent,
        "fhint:inline-flex fhint:items-center fhint:gap-1",
      )}
    >
      <ZapIcon aria-hidden="true" className="fhint:size-3" />
      {__("Sent by auto-reply", "foundhint-local-seo")}
    </span>
  );
}

export default AutoLabel;
