import { __ } from "@wordpress/i18n";
import { useGetGoogleProfilesQuery } from "@/store/api/googleApi";
import BusinessProfiles from "./BusinessProfiles";
import CardSkeleton from "@/components/CardSkeleton";
import ImportFromGoogle from "./ImportFromGoogle";
import LoadError from "@/components/LoadError";
import LocationMapping from "./LocationMapping";

/** What the account manages, which of ours each is, and importing one. */
export function ProfileCards({ isConnected }) {
  const {
    data: overview,
    error,
    isLoading,
    refetch,
  } = useGetGoogleProfilesQuery();

  if (!overview) {
    return isLoading || !error ? (
      <CardSkeleton />
    ) : (
      <LoadError
        error={error}
        title={__(
          "Your Google profiles could not be loaded",
          "foundhint-local-seo",
        )}
        onRetry={refetch}
      />
    );
  }

  return (
    <>
      <BusinessProfiles overview={overview} isConnected={isConnected} />
      <LocationMapping overview={overview} isConnected={isConnected} />
      {/* Last, because it needs a mapping: you choose which Google profile
          is this location before its values can be brought across. */}
      <ImportFromGoogle overview={overview} isConnected={isConnected} />
    </>
  );
}

export default ProfileCards;
