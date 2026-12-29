import { __ } from "@wordpress/i18n";
import { TriangleAlertIcon } from "lucide-react";
import ActionButton from "@/components/ActionButton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

/**
 * A dashboard card whose data did not load. The rest of the page is fine,
 * so the message stays inside the card, with a way to try again.
 *
 * @param {Object}   props
 * @param {string}   [props.title]
 * @param {string}   [props.text]
 * @param {Function} [props.onRetry]
 */
export function CardError({ title, text, onRetry }) {
  return (
    <div className="fhint:grid fhint:justify-items-start fhint:gap-3">
      <Alert variant="destructive" role="alert">
        <TriangleAlertIcon />
        <AlertTitle>
          {title || __("This could not be loaded", "foundhint-local-seo")}
        </AlertTitle>
        {text ? <AlertDescription>{text}</AlertDescription> : null}
      </Alert>
      {onRetry ? (
        <ActionButton variant="outline" onClick={onRetry}>
          {__("Try Again", "foundhint-local-seo")}
        </ActionButton>
      ) : null}
    </div>
  );
}

export default CardError;
