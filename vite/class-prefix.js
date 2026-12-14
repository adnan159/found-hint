/**
 * Gives a second bundle its own class prefix: `fhint:flex` is built as
 * `fhintp:flex`, in its scripts and its stylesheet alike.
 *
 * Two Tailwind stylesheets with the same class names break each other: the
 * later `.fhint:flex` beats the earlier `.fhint:md:hidden`, because utilities
 * rely on their order within one file. With names of its own, each bundle's
 * stylesheet only ever styles that bundle's elements, whichever versions of
 * the two are installed. The source keeps writing `fhint:`.
 *
 * @param {string} prefix The prefix to use instead of `fhint`.
 * @return {import('vite').Plugin}
 */
export function classPrefix(prefix) {
  return {
    name: "fhint:class-prefix",
    apply: "build",
    enforce: "post",
    generateBundle: {
      order: "post",
      handler(_, bundle) {
        for (const file of Object.values(bundle)) {
          if (file.type === "chunk") {
            file.code = file.code.replaceAll("fhint:", `${prefix}:`);
          } else if (file.fileName.endsWith(".css")) {
            file.source = String(file.source).replaceAll(
              "fhint\\:",
              `${prefix}\\:`,
            );
          }
        }
      },
    },
  };
}
