import { useState } from "react";
import { __ } from "@wordpress/i18n";
import { CheckIcon, CopyIcon } from "lucide-react";
import { toast } from "sonner";
import { dialogButton } from "@/lib/panelStyles";

/** The address to give Google, and a button that copies it. */
export function RedirectUri({ value }) {
  const [copied, setCopied] = useState(false);
  const Icon = copied ? CheckIcon : CopyIcon;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard access can be refused; the value is selectable on screen,
      // so there is nothing to recover from.
      toast.error(
        __(
          "Could not copy. Select the address instead.",
          "foundhint-local-seo",
        ),
      );
    }
  };

  return (
    <div className="fhint:flex fhint:items-stretch fhint:gap-2">
      <code className="fhint-scroll fhint:m-0 fhint:min-w-0 fhint:flex-1 fhint:overflow-x-auto fhint:border fhint:border-border fhint:bg-muted fhint:px-3 fhint:py-2.5 fhint:text-[12.5px] fhint:whitespace-nowrap">
        {value}
      </code>
      <button type="button" onClick={copy} className={dialogButton}>
        <Icon aria-hidden="true" className="fhint:size-3.5" />
        <span aria-live="polite">
          {copied
            ? __("Copied", "foundhint-local-seo")
            : __("Copy", "foundhint-local-seo")}
        </span>
      </button>
    </div>
  );
}

export default RedirectUri;
