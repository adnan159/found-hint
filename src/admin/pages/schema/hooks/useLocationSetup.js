import { useState } from "react";
import { __, _n, sprintf } from "@wordpress/i18n";
import { toast } from "sonner";
import { errorMessage, fieldErrors } from "@/lib/errors";
import { useSetupLocationsMutation } from "@/store/api/schemaManagerApi";

/** The main business typed by hand instead of picked from Google. */
export const MANUAL = "manual";

/**
 * The answers given in Location setup, and saving them.
 *
 * @param {Object}   setup   `roster.setup`.
 * @param {Function} onClose Called once they are saved.
 */
export default function useLocationSetup(setup, onClose) {
  const profiles = setup.profiles ?? [];
  const currentMain = profiles.find((profile) => profile.role === "main");
  const [step, setStep] = useState(1);
  const [main, setMain] = useState(
    setup.manual ? MANUAL : (currentMain?.id ?? profiles[0]?.id),
  );
  const [head, setHead] = useState({
    name: setup.head?.name ?? "",
    address: setup.head?.address ?? "",
    website: setup.head?.website ?? "",
  });
  const [visit, setVisit] = useState(setup.visit === "no" ? "no" : "yes");
  const [roles, setRoles] = useState(() =>
    Object.fromEntries(
      profiles.map((profile) => [
        profile.id,
        profile.confirmed && profile.role !== "main"
          ? profile.role === "separate"
            ? "separate"
            : "branch"
          : profile.suggest,
      ]),
    ),
  );
  const [save, saveState] = useSetupLocationsMutation();
  const errors = fieldErrors(saveState.error);

  const manual = main === MANUAL;
  const chosen = profiles.find((profile) => profile.id === main);
  const mainName = manual
    ? head.name.trim() || __("Your head office", "foundhint-local-seo")
    : (chosen?.name ?? "");
  const others = profiles.filter((profile) => manual || profile.id !== main);
  const branches = others.filter((profile) => roles[profile.id] === "branch");
  const nextOff = step === 1 && manual && !head.name.trim();

  const finish = async () => {
    try {
      await save({
        main: manual
          ? { mode: MANUAL, ...head }
          : { mode: "location", location_id: main },
        visit,
        roles: Object.fromEntries(
          others.map((profile) => [profile.id, roles[profile.id]]),
        ),
      }).unwrap();

      toast.success(
        sprintf(
          /* translators: 1: number of branches, 2: the main business. */
          _n(
            "Roles saved. %1$d branch now links to %2$s.",
            "Roles saved. %1$d branches now link to %2$s.",
            branches.length,
            "foundhint-local-seo",
          ),
          branches.length,
          mainName,
        ),
      );
      onClose();
    } catch (error) {
      // A head office the server refused: back to where it is typed.
      if (Object.keys(fieldErrors(error)).length) {
        setStep(1);
      }

      toast.error(errorMessage(error));
    }
  };

  return {
    profiles,
    step,
    setStep,
    main,
    setMain,
    // Back from typing a head office to the Google profiles.
    pickProfile: () => setMain(currentMain?.id ?? profiles[0]?.id),
    manual,
    chosen,
    mainName,
    head,
    setHead,
    visit,
    setVisit,
    roles,
    setRoles,
    others,
    branches,
    errors,
    nextOff,
    saving: saveState.isLoading,
    finish,
  };
}
