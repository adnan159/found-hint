import { __ } from "@wordpress/i18n";
import DashboardCard from "./DashboardCard";

/**
 * The SEO audit's place on the dashboard while the new audit is built
 * (docs/DASHBOARD-PLAN.md, decision 6).
 *
 * Deliberately plain: one sentence and a link to the audit screen, which
 * still works. No button that does nothing, no sample score, no blur, lock,
 * "PRO" or date — the teaser pattern removed for WordPress.org in 1.2.5.
 * Replaced by the full audit card when the audit is finished.
 */
export function AuditComingSoon() {
  return (
    <DashboardCard
      title={__("SEO audit", "foundhint-local-seo")}
      link={{ to: "/audit", label: __("Open audit", "foundhint-local-seo") }}
    >
      <p className="fhint:m-0 fhint:text-[13.5px] fhint:leading-normal fhint:text-muted-strong">
        {__(
          "A new SEO audit summary is coming to the dashboard. Your current audit is on the SEO audit screen.",
          "foundhint-local-seo",
        )}
      </p>
    </DashboardCard>
  );
}

export default AuditComingSoon;
