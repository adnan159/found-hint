import { panel } from "../styles";

/** A form's shape with nothing in it, for behind a locked tab's blur. */
export function SampleRows() {
  return (
    <div className={`${panel} fhint:grid fhint:gap-5 fhint:px-5.5 fhint:py-5`}>
      {[1, 2, 3, 4, 5].map((row) => (
        <div key={row} className="fhint:grid fhint:gap-2">
          <span className="fhint:h-3.5 fhint:w-40 fhint:bg-foreground/40" />
          <span className="fhint:h-10 fhint:border fhint:border-input fhint:bg-muted" />
        </div>
      ))}
    </div>
  );
}

export default SampleRows;
