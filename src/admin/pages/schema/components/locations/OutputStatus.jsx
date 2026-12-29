import { STATUSES } from "../../lib/locations";
import StatusDot from "../shared/StatusDot";

/** Whether a location's schema prints. */
export function OutputStatus({ status }) {
  const [text, tone] = STATUSES[status] ?? STATUSES.live;

  return <StatusDot tone={tone}>{text()}</StatusDot>;
}

export default OutputStatus;
