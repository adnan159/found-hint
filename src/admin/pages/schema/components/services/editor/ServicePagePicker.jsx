import { useState } from "react";
import { __, sprintf } from "@wordpress/i18n";
import { cn } from "cn";
import { useGetSchemaPagesQuery } from "@/store/api/schemaManagerApi";
import { input } from "../../styles";

/**
 * The service's WordPress page: a search, and the pages it finds. A page
 * other services use says so.
 *
 * @param {Object} props
 * @param {Object} props.form   From the editor.
 * @param {Object} props.usedBy Services already on each page, by id.
 */
export function ServicePagePicker({ form, usedBy }) {
  const { values, set, errors, picker } = form;
  const page = values.page;
  const [search, setSearch] = useState("");
  const { data } = useGetSchemaPagesQuery({
    search,
    include: page.post_id ? [page.post_id] : [],
  });
  const pages = data?.pages ?? [];

  const optionText = (item) => {
    const name = item.front ? __("Home", "foundhint-local-seo") : item.title;

    return usedBy[item.id]?.length
      ? sprintf(
          /* translators: 1: page title, 2: services that use it. */
          __("%1$s — Used by %2$s", "foundhint-local-seo"),
          name,
          usedBy[item.id].join(", "),
        )
      : name;
  };

  return (
    <div className="fhint:flex fhint:flex-wrap fhint:gap-2">
      <input
        type="search"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder={__("Search your pages", "foundhint-local-seo")}
        aria-label={__("Search your pages", "foundhint-local-seo")}
        className={cn(input("open"), "fhint:w-auto fhint:max-w-55")}
      />
      <select
        value={page.post_id || ""}
        onChange={(event) =>
          set({
            page: {
              mode: "wp",
              post_id: Number(event.target.value) || 0,
              url: "",
            },
          })
        }
        aria-label={__("WordPress page", "foundhint-local-seo")}
        aria-invalid={errors.page ? true : undefined}
        className={cn(
          picker("page"),
          "fhint:w-auto fhint:min-w-55 fhint:flex-1",
        )}
      >
        <option value="">{__("Choose a page", "foundhint-local-seo")}</option>
        {pages.map((item) => (
          <option key={item.id} value={item.id}>
            {optionText(item)}
          </option>
        ))}
      </select>
    </div>
  );
}

export default ServicePagePicker;
