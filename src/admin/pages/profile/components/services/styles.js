import { cn } from "cn";
import { input } from "../../styles";

export { label as fieldLabel } from "../../styles";
export const optionalText =
  "fhint:text-sm fhint:font-normal fhint:text-muted-strong";
export const counterText =
  "fhint:ml-auto fhint:text-sm fhint:text-muted-strong";
// WordPress caps every select at 25rem.
export const fieldControl = cn(input, "fhint:max-w-none!");
