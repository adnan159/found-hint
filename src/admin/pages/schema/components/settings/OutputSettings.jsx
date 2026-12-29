import { __ } from "@wordpress/i18n";
import { toast } from "sonner";
import { errorMessage } from "@/lib/errors";
import {
  useGetSchemaOutputQuery,
  useGetSchemaPageMapQuery,
  useRunLiveCheckMutation,
  useSaveSchemaOutputMutation,
} from "@/store/api/schemaManagerApi";
import SchemaSkeleton from "../shared/SchemaSkeleton";
import HeaderOutput from "./HeaderOutput";
import PageMap from "./PageMap";
import PluginList from "./PluginList";

/**
 * 06 Settings (design C): whether FoundHint adds schema to the site header
 * and where, a live check of the home page, what each page carries, and the
 * SEO plugins it works with.
 */
export function OutputSettings() {
  const { data: output, isLoading } = useGetSchemaOutputQuery();
  const { data: map } = useGetSchemaPageMapQuery();
  const [save, saveState] = useSaveSchemaOutputMutation();
  const [check, checkState] = useRunLiveCheckMutation();

  if (!output) {
    return isLoading ? <SchemaSkeleton shape="fields" /> : null;
  }

  const update = async (changes, message) => {
    try {
      await save(changes).unwrap();
      toast.success(message);
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  const runCheck = async () => {
    try {
      const outcome = await check().unwrap();

      toast[outcome.ok ? "success" : "error"](
        !outcome.reachable
          ? __("Couldn't reach your site to check it.", "foundhint-local-seo")
          : outcome.ok
            ? __("Found on your site just now.", "foundhint-local-seo")
            : __(
                "Your site doesn't match yet. See below.",
                "foundhint-local-seo",
              ),
      );
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  return (
    <div className="fhint:grid fhint:min-w-0 fhint:gap-4">
      <HeaderOutput
        output={output}
        saving={saveState.isLoading}
        checking={checkState.isLoading}
        onUpdate={update}
        onCheck={runCheck}
      />
      <PageMap map={map} />
      <PluginList
        plugins={output.plugins ?? []}
        checking={checkState.isLoading}
        onCheck={runCheck}
      />
    </div>
  );
}

export default OutputSettings;
