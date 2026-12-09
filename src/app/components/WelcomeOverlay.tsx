import { ArrowRight } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import reveal from "../../assets/colorflow-reveal.webp";

export default function WelcomeOverlay({ onStart }: { onStart: () => void }) {
  const reduce = useReducedMotion();
  return (
    <main className="demo-welcome">
      <img src={reveal} alt="ColorFlow 2.0 for After Effects" width="1440" height="810" />
      <div className="demo-welcome-actions">
        <p>Try palettes and labels on a sample composition.</p>
        {/* Press feedback adapted from beUI ExpandingArrowButton (MIT). See ATTRIBUTIONS.md. */}
        <motion.button className="demo-start" type="button" whileTap={reduce ? undefined : { scale: 0.97 }} onClick={onStart}>
          Start demo <ArrowRight size={16} aria-hidden="true" />
        </motion.button>
      </div>
    </main>
  );
}
