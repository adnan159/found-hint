const TOKEN =
  /("(?:[^"\\]|\\.)*")(\s*:)?|\b(true|false|null)\b|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)|([{}[\],])/g;

/** One line of JSON as `[kind, text]` pairs, to colour each kind. */
export function tokens(line) {
  const out = [];
  let last = 0;

  line.replace(
    TOKEN,
    (match, string, colon, literal, number, punct, offset) => {
      if (offset > last) {
        out.push(["plain", line.slice(last, offset)]);
      }

      if (string) {
        out.push([colon ? "key" : "string", string]);

        if (colon) {
          out.push(["punct", colon]);
        }
      } else if (literal) {
        out.push(["literal", literal]);
      } else if (number) {
        out.push(["number", number]);
      } else {
        out.push(["punct", punct]);
      }

      last = offset + match.length;

      return match;
    },
  );

  if (last < line.length) {
    out.push(["plain", line.slice(last)]);
  }

  return out;
}
