import { __ } from "@wordpress/i18n";
import { Button } from "@/components/ui/button";

/**
 * What failed, in words, and **Try Again**.
 *
 * @param {Object}   props
 * @param {string}   [props.title]   What failed.
 * @param {string}   [props.text]    What it means; reassurance.
 * @param {Function} [props.onRetry] Read again.
 */
export function CardError({ title, text, onRetry }) {
  return (
    <div
      role="alert"
      className="fhint:grid fhint:gap-2 fhint:border fhint:border-border fhint:border-l-4 fhint:border-l-destructive fhint:px-4 fhint:py-3.5"
    >
      <strong className="fhint:text-sm">
        {title || __("This could not be loaded", "foundhint-local-seo")}
      </strong>
      {text ? (
        <span className="fhint:text-[13px] fhint:text-muted-strong">
          {text}
        </span>
      ) : null}
      {onRetry ? (
        <Button
          type="button"
          size="sm"
          onClick={onRetry}
          className="fhint:justify-self-start"
        >
          {__("Try Again", "foundhint-local-seo")}
        </Button>
      ) : null}
    </div>
  );
}

export default CardError;
