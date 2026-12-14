import { useState } from "react";
import { __, sprintf } from "@wordpress/i18n";
import { cn } from "cn";
import { useGetSchemaPagesQuery } from "@premium/store/schemaManagerApi";
import { card, chip, input, muted, sectionTitle } from "../styles";

/**
 * "Add … schema to": Every page / Home page only / Pages I choose, with
 * the page chips for the last. `choices` replaces the cards
 * (`[key, label, body]`); "chosen" always shows the page chips.
 */
export function PlacementCards({
  title,
  name,
  value,
  postIds,
  locked,
  homeWarning = true,
  choices,
  onChange,
  onPages,
}) {
  const [search, setSearch] = useState("");
  const { data } = useGetSchemaPagesQuery(
    { search, include: postIds },
    { skip: locked || value !== "chosen" },
  );
  const total = data?.total ?? 0;
  const pages = data?.pages ?? [];
  const homeChosen = pages.some(
    (page) => page.front && postIds.includes(page.id),
  );

  const options = choices ?? [
    [
      "every_page",
      __("Every page", "found-hint-premium"),
      total
        ? sprintf(
            /* translators: %d: number of published pages and posts. */
            __("Site-wide, all %d pages.", "found-hint-premium"),
            total,
          )
        : __("Site-wide, on every page.", "found-hint-premium"),
    ],
    [
      "home_only",
      __("Home page only", "found-hint-premium"),
      __("Only your home page carries it.", "found-hint-premium"),
    ],
    [
      "chosen",
      __("Pages I choose", "found-hint-premium"),
      __("Pick the pages below.", "found-hint-premium"),
    ],
  ];

  return (
    <fieldset className="fhint:m-0 fhint:grid fhint:gap-3 fhint:border-0 fhint:border-t fhint:border-t-border fhint:p-5">
      <legend
        className={cn(
          sectionTitle,
          "fhint:float-left fhint:mb-1 fhint:w-full fhint:p-0",
        )}
      >
        {title}
      </legend>
      <div className="fhint:grid fhint:grid-cols-[repeat(auto-fit,minmax(min(100%,190px),1fr))] fhint:gap-2">
        {options.map(([key, text, body]) => (
          <label
            key={key}
            className={cn(
              card(value === key),
              locked && "fhint:cursor-default",
            )}
          >
            <input
              type="radio"
              name={name}
              checked={value === key}
              disabled={locked}
              onChange={() => onChange(key)}
              // WordPress pulls every admin radio up 4px; 1px down sets it
              // level with the title's 20px line.
              className="fhint:m-0! fhint:mt-px! fhint:flex-none fhint:accent-primary"
            />
            <span>
              <strong className="fhint:block fhint:text-sm fhint:leading-5">
                {text}
              </strong>
              <span className={muted}>{body}</span>
            </span>
          </label>
        ))}
      </div>

      {value === "chosen" && !locked ? (
        <div className="fhint:grid fhint:gap-2">
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={__("Search your pages", "found-hint-premium")}
            aria-label={__("Search your pages", "found-hint-premium")}
            className={cn(input("open"), "fhint:max-w-[320px]")}
          />
          <div
            className="fhint:flex fhint:flex-wrap fhint:gap-1.5"
            role="group"
            aria-label={__("Pages", "found-hint-premium")}
          >
            {pages.map((page) => {
              const on = postIds.includes(page.id);

              return (
                <button
                  key={page.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() =>
                    onPages(
                      on
                        ? postIds.filter((id) => id !== page.id)
                        : [...postIds, page.id],
                    )
                  }
                  className={chip(on)}
                >
                  {page.front ? __("Home", "found-hint-premium") : page.title}
                </button>
              );
            })}
            {!pages.length ? (
              <span className={muted}>
                {__("No published pages match.", "found-hint-premium")}
              </span>
            ) : null}
          </div>
          {homeWarning && !homeChosen ? (
            <span className="fhint:text-sm fhint:font-semibold fhint:text-warning-foreground">
              {__(
                "Your home page needs the business so the website can name its publisher. FoundHint will still add it there.",
                "found-hint-premium",
              )}
            </span>
          ) : null}
        </div>
      ) : null}
    </fieldset>
  );
}

export default PlacementCards;
