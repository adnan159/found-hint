import { useState } from "react";
import { __ } from "@wordpress/i18n";
import { cn } from "cn";
import ConfirmDialog from "@/components/ConfirmDialog";
import { dialogButton } from "@/lib/panelStyles";

/** The Disconnect button, and what it asks first. */
export function DisconnectDialog({ disconnecting, onDisconnect }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        disabled={disconnecting}
        className={cn(dialogButton, "fhint:min-h-10")}
      >
        {__("Disconnect", "foundhint-local-seo")}
      </button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title={__("Disconnect from Google?", "foundhint-local-seo")}
        text={__(
          "FoundHint will stop reading your Google Business Profile. Nothing on your Google profile changes, and your business details here are untouched. You can connect again at any time.",
          "foundhint-local-seo",
        )}
        keep={__("Keep Connected", "foundhint-local-seo")}
        confirm={
          disconnecting
            ? __("Disconnecting…", "foundhint-local-seo")
            : __("Disconnect", "foundhint-local-seo")
        }
        busy={disconnecting}
        onConfirm={onDisconnect}
      />
    </>
  );
}

export default DisconnectDialog;
