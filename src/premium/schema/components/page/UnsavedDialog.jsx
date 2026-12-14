import { __ } from "@wordpress/i18n";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { dialogButton, primaryAction } from "../styles";

/**
 * Save / Discard / Stay, asked before unsaved edits would be dropped.
 * Driven by `useUnsavedGuard`.
 */
export function UnsavedDialog({ open, onStay, onDiscard, onSave }) {
  return (
    <AlertDialog open={open} onOpenChange={(next) => (next ? null : onStay())}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {__("You have unsaved changes", "found-hint-premium")}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {__(
              "Save them before you leave this tab, discard them, or stay here.",
              "found-hint-premium",
            )}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <button type="button" className={dialogButton} onClick={onStay}>
            {__("Stay", "found-hint-premium")}
          </button>
          <button type="button" className={dialogButton} onClick={onDiscard}>
            {__("Discard", "found-hint-premium")}
          </button>
          <button type="button" className={primaryAction} onClick={onSave}>
            {__("Save", "found-hint-premium")}
          </button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export default UnsavedDialog;
