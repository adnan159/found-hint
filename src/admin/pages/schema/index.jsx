import { __ } from "@wordpress/i18n";
import PageHeader from "@/components/PageHeader";
import { Skeleton } from "@/components/ui/skeleton";
import { useExtension } from "@/lib/extensions";
import SchemaIntro from "./components/SchemaIntro";

/**
 * Schema: what FoundHint Premium does, and where to get it. The Schema
 * Manager itself is not in this plugin; the add-on brings its own screen,
 * which takes this page's place (`useExtension`).
 */
export default function SchemaPage() {
  const [Manager, loading] = useExtension("schema");

  if (Manager) {
    return <Manager />;
  }

  return (
    <>
      <PageHeader title={__("Schema", "foundhint-local-seo")} />
      {loading ? (
        <Skeleton className="fhint:h-[60vh] fhint:w-full" />
      ) : (
        <SchemaIntro />
      )}
    </>
  );
}
