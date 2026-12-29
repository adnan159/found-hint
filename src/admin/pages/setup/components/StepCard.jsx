import { forwardRef } from "react";
import { cn } from "cn";
import { panel } from "@/lib/panelStyles";
import { help } from "@/pages/profile/styles";

/**
 * One step of setup: its question over the card's 2px rule, then its body.
 * The ref is the heading's, which takes focus when the step changes.
 */
const StepCard = forwardRef(function StepCard({ title, intro, children }, ref) {
  return (
    <section className={panel}>
      <div className="fhint:grid fhint:gap-1.5 fhint:border-b-2 fhint:border-b-border fhint:px-5.5 fhint:py-5">
        <h2
          ref={ref}
          tabIndex={-1}
          className="fhint:m-0 fhint:font-heading fhint:text-[21px] fhint:leading-tight fhint:font-extrabold fhint:tracking-[-0.02em] fhint:text-foreground fhint:outline-none"
        >
          {title}
        </h2>
        {intro ? (
          <p className={cn(help, "fhint:m-0 fhint:max-w-[70ch]")}>{intro}</p>
        ) : null}
      </div>
      <div className="fhint:px-5.5 fhint:py-5">{children}</div>
    </section>
  );
});

export default StepCard;
