import { useEffect, useRef, useState } from "react";
import { __ } from "@wordpress/i18n";
import { toast } from "sonner";
import {
  useDisconnectGoogleMutation,
  useGetGoogleQuery,
  useSaveGoogleCredentialsMutation,
  useStartGoogleConnectMutation,
} from "@/store/api/googleApi";

/**
 * The Google connection: its state, the client form, and signing in and out.
 */
export default function useGoogleConnection() {
  // Refetched on every mount rather than served from cache. The connection
  // state is read one-shot on the server — a failure notice is handed over
  // once and deleted — so a cached copy would replay a failure that was
  // dealt with long ago every time the screen was reopened.
  const {
    data: state,
    isLoading,
    error,
    refetch,
    fulfilledTimeStamp,
  } = useGetGoogleQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });
  const [
    saveCredentials,
    { isLoading: isSavingCredentials, error: saveError },
  ] = useSaveGoogleCredentialsMutation();
  const [startConnect, { isLoading: isConnecting, error: connectError }] =
    useStartGoogleConnectMutation();
  const [disconnect, { isLoading: isDisconnecting }] =
    useDisconnectGoogleMutation();

  const [form, setForm] = useState({ client_id: "", client_secret: "" });

  // Held locally once seen, so the refetch that follows does not pull the
  // message out from under the person reading it.
  //
  // Only ever taken from a read that finished *after this screen opened*.
  // On a remount RTK Query serves the cached state before it refetches, and
  // that cached copy still carries a notice the server has already handed
  // over and deleted — trusting it replays a failure the operator dealt
  // with a visit ago. Comparing against mount time is what separates "the
  // server just told us" from "this was in the cache", which no flag on the
  // query can express: the cached render is not loading, not fetching and
  // not stale as far as the hook is concerned.
  const openedAt = useRef(Date.now());
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    if (state?.notice && fulfilledTimeStamp >= openedAt.current) {
      setNotice(state.notice);
    }
  }, [state, fulfilledTimeStamp]);

  const onSaveCredentials = async (event) => {
    event.preventDefault();

    try {
      await saveCredentials({
        client_id: form.client_id.trim(),
        client_secret: form.client_secret.trim(),
      }).unwrap();

      // The secret is write-only and is never sent back, so the field is
      // cleared rather than left holding a value the server may not have.
      setForm({ client_id: "", client_secret: "" });
      toast.success(__("Google client saved.", "foundhint-local-seo"));
    } catch {
      // Shown inline by the page.
    }
  };

  const onConnect = async () => {
    // Without a stored Google client there is nowhere to send anyone. The
    // field that fixes that is on this same screen, so the button points at
    // it — elsewhere the shared hook navigates here for the same reason. A
    // button that is simply dead reads as a broken one.
    if (!state.configured) {
      const field = document.getElementById("google-client-id");

      field?.scrollIntoView({ block: "center", behavior: "smooth" });
      field?.focus({ preventScroll: true });

      return;
    }

    try {
      const result = await startConnect().unwrap();

      if (result?.authorize_url) {
        // A full navigation, not a popup: this is Google's own sign-in page
        // and it must be unmistakably Google's, in the address bar the
        // person already trusts.
        window.location.assign(result.authorize_url);
      }
    } catch {
      // Shown inline by the page.
    }
  };

  const onDisconnect = async () => {
    try {
      const result = await disconnect().unwrap();

      toast.success(
        result && false === result.revoked
          ? __(
              "Disconnected here. Google did not confirm, so check your Google account's connected apps.",
              "foundhint-local-seo",
            )
          : __("Disconnected from Google.", "foundhint-local-seo"),
      );
    } catch {
      toast.error(__("Could not disconnect.", "foundhint-local-seo"));
    }
  };

  return {
    state,
    loading: isLoading,
    error,
    refetch,
    notice,
    connected:
      state?.status === "connected" || state?.status === "needs_reconnect",
    form,
    setField: (key, value) =>
      setForm((current) => ({ ...current, [key]: value })),
    onSaveCredentials,
    savingCredentials: isSavingCredentials,
    saveError,
    onConnect,
    connecting: isConnecting,
    connectError,
    onDisconnect,
    disconnecting: isDisconnecting,
  };
}
