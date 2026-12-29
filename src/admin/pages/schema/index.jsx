import { __ } from "@wordpress/i18n";
import ScreenTitleBar from "@/components/ScreenTitleBar";
import useSelectedLocation from "@/hooks/useSelectedLocation";
import { hasPro } from "@/lib/pro";
import SchemaIntro from "./components/SchemaIntro";
import SchemaManager from "./components/SchemaManager";

/**
 * Schema: the Schema Manager, served by FoundHint Premium. Without the
 * add-on, what it does and where to get it.
 */
export default function SchemaPage() {
  const { ready } = useSelectedLocation();

  if (hasPro("schema.business")) {
    return <SchemaManager />;
  }

  return (
    <>
      <ScreenTitleBar
        title={__("Schema", "foundhint-local-seo")}
        hint={__(
          "Schema is code on your website that tells search engines what your business is, where it is and when it is open.",
          "foundhint-local-seo",
        )}
        ready={ready}
      />
      <SchemaIntro />
    </>
  );
}
