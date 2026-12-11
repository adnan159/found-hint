import { __ } from "@wordpress/i18n";
import { cn } from "cn";
import { hasPro } from "@/lib/pro";
import { linkState } from "../model";
import { help, label } from "../styles";
import BookingCards from "./social/BookingCards";
import LinkCard from "./social/LinkCard";
import SameAsPreview from "./social/SameAsPreview";
import { NETWORKS, ORDER } from "./social/networks";

const GRID =
  "fhint:grid fhint:grid-cols-1 fhint:gap-3 fhint:md:grid-cols-2 fhint:xl:grid-cols-3";

/**
 * Links to the business elsewhere.
 *
 * Three groups: the networks Google shows, the booking and messaging links
 * (also Google's — the Book and Chat buttons), then the directories Google
 * does not show. The design also lists ordering links and some twenty more
 * directories; nothing stores those yet, so they are not drawn: a field
 * that is typed into and then forgotten on save is the worst kind of
 * missing feature.
 */
export function SocialSection({ model, onChange, errors, social }) {
  const profiles = model.profiles ?? {};

  const networks = [
    ...ORDER.filter((network) => network in profiles),
    ...Object.keys(profiles).filter((network) => !ORDER.includes(network)),
  ];
  const onGoogle = networks.filter(
    (network) => NETWORKS[network]?.google !== false,
  );
  const elsewhere = networks.filter(
    (network) => NETWORKS[network]?.google === false,
  );

  const sameAs = networks
    .map((network) => String(profiles[network] ?? "").trim())
    .filter((url) => linkState(url) === "ok");

  const card = (network) => (
    <LinkCard
      key={network}
      network={network}
      value={profiles[network] ?? ""}
      error={errors?.[`social_profiles.${network}`]}
      onChange={(value) =>
        onChange({ ...model, profiles: { ...profiles, [network]: value } })
      }
    />
  );

  return (
    <>
      <div className="fhint:grid fhint:gap-3">
        <div>
          <h3 className={cn(label, "fhint:m-0 fhint:text-sm")}>
            {__("Shown on your Google profile", "foundhint-local-seo")}
          </h3>
          <p className={cn(help, "fhint:m-0")}>
            {__(
              "Customers see these links on your listing in Search and Maps.",
              "foundhint-local-seo",
            )}
          </p>
        </div>
        <div className={GRID}>{onGoogle.map(card)}</div>
      </div>

      <div className="fhint:grid fhint:gap-3 fhint:border-t fhint:border-t-border fhint:pt-[18px]">
        <div>
          <h3 className={cn(label, "fhint:m-0 fhint:text-sm")}>
            {__("Booking and messaging", "foundhint-local-seo")}
          </h3>
          <p className={cn(help, "fhint:m-0")}>
            {__(
              "How customers book or reach you. Google shows these as the Book and Chat buttons on your listing.",
              "foundhint-local-seo",
            )}
          </p>
        </div>
        <div className={GRID}>
          <BookingCards
            model={model.booking ?? {}}
            onChange={(booking) => onChange({ ...model, booking })}
            errors={errors}
            offered={social?.booking_offered}
            country={social?.country ?? ""}
          />
        </div>
      </div>

      {elsewhere.length ? (
        <div className="fhint:grid fhint:gap-3 fhint:border-t fhint:border-t-border fhint:pt-[18px]">
          <div>
            <h3 className={cn(label, "fhint:m-0 fhint:text-sm")}>
              {__("Directories and review sites", "foundhint-local-seo")}
            </h3>
            <p className={cn(help, "fhint:m-0")}>
              {__(
                "Other places your business is listed. These are not shown on your Google profile.",
                "foundhint-local-seo",
              )}
            </p>
          </div>
          <div className={GRID}>{elsewhere.map(card)}</div>
        </div>
      ) : null}

      {/* The links reach the website through FoundHint Premium's schema. */}
      {hasPro("schema.output") ? (
        <SameAsPreview sameAs={sameAs} saved={social?.same_as} />
      ) : null}
    </>
  );
}

// How many working profile links a model holds — the section's badge. Booking links are not counted: they are
// not profiles of the business.
export function workingLinks(model) {
  return Object.values(model?.profiles ?? {}).filter(
    (url) => linkState(url) === "ok",
  ).length;
}

export default SocialSection;
