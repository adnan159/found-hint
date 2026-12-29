import { cn } from "cn";
import { ROLES } from "../../lib/locations";
import { BADGES, pill } from "../styles";

const TONES = {
  main: BADGES.edited,
  branch: "fhint:bg-muted fhint:text-muted-strong",
  separate: "fhint:bg-info-tint fhint:text-info",
};

/** A location's role: Main, Branch or Separate. */
export function RoleTag({ role }) {
  const [text] = ROLES[role] ?? ROLES.branch;

  return (
    <span className={cn(pill, TONES[role] ?? TONES.branch)}>{text()}</span>
  );
}

export default RoleTag;
