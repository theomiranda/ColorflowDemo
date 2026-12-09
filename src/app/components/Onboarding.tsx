export type OnboardingStep = 0 | 1 | 2 | 3 | 4 | 5;

const STEPS = [
  "Select a shape.",
  "Apply a color from the palette.",
  "Click Random to try another color.",
  "Deselect layers or click the empty canvas.",
  "Apply a color to the composition background.",
  "You’re all set!",
];

export default function Onboarding({ step, onSkip }: { step: OnboardingStep; onSkip: () => void }) {
  const complete = step === 5;
  return (
    <section className="demo-guide" aria-label="Demo walkthrough">
      <div role="status">
        <span className="demo-guide-count">{complete ? "Complete" : `${step + 1} / 5`}</span>
        <p>{STEPS[step]}</p>
      </div>
      <button className="demo-tool" type="button" onClick={onSkip}>{complete ? "Done" : "Skip"}</button>
    </section>
  );
}
