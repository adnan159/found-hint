import { __ } from "@wordpress/i18n";
import { LockIcon } from "lucide-react";
import { cn } from "cn";

// Sample markup only — never the site's data. Blurred behind the card so
// the owner sees the shape of what Premium prints.
const SAMPLE = `<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Dentist",
  "@id": "https://smiledental.example/#business",
  "name": "Smile Dental Banani",
  "telephone": "+880-1712-345670",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "House 54, Road 11",
    "addressLocality": "Dhaka",
    "addressCountry": "BD"
  },
  "geo": {
    "@type": "GeoCoordinates",
    "latitude": 23.7937,
    "longitude": 90.4066
  },
  "openingHoursSpecification": [ … ]
}
</script>`;

/**
 * The JSON-LD preview without FoundHint Premium: the panel's frame with
 * sample markup. The whole tab is blurred under a card (`LockedTab`).
 */
export function LockedPreview({ className }) {
  return (
    <aside
      aria-label={__("JSON-LD preview", "foundhint-local-seo")}
      className={cn(
        "fhint:sticky fhint:top-4 fhint:min-w-0 fhint:flex-[1_1_380px] fhint:2xl:flex-[0.6_1_380px] fhint:border fhint:border-border fhint:bg-[#1d1b1a] fhint:text-white",
        className,
      )}
    >
      <div className="fhint:flex fhint:items-center fhint:gap-2.5 fhint:border-b fhint:border-b-[#34302f] fhint:px-4.5 fhint:py-3.25 fhint:text-[13px] fhint:font-bold">
        <LockIcon aria-hidden="true" className="fhint:size-3.5" />
        {__("JSON-LD preview", "foundhint-local-seo")}
      </div>

      <div className="fhint:relative fhint:min-h-90">
        <pre
          aria-hidden="true"
          className="fhint:pointer-events-none fhint:m-0 fhint:overflow-hidden fhint:px-4.5 fhint:py-4 fhint:font-mono fhint:text-[12px] fhint:leading-[1.75] fhint:text-[#cfcaca] fhint:blur-sm fhint:select-none"
        >
          {SAMPLE}
        </pre>
      </div>
    </aside>
  );
}

export default LockedPreview;
