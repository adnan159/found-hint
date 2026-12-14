import { TooltipProvider } from "@/components/ui/tooltip";
import { addErrorMessages } from "@/lib/errors";
import { hasPro } from "@/lib/pro";
import { SCHEMA_ERRORS } from "./lib/schemaErrors";
import SameAsPreview from "./profile/SameAsPreview";
import ActivateSchema from "./schema/ActivateSchema";
import SchemaManager from "./schema/components/SchemaManager";
import "./premium.css";

/**
 * FoundHint Premium's screens, added to the FoundHint app.
 *
 * The source lives beside the app it extends; the bundle is built into the
 * add-on (vite.premium.config.js), which loads it after the app's own
 * (its `Admin\AppBundle`). The store, router and notices are the app's
 * (vite/shared-modules.js).
 */
addErrorMessages(SCHEMA_ERRORS);

function Schema() {
  return (
    // The app's delay: this bundle's tooltips don't see its provider.
    <TooltipProvider delay={100}>
      {hasPro("schema.business") ? <SchemaManager /> : <ActivateSchema />}
    </TooltipProvider>
  );
}

window.FHINTApp.register("schema", Schema);

// The profile links reach the website through the schema Premium prints.
if (hasPro("schema.output")) {
  window.FHINTApp.register("profile.social", SameAsPreview);
}
