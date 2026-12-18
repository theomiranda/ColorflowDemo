import { Check, MousePointer2, MousePointerClick, PaintBucket, Palette, Shuffle } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

export type OnboardingStep = 0 | 1 | 2 | 3 | 4 | 5;

// The five hands-on steps and cursor motion from the original ColorFlow demo.
const STEPS = [
  { icon: MousePointer2, title: "Select a shape", hint: "Click any shape in the composition to select it.", target: "composition" },
  { icon: Palette, title: "Apply a palette color", hint: "Click a swatch in Palette to change the selected shape’s fill.", target: "palette" },
  { icon: Shuffle, title: "Try Random", hint: "Click Random below the palette to apply another color.", target: "palette" },
  { icon: MousePointerClick, title: "Deselect the shape", hint: "Click the empty composition or Deselect layers.", target: "composition" },
  { icon: PaintBucket, title: "Color the background", hint: "With no layer selected, click a palette swatch to change the background.", target: "palette" },
  { icon: Check, title: "You’re all set", hint: "Keep experimenting with palettes, shapes and labels.", target: "complete" },
];

// The original demo’s animated click gesture, placed directly at the relevant control.
export function GuidePointer() {
  const reduce = useReducedMotion();
  return (
    <motion.span className="demo-guide-pointer" aria-hidden="true"
      initial={false}
      animate={reduce ? undefined : { x: [9, 0, 0, 0, 9], y: [9, 0, 0, 0, 9], scale: [1, 1, .82, 1, 1] }}
      transition={{ duration: 2.2, repeat: Infinity, repeatDelay: .6, times: [0, .3, .5, .6, 1], ease: "easeInOut" }}>
      <svg width="25" height="25" viewBox="0 0 24 24" fill="none">
        <path d="M5 3L19 12L12 13L9 20L5 3Z" fill="white" stroke="#10172d" strokeWidth="1.4" strokeLinejoin="round" />
      </svg>
    </motion.span>
  );
}

export default function Onboarding({ step, onSkip }: { step: OnboardingStep; onSkip: () => void }) {
  const { icon: Icon, title, hint, target } = STEPS[step];
  const reduce = useReducedMotion();
  const complete = step === STEPS.length - 1;

  return (
    <motion.section key={step} className="demo-guide" aria-label="Demo walkthrough" data-target={target}
      initial={reduce ? false : { opacity: .7, y: 7 }}
      animate={{ opacity: 1, y: 0 }} transition={{ duration: reduce ? 0 : .28, ease: "easeOut" }}>
      <div className="demo-guide-message" role="status" aria-atomic="true">
        <motion.span key={step} className="demo-guide-icon" aria-hidden="true"
          initial={reduce ? false : { scale: .82, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 330, damping: 23 }}>
          <Icon size={23} strokeWidth={1.8} />
        </motion.span>
        <div className="demo-guide-copy">
          <span className="demo-guide-step">{complete ? "Walkthrough complete" : `Step ${step + 1} of 5`}</span>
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
    </motion.section>
  );
}
