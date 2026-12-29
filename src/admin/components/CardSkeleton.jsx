import { __ } from "@wordpress/i18n";
import { Skeleton } from "@/components/ui/skeleton";
import { panel } from "@/lib/panelStyles";

/** Cards in the page's shape while it is read: one entry per card, its rows. */
export function CardSkeleton({ cards = [3, 3] }) {
  return (
    <div role="status" className="fhint:grid fhint:gap-5">
      <span className="fhint:sr-only">
        {__("Loading…", "foundhint-local-seo")}
      </span>
      {cards.map((rows, card) => (
        <div key={card} aria-hidden="true" className={panel}>
          <div className="fhint:flex fhint:min-h-16 fhint:items-center fhint:border-b-2 fhint:border-b-border fhint:px-5.5">
            <Skeleton className="fhint:h-4 fhint:w-40" />
          </div>
          <div className="fhint:grid fhint:gap-5 fhint:p-5">
            {Array.from({ length: rows }, (_, row) => (
              <Skeleton key={row} className="fhint:h-8 fhint:w-full" />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export default CardSkeleton;
