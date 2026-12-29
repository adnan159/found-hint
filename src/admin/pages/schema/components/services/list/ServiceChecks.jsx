import { warningText } from "../../../lib/service";

/** What to check about one service, opened from its row. */
export function ServiceChecks({ checks }) {
  return (
    <ul className="fhint:m-0 fhint:grid fhint:list-none fhint:gap-1 fhint:border-t fhint:border-t-warning-border fhint:bg-warning fhint:px-5 fhint:py-2.5">
      {checks.map((warning) => (
        <li
          key={`${warning.code}-${warning.branch ?? ""}`}
          className="fhint:m-0 fhint:text-sm fhint:text-warning-foreground"
        >
          {warningText(warning)}
        </li>
      ))}
    </ul>
  );
}

export default ServiceChecks;
