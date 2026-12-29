import { useId, useState } from "react";
import { __, _n, sprintf } from "@wordpress/i18n";
import { StoreIcon } from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";
import { fieldErrors } from "@/lib/errors";
import { useSetMainBusinessMutation } from "@/store/api/schemaManagerApi";
import PanelHeading from "../shared/PanelHeading";
import HeadOfficeFields from "../shared/HeadOfficeFields";
import OptionCard from "../shared/OptionCard";
import {
  BADGES,
  muted,
  panel,
  pill,
  primaryAction,
  sectionTitle,
} from "../styles";

const MANUAL = "manual";

/** "Gulshan · ★ 4.8 (120 reviews)": what tells two profiles apart. */
function candidateLine(option) {
  return [
    option.area,
    option.rating
      ? sprintf(
          /* translators: 1: average rating, 2: number of reviews. */
          _n(
            "★ %1$s (%2$d review)",
            "★ %1$s (%2$d reviews)",
            option.reviews,
            "foundhint-local-seo",
          ),
          option.rating,
          option.reviews,
        )
      : null,
  ]
    .filter(Boolean)
    .join(" · ");
}

/**
 * "Choose your main business" — asked on the Main business tab before its
 * fields, when there is more than one Google profile and no choice yet.
 * The main business represents the whole brand on this website; the other
 * locations become branches. A head office that is not on Google can be
 * entered by hand instead; then every Google profile is a branch.
 *
 * @param {Object}  props
 * @param {Object}  props.main   `state.main` from the Main business tab:
 *                               `{ candidates[], location_id, mode, manual }`.
 * @param {boolean} props.locked No Premium.
 */
export function MainBusinessPicker({ main, locked }) {
  const ids = useId();
  const [setMain, setState] = useSetMainBusinessMutation();
  const candidates = main.candidates ?? [];
  const suggested = candidates.find((option) => option.suggested);
  const [choice, setChoice] = useState(
    main.mode === MANUAL
      ? MANUAL
      : main.location_id || suggested?.id || candidates[0]?.id || MANUAL,
  );
  const [manual, setManual] = useState({
    name: main.manual?.name ?? "",
    address: main.manual?.address ?? "",
    website: main.manual?.website ?? "",
  });
  const errors = fieldErrors(setState.error);
  const isManual = choice === MANUAL;
  const disabled =
    locked || setState.isLoading || (isManual && !manual.name.trim());

  const onContinue = async () => {
    try {
      await setMain(
        isManual
          ? { mode: MANUAL, ...manual }
          : { mode: "location", location_id: choice },
      ).unwrap();

      const name = isManual
        ? manual.name.trim()
        : candidates.find((option) => option.id === choice)?.name;

      toast.success(
        sprintf(
          /* translators: %s: the business chosen as main. */
          __(
            "%s is your main business. Its fields are below.",
            "foundhint-local-seo",
          ),
          name,
        ),
      );
    } catch {
      toast.error(__("Some fields need attention.", "foundhint-local-seo"));
    }
  };

  return (
    <section
      aria-labelledby={`${ids}-title`}
      className={cn(panel, "fhint:min-w-0")}
    >
      <PanelHeading
        id={`${ids}-title`}
        icon={StoreIcon}
        title={__("Main business", "foundhint-local-seo")}
        description={sprintf(
          /* translators: %d: Google profiles connected. */
          _n(
            "%d Google profile found",
            "%d Google profiles found",
            candidates.length,
            "foundhint-local-seo",
          ),
          candidates.length,
        )}
      />

      <div className="fhint:grid fhint:gap-4 fhint:px-5 fhint:py-5">
        <div className="fhint:grid fhint:gap-1">
          <strong className={sectionTitle}>
            {__("Choose your main business", "foundhint-local-seo")}
          </strong>
          <span className={muted}>
            {__(
              "This represents your whole brand on this website. Other locations become branches.",
              "foundhint-local-seo",
            )}
          </span>
        </div>

        <div
          role="radiogroup"
          aria-label={__("Main business", "foundhint-local-seo")}
          className="fhint:grid fhint:gap-2"
        >
          {candidates.map((option) => (
            <OptionCard
              key={option.id}
              name={`${ids}-main`}
              checked={choice === option.id}
              disabled={locked}
              onPick={() => setChoice(option.id)}
              title={option.name}
              tag={
                option.suggested ? (
                  <span className={cn(pill, BADGES.recommended)}>
                    {__("Suggested", "foundhint-local-seo")}
                  </span>
                ) : null
              }
              detail={candidateLine(option)}
              body={
                option.suggested
                  ? __(
                      "Its website and address match your site.",
                      "foundhint-local-seo",
                    )
                  : ""
              }
            />
          ))}
          <OptionCard
            name={`${ids}-main`}
            checked={isManual}
            disabled={locked}
            onPick={() => setChoice(MANUAL)}
            title={__("My head office isn't on Google", "foundhint-local-seo")}
            body={__("Enter its details by hand.", "foundhint-local-seo")}
          />
        </div>

        {isManual ? (
          <HeadOfficeFields
            head={manual}
            setHead={setManual}
            errors={errors}
            disabled={locked}
          />
        ) : null}

        <div className="fhint:flex fhint:flex-wrap fhint:items-center fhint:gap-3 fhint:border-t fhint:border-t-border fhint:pt-4">
          <span className={cn(muted, "fhint:flex-[1_1_260px]")}>
            {isManual
              ? __(
                  "Your head office is described from these details. Every Google profile becomes a branch.",
                  "foundhint-local-seo",
                )
              : __(
                  "It becomes your main location across FoundHint. You can change this later in 03 Location schema.",
                  "foundhint-local-seo",
                )}
          </span>
          <button
            type="button"
            onClick={onContinue}
            disabled={disabled}
            className={primaryAction}
          >
            {setState.isLoading
              ? __("Saving…", "foundhint-local-seo")
              : __("Continue", "foundhint-local-seo")}
          </button>
        </div>
      </div>
    </section>
  );
}

export default MainBusinessPicker;
