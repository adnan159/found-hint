import { useRef, useState } from "react";
import { __, sprintf } from "@wordpress/i18n";
import { cn } from "cn";
import { chipBox, chipBoxInput } from "@/lib/fieldStyles";
import { MAX_TOPICS, TOPIC_LENGTH, parseTopics } from "../../lib/topics";
import { muted } from "../styles";
import RemovableChip from "../shared/RemovableChip";

/**
 * The topics a business is known for, as removable chips in a box the
 * height of the text fields around it. It grows only when the chips wrap.
 *
 * Enter, a comma or leaving the box adds what was typed; a pasted list is
 * split into its topics. Removing one moves focus back to the box, so a
 * keyboard user is never left on a button that has just gone.
 *
 * @param {Object}   props
 * @param {string}   props.id
 * @param {string}   props.value       One topic per line.
 * @param {boolean}  props.readOnly
 * @param {boolean}  [props.invalid]
 * @param {string}   props.describedBy
 * @param {Function} props.onChange    Receives the new value.
 */
export function TopicsField({
  id,
  value,
  readOnly,
  invalid,
  describedBy,
  onChange,
}) {
  const box = useRef(null);
  const [typed, setTyped] = useState("");
  const topics = parseTopics(value);
  const full = topics.length >= MAX_TOPICS;

  const add = (text) => {
    const next = parseTopics([...topics, text].join("\n"));

    if (next.length > topics.length) {
      onChange(next.join("\n"));
    }

    setTyped("");
  };

  const remove = (topic) => {
    onChange(topics.filter((item) => item !== topic).join("\n"));
    window.requestAnimationFrame(() => box.current?.focus());
  };

  return (
    <>
      <div
        className={cn(
          chipBox,
          "fhint:min-h-10.5",
          invalid && "fhint:border-destructive",
        )}
      >
        {topics.length ? (
          <ul
            aria-label={__("Topics added", "foundhint-local-seo")}
            className="fhint:m-0 fhint:flex fhint:min-w-0 fhint:list-none fhint:flex-wrap fhint:gap-1.5 fhint:p-0"
          >
            {topics.map((topic) => (
              <RemovableChip
                key={topic}
                text={topic}
                onRemove={readOnly ? null : () => remove(topic)}
              />
            ))}
          </ul>
        ) : null}
        <input
          ref={box}
          id={id}
          type="text"
          value={typed}
          maxLength={TOPIC_LENGTH}
          // Read-only, not disabled, when full: adding the last topic must
          // not drop the keyboard's focus.
          readOnly={readOnly || full}
          tabIndex={readOnly ? -1 : undefined}
          onChange={(event) => setTyped(event.target.value)}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing) {
              return;
            }

            if (event.key === "Enter" || event.key === ",") {
              event.preventDefault();
              add(typed);
            }
          }}
          onPaste={(event) => {
            const text = event.clipboardData.getData("text");

            if (!readOnly && !full && /[\r\n,]/.test(text)) {
              event.preventDefault();
              add(`${typed}${text}`);
            }
          }}
          onBlur={() => add(typed)}
          aria-invalid={invalid}
          aria-describedby={`${id}-topics ${describedBy}`}
          placeholder={
            readOnly
              ? undefined
              : full
                ? __("Remove a topic to add another", "foundhint-local-seo")
                : topics.length
                  ? __("Add another topic", "foundhint-local-seo")
                  : __("e.g. Local SEO", "foundhint-local-seo")
          }
          className={cn(chipBoxInput, "fhint:min-w-45")}
        />
      </div>
      <span
        id={`${id}-topics`}
        className={cn(
          muted,
          "fhint:flex fhint:flex-wrap fhint:justify-between fhint:gap-x-4",
        )}
      >
        <span>
          {__("Press Enter after each topic.", "foundhint-local-seo")}
        </span>
        <span aria-live="polite">
          {sprintf(
            /* translators: 1: topics added, 2: the most allowed. */
            __("%1$d of %2$d used", "foundhint-local-seo"),
            topics.length,
            MAX_TOPICS,
          )}
        </span>
      </span>
    </>
  );
}

export default TopicsField;
