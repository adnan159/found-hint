import { __ } from "@wordpress/i18n";
import { Button } from "@/components/ui/button";
import logoUrl from "@/assets/foundhint-icon.png";
import { PROMISE } from "../../lib/getStarted";

/**
 * The welcome step: the mark, the promise and "Get started".
 *
 * Measurements are the prototype's: a 56px mark, an 11px/800 eyebrow
 * tracked at .16em, a 44px heading with -0.03em tracking over 15ch.
 *
 * @param {Object}   props
 * @param {Function} props.onStart    Go to the decision step.
 * @param {Object}   props.headingRef Focused when the step changes.
 */
export function Welcome({ onStart, headingRef }) {
  return (
    <>
      <div className="fhint:border fhint:border-border fhint:bg-card">
        <div className="fhint:border-b-2 fhint:border-b-divider fhint:px-11 fhint:pt-11 fhint:pb-9">
          <img
            src={logoUrl}
            alt=""
            aria-hidden="true"
            width={56}
            height={56}
            className="fhint:mb-5 fhint:size-14"
          />
          <div className="fhint:mb-2.5 fhint:text-[11px] fhint:font-extrabold fhint:tracking-[0.16em] fhint:text-muted-foreground fhint:uppercase">
            {__("Welcome to FoundHint", "foundhint-local-seo")}
          </div>
          <h1
            ref={headingRef}
            tabIndex={-1}
            className="fhint:m-0 fhint:mb-3.5 fhint:max-w-[15ch] fhint:font-heading fhint:text-[44px] fhint:leading-[1.02] fhint:font-extrabold fhint:tracking-[-0.03em] fhint:outline-none"
          >
            {__("Make sure customers find you", "foundhint-local-seo")}
          </h1>
          <p className="fhint:mb-6 fhint:max-w-[58ch] fhint:text-[16.5px] fhint:leading-[1.5] fhint:text-foreground-soft">
            {__(
              "Set up your business details, connect your Google Business Profile, fix what is holding you back, and see where you show up when people search nearby — all from one place.",
              "foundhint-local-seo",
            )}
          </p>
          <div className="fhint:flex fhint:flex-wrap fhint:gap-2.5">
            <Button
              type="button"
              onClick={onStart}
              className="fhint:h-auto fhint:px-5.5 fhint:py-3.25 fhint:text-[15px] fhint:font-extrabold"
            >
              {__("Get started", "foundhint-local-seo")}
            </Button>
          </div>
        </div>

        {/* One-pixel gaps in a grid the colour of the border, which is how
            the prototype draws these four panels. */}
        <div className="fhint:grid fhint:gap-px fhint:bg-border fhint:[grid-template-columns:repeat(auto-fit,minmax(180px,1fr))]">
          {PROMISE.map((item) => (
            <div key={item.step()} className="fhint:bg-card fhint:p-5">
              <div className="fhint:mb-2 fhint:text-[11px] fhint:font-extrabold fhint:tracking-[0.14em] fhint:text-primary">
                {item.step()}
              </div>
              <div className="fhint:mb-1 fhint:text-sm fhint:font-extrabold">
                {item.title()}
              </div>
              <div className="fhint:text-sm fhint:leading-[1.45] fhint:text-muted-strong">
                {item.body()}
              </div>
            </div>
          ))}
        </div>
      </div>

      <p className="fhint:mt-3.5 fhint:text-sm fhint:text-muted-foreground">
        {__(
          "Takes about 5 minutes. You can change anything later.",
          "foundhint-local-seo",
        )}
      </p>
    </>
  );
}

export default Welcome;
