import { help, label } from "@/pages/profile/styles";

/**
 * One setting: what it is and what it does on the left, its control on the
 * right — under it on phones.
 *
 * @param {Object} props
 * @param {string} [props.htmlFor] The control's id, when it is one control.
 * @param {string} props.title
 * @param {*}      props.text
 * @param {string} [props.textId]  To describe the control by.
 * @param {*}      props.children  The control.
 */
export function SettingRow({ htmlFor, title, text, textId, children }) {
  const Title = htmlFor ? "label" : "span";

  return (
    <div className="fhint:flex fhint:flex-col fhint:gap-x-8 fhint:gap-y-3 fhint:border-b fhint:border-b-border fhint:px-5.5 fhint:py-4.5 fhint:last:border-b-0 fhint:sm:flex-row fhint:sm:items-center">
      <div className="fhint:grid fhint:min-w-0 fhint:flex-1 fhint:gap-0.5">
        <Title htmlFor={htmlFor} className={`${label} fhint:w-fit`}>
          {title}
        </Title>
        <span id={textId} className={`${help} fhint:max-w-[80ch]`}>
          {text}
        </span>
      </div>
      <div className="fhint:flex fhint:flex-none fhint:flex-wrap fhint:items-center fhint:gap-2">
        {children}
      </div>
    </div>
  );
}

export default SettingRow;
