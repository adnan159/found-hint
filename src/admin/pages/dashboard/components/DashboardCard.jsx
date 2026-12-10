import { useId } from "react";
import { __ } from "@wordpress/i18n";
import { ArrowRightIcon } from "lucide-react";
import { Link } from "react-router";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * The frame every card of the redesigned dashboard sits in (see
 * docs/DASHBOARD-PLAN.md): a titled white panel, an optional "→" link to the
 * screen it summarises, and the same three states everywhere.
 *
 * - Loading: a placeholder the height of the card, so the page does not
 *   jump when the data arrives.
 * - Error: what failed, in words, and **Try again**. Each card fails on its
 *   own — one broken read never blanks the dashboard.
 * - Ready: the children.
 *
 * Cards never show sample data, blur, lock or "PRO" wording (WordPress.org
 * Guideline 5); a card whose data needs Google says so in plain words.
 *
 * @param {Object}          props
 * @param {string}          props.title      Card heading (an `h2`).
 * @param {Object}          [props.link]     `{ to, label }` for the "→" link.
 * @param {React.ReactNode} [props.actions]  Controls at the right of the title row.
 * @param {boolean}         [props.isLoading] Data is still loading.
 * @param {boolean}         [props.isError]  The data could not be read.
 * @param {string}          [props.errorTitle] What failed.
 * @param {string}          [props.errorText]  What it means; reassurance.
 * @param {Function}        [props.onRetry]  Read again.
 * @param {string}          [props.skeletonClassName] Placeholder height.
 * @param {string}          [props.className] Extra classes on the panel.
 * @param {React.ReactNode} props.children   The card's content.
 */
export function DashboardCard({
  title,
  link,
  actions,
  isLoading = false,
  isError = false,
  errorTitle,
  errorText,
  onRetry,
  skeletonClassName = "fhint:h-40",
  className,
  children,
}) {
  const headingId = useId();

  return (
    <section
      aria-labelledby={headingId}
      aria-busy={isLoading || undefined}
      className={cn(
        "fhint:grid fhint:min-w-0 fhint:content-start fhint:gap-3.5 fhint:border fhint:border-border fhint:bg-card fhint:px-5 fhint:py-4.5",
        className,
      )}
    >
      <div className="fhint:flex fhint:flex-wrap fhint:items-center fhint:gap-2.5">
        <h2
          id={headingId}
          className="fhint:m-0 fhint:font-heading fhint:text-[15px] fhint:font-bold"
        >
          {title}
        </h2>
        {actions ? <div className="fhint:ml-auto">{actions}</div> : null}
        {link ? (
          <Link
            to={link.to}
            className="fhint:ml-auto fhint:inline-flex fhint:items-center fhint:gap-1 fhint:text-[12.5px] fhint:font-bold fhint:text-link-accent! fhint:no-underline fhint:hover:underline"
          >
            {link.label}
            <ArrowRightIcon aria-hidden="true" className="fhint:size-3" />
          </Link>
        ) : null}
      </div>

      {isLoading ? (
        <Skeleton className={cn("fhint:w-full", skeletonClassName)} />
      ) : isError ? (
        <CardError title={errorTitle} text={errorText} onRetry={onRetry} />
      ) : (
        children
      )}
    </section>
  );
}

function CardError({ title, text, onRetry }) {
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
          {__("Try again", "foundhint-local-seo")}
        </Button>
      ) : null}
    </div>
  );
}

export default DashboardCard;
