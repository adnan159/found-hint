import { useId } from "react";
import { __, _n, sprintf } from "@wordpress/i18n";
import { cn } from "cn";
import { FilesIcon } from "lucide-react";
import PanelHeading from "../shared/PanelHeading";
import { groupHead, muted, panel } from "../styles";

/** The columns, shared with the heading row; stacked on phones. */
const COLUMNS =
  "fhint:grid fhint:gap-x-5 fhint:gap-y-2 fhint:px-5.5 fhint:sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]";

/** Every schema each page carries. `map`: `GET schema/page-map`. */
export function PageMap({ map }) {
  const titleId = useId();

  return (
    <section aria-labelledby={titleId} className={cn(panel, "fhint:min-w-0")}>
      <PanelHeading
        id={titleId}
        icon={FilesIcon}
        title={__("What goes where", "foundhint-local-seo")}
        description={__(
          "Every schema on each page, from the pages you picked in each section.",
          "foundhint-local-seo",
        )}
      />
      {map ? (
        <>
          <div
            aria-hidden="true"
            className={cn(
              COLUMNS,
              groupHead,
              "fhint:hidden fhint:border-b fhint:border-b-border fhint:bg-muted/50 fhint:py-2.5 fhint:sm:grid",
            )}
          >
            <span>{__("Page", "foundhint-local-seo")}</span>
            <span>{__("Schema", "foundhint-local-seo")}</span>
          </div>
          <ul className="fhint:m-0 fhint:list-none fhint:p-0">
            {map.pages.map((page) => (
              <li
                key={page.id}
                className={cn(
                  COLUMNS,
                  "fhint:m-0 fhint:items-center fhint:border-b fhint:border-b-border fhint:py-3.5 fhint:last:border-b-0",
                )}
              >
                <span className="fhint:grid fhint:min-w-0 fhint:gap-0.5">
                  <strong className="fhint:text-sm">{page.title}</strong>
                  <span className={cn(muted, "fhint:break-all")}>
                    {page.path}
                  </span>
                </span>
                <span className="fhint:flex fhint:min-w-0 fhint:flex-wrap fhint:gap-1.5">
                  {page.types.length ? (
                    page.types.map((type) => (
                      <code
                        key={type}
                        className="fhint:m-0 fhint:bg-muted fhint:px-2 fhint:py-0.5 fhint:font-mono fhint:text-[12px] fhint:text-muted-strong"
                      >
                        {type}
                      </code>
                    ))
                  ) : (
                    <span className={muted}>
                      {__("No schema", "foundhint-local-seo")}
                    </span>
                  )}
                </span>
              </li>
            ))}
          </ul>
          {map.others?.count ? (
            <p
              className={cn(
                muted,
                "fhint:m-0 fhint:border-t fhint:border-t-border fhint:px-5.5 fhint:py-3.5",
              )}
            >
              {sprintf(
                /* translators: 1: number of pages, 2: schema types. */
                _n(
                  "Your other %1$d page gets: %2$s.",
                  "Your other %1$d pages get: %2$s.",
                  map.others.count,
                  "foundhint-local-seo",
                ),
                map.others.count,
                map.others.types.length
                  ? map.others.types.join(", ")
                  : __("no schema", "foundhint-local-seo"),
              )}
            </p>
          ) : null}
        </>
      ) : null}
    </section>
  );
}

export default PageMap;
