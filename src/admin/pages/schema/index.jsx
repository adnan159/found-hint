import { __ } from "@wordpress/i18n";
import PageHeader from "@/components/PageHeader";
import { hasPro } from "@/lib/pro";
import SchemaManager from "./components/SchemaManager";
import LockedManager from "./components/page/LockedManager";

/**
 * Schema: the Schema Manager, served by FoundHint Premium. Without the
 * add-on it is shown locked and marked Premium.
 */
export default function SchemaPage() {
  if (hasPro("schema.business")) {
    return <SchemaManager />;
  }

  return (
    <>
      <PageHeader
        title={__("Schema", "foundhint-local-seo")}
        description={__(
          "The structured data that tells search engines what your business is, where it is, and when it is open.",
          "foundhint-local-seo",
        )}
      />
      <LockedManager />
    </>
  );
}
