import { toast } from "sonner";
import { errorMessage } from "@/lib/errors";

/**
 * Wait for an action, then say how it went.
 *
 * @param {Promise} promise The action.
 * @param {string}  [done]  What to say when it worked.
 */
export async function runWithToast(promise, done) {
  try {
    await promise;

    if (done) {
      toast.success(done);
    }
  } catch (error) {
    toast.error(errorMessage(error));
  }
}
