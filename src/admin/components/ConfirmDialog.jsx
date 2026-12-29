import { cn } from "cn";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { dialogButton, primaryAction } from "@/lib/panelStyles";

/**
 * Asked before something that is hard to take back. The red button does it;
 * the other one leaves everything as it was.
 *
 * @param {Object}   props
 * @param {boolean}  props.open
 * @param {Function} props.onOpenChange
 * @param {string}   props.title     The question.
 * @param {string}   props.text      What will happen.
 * @param {string}   props.keep      The button that changes nothing.
 * @param {string}   props.confirm   The button that does it.
 * @param {boolean}  props.busy
 * @param {Function} props.onConfirm The dialog closes once it settles.
 */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  text,
  keep,
  confirm,
  busy,
  onConfirm,
}) {
  const onPress = async () => {
    await onConfirm();
    onOpenChange(false);
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="fhint:m-0 fhint:font-bold">
            {title}
          </AlertDialogTitle>
          <AlertDialogDescription className="fhint:m-0">
            {text}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className={dialogButton}
          >
            {keep}
          </button>
          <button
            type="button"
            onClick={onPress}
            disabled={busy}
            className={cn(
              primaryAction,
              "fhint:bg-destructive fhint:text-white",
            )}
          >
            {confirm}
          </button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export default ConfirmDialog;
