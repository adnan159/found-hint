/**
 * Whether a Google account is linked, from the connection the app already
 * reads. "Needs reconnect" counts as linked, as it does on the server.
 *
 * Only actions that talk to Google depend on this; the business details are
 * this site's own and are edited either way.
 *
 * @param {Object} google `GET /google` data.
 * @return {boolean|null} null while it is still loading.
 */
export function isGoogleLinked(google) {
  if (!google) {
    return null;
  }

  return google.status === "connected" || google.status === "needs_reconnect";
}
