import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { errorMessage } from "@/lib/errors";
import {
  useGetGoogleImportStepsQuery,
  useRunGoogleImportStepMutation,
  useSyncGoogleProfilesMutation,
} from "@/store/api/googleApi";
import { useMoveOnboardingMutation } from "@/store/api/onboardingApi";
import { DEFAULT_STEPS, isSettled } from "../lib/importSteps";

/**
 * The guided import's state: the listings to choose from, then the import
 * itself, one request per step.
 *
 * @param {boolean} connected Whether a Google account is connected.
 */
export default function useGuidedImport(connected) {
  const navigate = useNavigate();
  const { data: stepList } = useGetGoogleImportStepsQuery();
  const [syncProfiles, syncState] = useSyncGoogleProfilesMutation();
  const [runStep] = useRunGoogleImportStepMutation();
  const [move] = useMoveOnboardingMutation();

  const steps = stepList?.length ? stepList : DEFAULT_STEPS;

  const [chosen, setChosen] = useState("");
  // step id -> waiting | running | imported | unchanged | empty | failed
  const [progress, setProgress] = useState({});
  // idle | running | stopped | finished
  const [phase, setPhase] = useState("idle");
  const [failure, setFailure] = useState("");
  const [locationId, setLocationId] = useState(0);
  const asked = useRef(false);

  // Reading which listings the account manages is the one thing done
  // without being asked: the person connected seconds ago, and there is
  // nothing to show them until it is known.
  useEffect(() => {
    if (connected && !asked.current) {
      asked.current = true;
      syncProfiles();
    }
  }, [connected, syncProfiles]);

  const listings = syncState.data?.overview?.google_locations ?? [];
  const selected =
    chosen || (listings.length === 1 ? listings[0].location_name : "");

  const leave = async (action, to) => {
    try {
      await move({ action }).unwrap();
    } catch {
      // Leaving matters more than recording that the wizard was left.
    }

    // The next screen starts at its top, not wherever this one was left.
    window.scrollTo({ top: 0 });
    navigate(to);
  };

  const run = async () => {
    setPhase("running");
    setFailure("");

    // In order and one at a time: the first step is the one that reads
    // Google, and the rest build on what it found.
    for (const step of steps) {
      if (isSettled(progress[step.id])) {
        continue;
      }

      setProgress((current) => ({ ...current, [step.id]: "running" }));

      try {
        const result = await runStep({
          step: step.id,
          locationName: selected,
        }).unwrap();

        setProgress((current) => ({
          ...current,
          [step.id]: result?.status ?? "imported",
        }));

        if (result?.location_id) {
          setLocationId(result.location_id);
        }
      } catch (problem) {
        setProgress((current) => ({ ...current, [step.id]: "failed" }));
        setFailure(errorMessage(problem));
        setPhase("stopped");

        return;
      }
    }

    setPhase("finished");
  };

  return {
    steps,
    progress,
    phase,
    failure,
    listings,
    selected,
    choose: setChosen,
    reading: syncState.isLoading || syncState.isUninitialized,
    readError: syncState.isError ? syncState.error : null,
    read: () => syncProfiles(),
    run,
    later: () => leave("dismiss", "/business"),
    finish: () =>
      leave(
        "finish",
        locationId ? `/business?location=${locationId}` : "/business",
      ),
  };
}
