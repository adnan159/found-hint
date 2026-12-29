import { __ } from "@wordpress/i18n";
import { ArrowUpToLineIcon, ImagesIcon } from "lucide-react";
import { hasMediaLibrary } from "@/lib/media";
import { help, quietButton } from "@/pages/profile/styles";
import Picker from "@/pages/profile/components/photos/Picker";

/**
 * The ways to choose a post's photo: the WordPress Media Library (or the
 * file picker where the library is not on the page), a dropped file, or a
 * photo already on the listing's Google gallery.
 */
export function PhotoChooser({
  hasPhoto,
  busy,
  onFiles,
  onAttachments,
  onGallery,
}) {
  const library = hasMediaLibrary();
  const title = __("Choose a photo for this post", "foundhint-local-seo");

  return (
    <div className="fhint:grid fhint:min-w-0 fhint:flex-1 fhint:border fhint:border-dashed fhint:border-primary/40 fhint:bg-primary/5">
      <Picker
        droppable
        disabled={busy}
        onFiles={onFiles}
        onAttachments={onAttachments}
        label={title}
        libraryTitle={title}
        className="fhint:flex fhint:cursor-pointer fhint:flex-wrap fhint:items-center fhint:gap-3 fhint:p-4 fhint:text-left fhint:transition-colors fhint:hover:bg-primary/10"
        draggingClassName="fhint:bg-primary/15"
      >
        <span
          aria-hidden="true"
          className="fhint:grid fhint:size-9 fhint:flex-none fhint:place-items-center fhint:bg-primary/15 fhint:text-primary"
        >
          <ArrowUpToLineIcon className="fhint:size-4" />
        </span>
        <span className="fhint:grid fhint:min-w-0 fhint:flex-1 fhint:gap-0.5">
          <strong className="fhint:text-sm fhint:font-extrabold">
            {hasPhoto
              ? __("Choose a different photo", "foundhint-local-seo")
              : __("Add a photo", "foundhint-local-seo")}
          </strong>
          <span className={help}>
            {library
              ? __(
                  "Drop a JPG or PNG here, or choose one from your Media Library.",
                  "foundhint-local-seo",
                )
              : __(
                  "Drop a JPG or PNG here, or choose one from your computer.",
                  "foundhint-local-seo",
                )}
          </span>
        </span>
        {/* Looks like a button; the whole area opens the picker. */}
        <span className="fhint:inline-flex fhint:items-center fhint:bg-primary fhint:px-4 fhint:min-h-8.5 fhint:py-1.25 fhint:text-sm fhint:font-extrabold fhint:text-primary-foreground">
          {busy
            ? __("Adding…", "foundhint-local-seo")
            : __("Choose Photo", "foundhint-local-seo")}
        </span>
      </Picker>
      <div className="fhint:flex fhint:flex-wrap fhint:items-center fhint:gap-2 fhint:border-t fhint:border-dashed fhint:border-t-primary/30 fhint:px-4 fhint:py-2">
        <span className="fhint:text-sm fhint:text-muted-strong">
          {__("Or use one already on Google:", "foundhint-local-seo")}
        </span>
        <button type="button" onClick={onGallery} className={quietButton}>
          <ImagesIcon aria-hidden="true" className="fhint:size-3.5" />
          {__("Your Gallery", "foundhint-local-seo")}
        </button>
      </div>
    </div>
  );
}

export default PhotoChooser;
