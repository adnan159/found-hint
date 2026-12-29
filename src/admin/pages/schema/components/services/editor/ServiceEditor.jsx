import { __ } from "@wordpress/i18n";
import { cn } from "cn";
import useServiceEditor from "../../../hooks/useServiceEditor";
import { PLACEMENT_WARNINGS } from "../../../lib/service";
import JsonPreview from "../../shared/JsonPreview";
import SaveBar from "../../shared/SaveBar";
import { panel } from "../../styles";
import AreasSection from "./AreasSection";
import BasicsSection from "./BasicsSection";
import EditorBar from "./EditorBar";
import OptionalDetails from "./OptionalDetails";
import PageSection from "./PageSection";
import PrintSection from "./PrintSection";
import ProviderSection from "./ProviderSection";
import RemoveDialog from "./RemoveDialog";

const isPlacement = (warning) => PLACEMENT_WARNINGS.includes(warning.code);

/**
 * One service's editor (doc §7.2): 01 Service, 02 Service provider, 03
 * Service areas, 04 Service page, 05 Optional details, and where it is
 * printed. Keyed by the service in its parent, so another service starts
 * clean.
 *
 * The draft lives in `useServiceEditor`; the rules in `lib/service`. Each
 * section gets one `form` object: the values in force, `set`, `locked`, the
 * server's errors, and helpers for ids and control classes.
 */
export function ServiceEditor(props) {
  const { list, state, isNew, locked, live } = props;
  const editor = useServiceEditor(props);
  const { form, options, dirty } = editor;
  const { values } = form;

  return (
    // `contents`: the form and the preview are cells of ServiceTab's grid,
    // so the list sits above the form and the preview beside both (design).
    <div className="fhint:contents">
      <section
        ref={editor.top}
        aria-label={__("Service editor", "foundhint-local-seo")}
        className={cn(
          // A column of cards, like the other tabs: the head, each
          // section, where it prints, the save bar.
          "fhint:grid fhint:min-w-0 fhint:scroll-mt-8 fhint:gap-4 fhint:@4xl:col-start-1",
        )}
      >
        <EditorBar
          title={
            values.name ||
            (isNew ? __("New service", "foundhint-local-seo") : "")
          }
          canRemove={!isNew && !locked}
          onRemove={() => editor.setConfirmRemove(true)}
        />

        <BasicsSection
          form={form}
          fromGoogle={state.from_google}
          options={options}
          nameRef={editor.nameRef}
        />
        <ProviderSection form={form} options={options} list={list} />
        <AreasSection form={form} suggestions={options.suggestions} />
        <PageSection
          form={form}
          resolved={editor.resolved}
          pageTitle={editor.pageTitle}
          usedBy={options.used_pages ?? {}}
          warnings={editor.warnings.filter((warning) => !isPlacement(warning))}
        />
        <OptionalDetails form={form} />

        <PrintSection
          form={form}
          pageTitle={editor.pageTitle}
          warnings={editor.warnings.filter(isPlacement)}
        />

        {editor.failure ? (
          <p
            role="alert"
            className="fhint:m-0 fhint:text-sm fhint:text-destructive"
          >
            {editor.failure}
          </p>
        ) : null}

        {locked ? null : (
          <div className={cn(panel, "fhint:*:border-t-0")}>
            <SaveBar
              dirty={dirty}
              saving={editor.saving}
              status={values.status === "inactive" ? "inactive" : "active"}
              live={live}
              onSave={editor.onSave}
            />
          </div>
        )}
      </section>

      <JsonPreview
        locked={locked}
        document={editor.document}
        rootType="Service"
        live={live && !dirty && values.status === "active"}
        loading={editor.previewLoading}
        dirty={dirty}
        className="fhint:top-8 fhint:@4xl:col-start-2 fhint:@4xl:row-span-2 fhint:@4xl:row-start-1 fhint:@4xl:self-start"
      />

      <RemoveDialog
        open={editor.confirmRemove}
        name={state.values.name}
        removing={editor.removing}
        onOpenChange={editor.setConfirmRemove}
        onRemove={editor.onRemove}
      />
    </div>
  );
}

export default ServiceEditor;
