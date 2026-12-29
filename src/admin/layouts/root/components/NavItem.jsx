import { useMatch } from "react-router";
import { rowClasses } from "../lib/navStyles";
import NavRowLink from "./NavRowLink";

/** A top-level row with nothing under it. */
export function NavItem({ item, collapsed }) {
  const match = useMatch({ path: item.to, end: Boolean(item.end) });
  // A row that leaves for another page is never the current one.
  const isActive = Boolean(match) && !item.href?.();

  return (
    <li className="fhint:m-0">
      <div className={rowClasses(isActive)}>
        <NavRowLink item={item} collapsed={collapsed} />
      </div>
    </li>
  );
}

export default NavItem;
