import { useEffect, useState } from "react";
import { __ } from "@wordpress/i18n";
import { toast } from "sonner";
import { errorMessage } from "@/lib/errors";
import {
  useCreateLocationPageMutation,
  useGetSchemaPagesQuery,
  useSetLocationPageMutation,
} from "@/store/api/schemaManagerApi";

/**
 * A branch's page: which one it is, the pages it could use, and choosing or
 * creating one. Both save at once — the page is the branch's address on this
 * site, not part of the draft.
 *
 * @param {Object}  state  The branch's state.
 * @param {boolean} locked No Premium: nothing is read.
 */
export default function useBranchPage(state, locked) {
  const page = state.page;
  const [setPage, pageState] = useSetLocationPageMutation();
  const [createLocationPage, createState] = useCreateLocationPageMutation();
  const createPage = state.create_page ?? {};
  // Which option card is in force: a page FoundHint made, any other page,
  // or (no page yet) the card the user picked. "create" is only a choice
  // until its button makes the page.
  const [pickedMode, setMode] = useState(null);
  const pageMode =
    pickedMode ??
    (createPage.created ? "create" : state.page ? "existing" : null);

  // Another branch starts from its own page.
  useEffect(() => {
    setMode(null);
  }, [state.id]);
  const { data: pageData } = useGetSchemaPagesQuery(
    { search: "", include: page?.post_id ? [page.post_id] : [] },
    { skip: locked },
  );
  const pages = pageData?.pages ?? [];

  const makePage = async () => {
    try {
      await createLocationPage(state.id).unwrap();
      setMode(null);
      toast.success(
        __(
          "Page created and published. The branch's schema prints there.",
          "foundhint-local-seo",
        ),
      );
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  const choosePage = async (postId) => {
    try {
      await setPage({ id: state.id, postId }).unwrap();
      toast.success(
        postId
          ? __("Page saved. The branch publishes there.", "foundhint-local-seo")
          : __("Page removed from this branch.", "foundhint-local-seo"),
      );
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  return {
    page,
    pages,
    createPage,
    pageMode,
    setMode,
    makePage,
    choosePage,
    creating: createState.isLoading,
    saving: pageState.isLoading,
  };
}
