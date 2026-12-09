import { Check, MousePointer2, MousePointerClick, PaintBucket, Palette, Shuffle } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import type { CSSProperties } from "react";

export type OnboardingStep = 0 | 1 | 2 | 3 | 4 | 5;

// The original demo's five hands-on steps, with the ColorFlow 2 controls and labels.
const STEPS = [
  { icon: MousePointer2, title: "Select a shape", hint: "Click any shape in the composition to select it.", accent: "#85A9FF" },
  { icon: Palette, title: "Apply a palette color", hint: "Click a swatch to change the selected shape’s fill.", accent: "#75DBC8" },
  { icon: Shuffle, title: "Try Random", hint: "Click Random to use another color from this palette.", accent: "#85A9FF" },
  { icon: MousePointerClick, title: "Deselect the shape", hint: "Click the empty composition or Deselect layers.", accent: "#F0AB79" },
  { icon: PaintBucket, title: "Color the background", hint: "Click a swatch with no layer selected.", accent: "#CEAAFA" },
  { icon: Check, title: "You’re all set", hint: "Keep experimenting with palettes, shapes and labels.", accent: "#75DBC8" },
];

export default function Onboarding({ step, onSkip }: { step: OnboardingStep; onSkip: () => void }) {
  const { icon: Icon, title, hint, accent } = STEPS[step];
  const reduce = useReducedMotion();
  const complete = step === STEPS.length - 1;

  return (
    <section className="demo-guide" aria-label="Demo walkthrough" style={{ "--step-accent": accent } as CSSProperties}>
      <div className="demo-guide-message" role="status" aria-atomic="true">
        <motion.span key={step} className="demo-guide-icon" aria-hidden="true"
          initial={reduce ? false : { scale: 0.76, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 330, damping: 23 }}>
          <Icon size={19} strokeWidth={1.8} />
        </motion.span>
        <div>
          <span className="demo-sr-only">{complete ? "Completed. " : `Step ${step + 1} of 5. `}</span>
          <strong>{title}</strong>
          <p>{hint}</p>
        </div>
      </div>
      <div className="demo-guide-actions">
        <div className="demo-guide-progress" aria-hidden="true">
          {STEPS.slice(0, -1).map(({ title }, index) => <i key={title} data-progress={index === step ? "current" : index < step ? "past" : "next"} />)}
        </div>
        <button className="demo-tool" type="button" onClick={onSkip}>{complete ? "Done" : "Skip"}</button>
      </div>
    </section>
  );
}
