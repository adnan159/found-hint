import { __, sprintf } from "@wordpress/i18n";
import { cn } from "cn";
import { PencilIcon, Trash2Icon } from "lucide-react";
import { iconButton } from "@/pages/reviews/styles";
import { priceText } from "../../lib/price";
import { errorText, help, tag, tagTones } from "../../styles";

/** One service in the list: what it is, its price, and Edit and Remove. */
export function ServiceRow({ item, problems, onEdit, onRemove }) {
  const price = priceText(item);
  const offered = item.status === "active";

  return (
    <li className="fhint:m-0 fhint:flex fhint:flex-wrap fhint:items-start fhint:gap-3 fhint:border-b fhint:border-b-border fhint:px-3.5 fhint:py-3 fhint:last:border-b-0">
      <div className="fhint:grid fhint:min-w-50 fhint:flex-1 fhint:gap-1">
        <span className="fhint:flex fhint:flex-wrap fhint:items-center fhint:gap-2">
          <strong className="fhint:text-sm">{item.name}</strong>
          <span className={cn(tag, offered ? tagTones.ok : tagTones.quiet)}>
            {offered
              ? __("Offered", "foundhint-local-seo")
              : __("Hidden", "foundhint-local-seo")}
          </span>
          {item.google_service_type_id ? (
            <span className={cn(tag, tagTones.accent)}>
              {__("Google service", "foundhint-local-seo")}
            </span>
          ) : null}
          {!item.id ? (
            <span className={cn(tag, tagTones.accent)}>
              {__("New", "foundhint-local-seo")}
            </span>
          ) : null}
        </span>
        <span
          className={cn(help, item.description && "fhint:text-foreground-soft")}
        >
          {item.description || __("No description yet.", "foundhint-local-seo")}
        </span>
        {problems.map((message) => (
          <span key={message} role="alert" className={errorText}>
            {message}
          </span>
        ))}
      </div>
      {price ? (
        <span className="fhint:pt-1.5 fhint:text-sm fhint:font-bold">
          {price}
        </span>
      ) : null}
      <span className="fhint:flex fhint:gap-1.5">
        <button
          type="button"
          onClick={onEdit}
          title={__("Edit", "foundhint-local-seo")}
          aria-label={sprintf(
            /* translators: %s: a service name. */
            __("Edit %s", "foundhint-local-seo"),
            item.name,
          )}
          className={iconButton}
        >
          <PencilIcon aria-hidden="true" className="fhint:size-3.5" />
        </button>
        <button
          type="button"
          onClick={onRemove}
          title={__("Remove", "foundhint-local-seo")}
          aria-label={sprintf(
            /* translators: %s: a service name. */
            __("Remove %s", "foundhint-local-seo"),
            item.name,
          )}
          className={cn(
            iconButton,
            "fhint:text-destructive fhint:hover:text-destructive",
          )}
        >
          <Trash2Icon aria-hidden="true" className="fhint:size-3.5" />
        </button>
      </span>
    </li>
  );
}

export default ServiceRow;
