import { __ } from "@wordpress/i18n";
import { cn } from "cn";
import { TableCell, TableRow } from "@/components/ui/table";
import { issueText, issuesTone } from "../../lib/locations";
import { dialogButton, muted } from "../styles";
import LocationRowMenu from "./LocationRowMenu";
import OutputStatus from "./OutputStatus";
import RoleTag from "./RoleTag";

const CELL =
  "fhint:px-3 fhint:py-3.5 fhint:whitespace-normal fhint:first:pl-5.5 fhint:last:pr-5.5";

const ISSUE_TEXT = {
  bad: "fhint:font-semibold fhint:text-destructive",
  warn: "fhint:font-semibold fhint:text-warning-foreground",
  ok: "fhint:text-muted-strong",
};

/** The page this location's schema is on, or why there is none. */
function AssignedPage({ row }) {
  if (row.role === "separate") {
    return (
      <>
        <span className="fhint:block fhint:break-all">{row.domain}</span>
        <span className={muted}>
          {__("Its own website", "foundhint-local-seo")}
        </span>
      </>
    );
  }

  if (row.page) {
    return <span className="fhint:break-all">{row.page.path}</span>;
  }

  return row.role === "main" ? (
    __("/ · home page", "foundhint-local-seo")
  ) : (
    <span className="fhint:text-muted-strong">
      {__("No page", "foundhint-local-seo")}
    </span>
  );
}

/** One location in `LocationTable`. */
export function LocationTableRow({ row, onEdit, onOpenMain, onOpenSeparate }) {
  return (
    <TableRow className="fhint:border-b-border">
      <TableCell className={cn(CELL, "fhint:w-[30%]")}>
        <strong className="fhint:block">{row.name}</strong>
        <span className={muted}>{row.address}</span>
      </TableCell>
      <TableCell className={CELL}>
        <RoleTag role={row.role} />
      </TableCell>
      <TableCell className={CELL}>
        <AssignedPage row={row} />
      </TableCell>
      <TableCell className={CELL}>
        <OutputStatus status={row.status} />
      </TableCell>
      <TableCell className={CELL}>
        {row.issues.length ? (
          <span className={ISSUE_TEXT[issuesTone(row.issues)]}>
            {row.issues.map((issue) => issueText(issue).short).join(" · ")}
          </span>
        ) : (
          <span className="fhint:text-muted-strong">
            {__("None", "foundhint-local-seo")}
          </span>
        )}
      </TableCell>
      <TableCell className={CELL}>
        <span className="fhint:flex fhint:items-center fhint:justify-end fhint:gap-2 fhint:whitespace-nowrap">
          {row.role === "branch" ? (
            <button
              type="button"
              onClick={() => onEdit(row.id)}
              className={dialogButton}
            >
              {row.page
                ? __("Edit", "foundhint-local-seo")
                : __("Assign Page", "foundhint-local-seo")}
            </button>
          ) : null}
          {row.role === "main" ? (
            <button type="button" onClick={onOpenMain} className={dialogButton}>
              {__("Open Tab 02", "foundhint-local-seo")}
            </button>
          ) : null}
          {row.role === "separate" ? (
            <button
              type="button"
              onClick={() => onOpenSeparate(row.id)}
              className={dialogButton}
            >
              {__("Open", "foundhint-local-seo")}
            </button>
          ) : null}
          {row.role === "main" ? null : <LocationRowMenu row={row} />}
        </span>
      </TableCell>
    </TableRow>
  );
}

export default LocationTableRow;
