import Panel from "@/components/Panel";

/**
 * A titled section of a form — drawn by `Panel`, so Google, Settings,
 * Business and Audit share one section look with Reviews and Posts:
 * the same heading row, rule and body spacing.
 *
 * An `id` makes the section addressable from the sidebar, which is how the
 * Business and Settings groups navigate to a part of a screen rather than
 * to a screen.
 *
 * @param {Object}                    props
 * @param {string}                    [props.id]
 * @param {string}                    props.title
 * @param {import('react').ReactNode} [props.description]
 * @param {import('react').ReactNode} [props.action] Right-aligned beside the title.
 */
export function SectionCard({ id, title, description, action, children }) {
  return (
    <Panel id={id} title={title} description={description} actions={action}>
      {children}
    </Panel>
  );
}

export default SectionCard;
