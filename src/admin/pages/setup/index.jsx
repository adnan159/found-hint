import { useNavigate } from "react-router";
import CardSkeleton from "@/components/CardSkeleton";
import {
  useGetOnboardingQuery,
  useMoveOnboardingMutation,
} from "@/store/api/onboardingApi";
import BusinessStep from "./components/BusinessStep";
import DoneStep from "./components/DoneStep";
import HoursStep from "./components/HoursStep";
import LocationStep from "./components/LocationStep";
import ServicesStep from "./components/ServicesStep";
import WelcomeStep from "./components/WelcomeStep";
import WizardShell from "./components/WizardShell";
import { STEP_COPY, STEP_LABELS } from "./lib/stepCopy";

/**
 * Guided setup.
 *
 * The position lives on the server (GET/PUT /onboarding) so it follows the
 * operator between browsers and users, and every value the steps collect
 * goes through the ordinary resource endpoints. Nothing here writes
 * content, which is what makes "start over" safe.
 */
export default function SetupPage() {
  const navigate = useNavigate();
  const { data: state, isLoading } = useGetOnboardingQuery();
  const [move] = useMoveOnboardingMutation();

  if (isLoading || !state) {
    return <CardSkeleton cards={[5]} />;
  }

  const current = state.current;
  const steps = state.steps.map((step) => ({
    ...step,
    label: STEP_LABELS[step.id] ? STEP_LABELS[step.id]() : step.id,
  }));

  const go = (step) => move({ action: "go", step });
  const complete = (step) => move({ action: "complete", step });
  const skip = (step) => move({ action: "skip", step });

  const leave = async (action) => {
    await move({ action });
    navigate("/");
  };

  const back = () => {
    if (state.previous_step) {
      go(state.previous_step);
    }
  };

  const stepIndex = steps.findIndex((step) => step.id === current);

  return (
    <WizardShell
      stepId={current}
      stepNumber={stepIndex + 1}
      totalSteps={steps.length}
      steps={steps}
      title={STEP_COPY[current]?.title() ?? ""}
      intro={STEP_COPY[current]?.intro() ?? ""}
      onDismiss={() => leave("dismiss")}
    >
      {current === "welcome" ? (
        <WelcomeStep onStart={() => complete("welcome")} />
      ) : null}

      {current === "business" ? (
        <BusinessStep
          onDone={() => complete("business")}
          onBack={back}
          onSkip={() => skip("business")}
        />
      ) : null}

      {current === "location" ? (
        <LocationStep
          onDone={() => complete("location")}
          onBack={back}
          onSkip={() => skip("location")}
        />
      ) : null}

      {current === "hours" ? (
        <HoursStep
          onDone={() => complete("hours")}
          onBack={back}
          onSkip={() => skip("hours")}
        />
      ) : null}

      {current === "services" ? (
        <ServicesStep
          onDone={() => complete("services")}
          onBack={back}
          onSkip={() => skip("services")}
        />
      ) : null}

      {current === "done" ? (
        <DoneStep
          steps={steps}
          onFinish={() => leave("finish")}
          onBack={back}
        />
      ) : null}
    </WizardShell>
  );
}
