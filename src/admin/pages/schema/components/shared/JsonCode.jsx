import { tokens } from "../../lib/jsonTokens";

const COLOUR = {
  key: "fhint:text-[#FF9D6E]",
  string: "fhint:text-[#9FD8A6]",
  number: "fhint:text-[#8CC4FF]",
  literal: "fhint:text-[#E6B0FF]",
  punct: "fhint:text-muted-foreground",
  plain: "fhint:text-[#e6e3e3]",
};

/** The markup, coloured. Drawn as text (tokens in spans), never as HTML. */
export function JsonCode({ lines }) {
  return (
    <pre className="fhint:m-0 fhint:min-w-max fhint:bg-transparent fhint:font-mono fhint:text-[12px] fhint:leading-[1.75]">
      <code>
        <span className="fhint:block fhint:px-4.5 fhint:text-muted-foreground">
          {'<script type="application/ld+json">'}
        </span>
        {lines.map((line, index) => (
          <span
            key={index}
            className="fhint:block fhint:px-4.5 fhint:whitespace-pre"
          >
            {"  "}
            {tokens(line).map(([kind, text], at) => (
              <span key={at} className={COLOUR[kind]}>
                {text}
              </span>
            ))}
          </span>
        ))}
        <span className="fhint:block fhint:px-4.5 fhint:text-muted-foreground">
          {"</script>"}
        </span>
      </code>
    </pre>
  );
}

export default JsonCode;
