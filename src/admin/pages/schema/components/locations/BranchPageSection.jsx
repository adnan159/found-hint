import { __, sprintf } from "@wordpress/i18n";
import { FileTextIcon } from "lucide-react";
import { cn } from "cn";
import useBranchPage from "../../hooks/useBranchPage";
import EditorSection from "../services/editor/EditorSection";
import { BADGES, linkAction, muted, pill } from "../styles";
import CreatePage from "./CreatePage";
import PageModePicker from "./PageModePicker";
import PageSelect from "./PageSelect";

const WARNING =
  "fhint:text-sm fhint:font-semibold fhint:text-warning-foreground";

/**
 * The branch's page on this site: one FoundHint creates, or one that is
 * already there. Saved at once.
 *
 * @param {Object}  props
 * @param {Object}  props.state  The branch's state.
 * @param {boolean} props.shared Another branch uses the page too.
 * @param {boolean} props.locked
 * @param {Object}  props.usedBy Post id → other branches using it.
 */
export function BranchPageSection({ state, shared, locked, usedBy }) {
  const {
    page,
    pages,
    createPage,
    pageMode,
    setMode,
    makePage,
    choosePage,
    creating,
    saving,
  } = useBranchPage(state, locked);

  return (
    <EditorSection
      icon={FileTextIcon}
      title={__("Location page", "foundhint-local-seo")}
      aside={
        <span className={cn(pill, BADGES.required)}>
          {__("Required", "foundhint-local-seo")}
        </span>
      }
    >
      <span className={muted}>
        {!page
          ? __(
              "No page yet. Pick the page that describes this branch.",
              "foundhint-local-seo",
            )
          : shared
            ? sprintf(
                /* translators: %s: a page path. */
                __(
                  "%s is shared, so nothing publishes.",
                  "foundhint-local-seo",
                ),
                page.path,
              )
            : sprintf(
                /* translators: %s: a page path. */
                __("Schema outputs on %s", "foundhint-local-seo"),
                page.path,
              )}
      </span>
      {locked ? null : (
        <PageModePicker
          mode={pageMode}
          onMode={setMode}
          path={createPage.created && page ? page.path : createPage.path}
        />
      )}
      {!locked && pageMode === "create" && !createPage.created ? (
        <CreatePage
          page={page}
          path={createPage.path}
          busy={creating}
          onCreate={makePage}
        />
      ) : null}
      {locked || pageMode === "create" ? null : (
        <PageSelect
          pages={pages}
          value={page?.post_id}
          usedBy={usedBy}
          invalid={!page || shared}
          busy={saving}
          onChoose={choosePage}
        />
      )}
      {!locked && pageMode === "create" && createPage.created && page ? (
        <a
          href={page.url}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            linkAction,
            "fhint:justify-self-start fhint:text-link-accent!",
          )}
        >
          {__("View the page", "foundhint-local-seo")}
          <span className="fhint:sr-only">
            {__("(opens in a new tab)", "foundhint-local-seo")}
          </span>
        </a>
      ) : null}
      {page && !page.published ? (
        <span className={WARNING}>
          {__(
            "This page isn't published, so the branch can't publish yet.",
            "foundhint-local-seo",
          )}
        </span>
      ) : null}
    </EditorSection>
  );
}

export default BranchPageSection;
