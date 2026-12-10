/**
 * One of the two answers on the decision step: a card under a 4px top rule
 * in its accent colour, with a short list and an action at the bottom.
 *
 * @param {Object}          props
 * @param {string}          props.accent Top-rule colour class.
 * @param {string}          props.label  Eyebrow, e.g. "Option A".
 * @param {string}          props.title  Heading.
 * @param {string}          props.body   Explanation.
 * @param {string[]}        props.points What this route gives.
 * @param {React.ReactNode} props.action The button(s).
 */
export function OptionCard({ accent, label, title, body, points, action }) {
  return (
    <div
      className={`fhint:flex fhint:flex-col fhint:border fhint:border-border fhint:border-t-4 fhint:bg-card fhint:p-6.5 ${accent}`}
    >
      <div className="fhint:mb-2.5 fhint:text-[11px] fhint:font-extrabold fhint:tracking-[0.14em] fhint:text-muted-foreground fhint:uppercase">
        {label}
      </div>
      <h3 className="fhint:m-0 fhint:mb-2.5 fhint:font-heading fhint:text-[21px] fhint:font-extrabold">
        {title}
      </h3>
      <p className="fhint:mb-4.5 fhint:text-sm fhint:leading-[1.5] fhint:text-muted-strong">
        {body}
      </p>
      <ul className="fhint:mb-5.5 fhint:grid fhint:list-none fhint:gap-1.75 fhint:p-0 fhint:text-sm fhint:text-foreground-soft">
        {points.map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>
      <div className="fhint:mt-auto">{action}</div>
    </div>
  );
}

export default OptionCard;
