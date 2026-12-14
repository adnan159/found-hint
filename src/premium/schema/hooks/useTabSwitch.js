import { __, sprintf } from "@wordpress/i18n";
import { toast } from "sonner";
import { errorMessage } from "@/lib/errors";
import { useSetSchemaTabMutation } from "@premium/store/schemaManagerApi";
import { TABS } from "../lib/tabs";

/**
 * A tab's on/off switch, which saves at once. Switching off the open tab
 * hides its form, so unsaved changes there are saved or discarded first.
 *
 * @param {Object}   options
 * @param {string}   options.tab   The open tab.
 * @param {Function} options.guard From `useUnsavedGuard`.
 * @return {{toggle: Function, switching: boolean}} `toggle(key, on)`.
 */
export default function useTabSwitch({ tab, guard }) {
  const [setTab, { isLoading }] = useSetSchemaTabMutation();

  const run = async (key, on) => {
    try {
      await setTab({ key, enabled: on }).unwrap();

      const name = TABS.find(([tabKey]) => tabKey === key)?.[1]() ?? key;

      toast.success(
        sprintf(
          on
            ? /* translators: %s: a schema tab, e.g. "Organization". */
              __("%s is on and added to your site.", "found-hint-premium")
            : /* translators: %s: a schema tab, e.g. "Organization". */
              __(
                "%s is off. Nothing from it is added to your site.",
                "found-hint-premium",
              ),
          name,
        ),
      );
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  const toggle = (key, on) => {
    if (!on && key === tab) {
      guard(() => run(key, on));
    } else {
      run(key, on);
    }
  };

  return { toggle, switching: isLoading };
}
