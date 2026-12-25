import { useState } from "react";
import { __, sprintf } from "@wordpress/i18n";
import { SearchIcon } from "lucide-react";
import { cn } from "cn";
import Panel from "@/components/Panel";
import { Skeleton } from "@/components/ui/skeleton";
import useSelectedLocation from "@/hooks/useSelectedLocation";
import { useGetSearchTermsQuery } from "@/store/api/dashboardApi";
import ActivityNotice from "../activity/ActivityNotice";
import { monthName } from "../../lib/searchTerms";
import PeriodTabs from "./PeriodTabs";
import TermsTable from "./TermsTable";

/**
 * Top search terms: the words people typed on Google before they found the
 * profile, from the Business Profile Performance API (server:
 * `SearchTermsReport`). Google publishes a month's terms early the next
 * month, and gives small counts only as "fewer than 15". Drawn by `Panel`,
 * as Customer Activity.
 */
export function SearchTermsCard() {
  const { locationId, ready } = useSelectedLocation();
  const [period, setPeriod] = useState("1");
  const { data, isLoading, isFetching, isError, refetch } =
    useGetSearchTermsQuery({ locationId, period }, { skip: !ready });
  const state = isError ? "error" : data?.state;

  return (
    <Panel
      icon={SearchIcon}
      title={__("Top Search Terms", "foundhint-local-seo")}
      actions={<PeriodTabs value={period} onChange={setPeriod} />}
    >
      <p className="fhint:m-0 fhint:text-[13px] fhint:text-muted-strong">
        {__(
          "The words people typed on Google before they found your profile.",
          "foundhint-local-seo",
        )}
      </p>

      {!ready || isLoading ? (
        <Skeleton className="fhint:h-56 fhint:w-full" />
      ) : state === "ready" ? (
        <div className={cn(isFetching && "fhint:opacity-60")}>
          <TermsTable rows={data.rows ?? []} />
        </div>
      ) : state === "not_ready" || state === "empty" ? (
        <div className="fhint:grid fhint:gap-1 fhint:border fhint:border-dashed fhint:border-input fhint:px-4.5 fhint:py-5.5">
          <strong className="fhint:text-sm">
            {state === "not_ready"
              ? __("Not ready yet", "foundhint-local-seo")
              : __("No searches to show", "foundhint-local-seo")}
          </strong>
          <span className="fhint:text-[13px] fhint:text-muted-strong">
            {state === "not_ready"
              ? sprintf(
                  /* translators: %s: month name, e.g. "November". */
                  __(
                    "Google releases each month's search terms early the next month. %s's terms will be here soon.",
                    "foundhint-local-seo",
                  ),
                  monthName(data.months?.to),
                )
              : __(
                  "Google has no search terms for this listing in this period.",
                  "foundhint-local-seo",
                )}
          </span>
        </div>
      ) : state ? (
        <ActivityNotice
          report={isError ? { state: "error" } : data}
          onRetry={refetch}
          errorTitle={__(
            "We couldn't load your search terms",
            "foundhint-local-seo",
          )}
          notConnected={__(
            "Connect Google to see the words people search before they find you.",
            "foundhint-local-seo",
          )}
        />
      ) : null}
    </Panel>
  );
}

export default SearchTermsCard;
