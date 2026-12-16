import { __ } from "@wordpress/i18n";
import PageHeader from "@/components/PageHeader";
import { hasPro } from "@/lib/pro";
import SchemaIntro from "./components/SchemaIntro";
import SchemaManager from "./components/SchemaManager";

/**
 * Schema: the Schema Manager, served by FoundHint Premium. Without the
 * add-on, what it does and where to get it.
 */
export default function SchemaPage() {
  if (hasPro("schema.business")) {
    return <SchemaManager />;
  }

  return (
    <>
      <PageHeader title={__("Schema", "foundhint-local-seo")} />
      <SchemaIntro />
    </>
  );
}
