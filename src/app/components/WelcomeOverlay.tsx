import { ChevronRight } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import cover from "../../assets/colorflow-2-synthwave-cover.jpeg";

const EASE = [0.22, 1, 0.36, 1] as const;
// SPRING_PRESS from the beUI Expanding Arrow Button (MIT).
const PRESS = { type: "spring", stiffness: 500, damping: 30, mass: 0.6 } as const;

export default function WelcomeOverlay({ onStart }: { onStart: () => void }) {
  const reduce = useReducedMotion();

  return (
    <motion.section className="demo-welcome" aria-labelledby="demo-welcome-title"
      initial={false} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : 0.46 }}>
      <div className="demo-welcome-content">
        <h1 id="demo-welcome-title" className="demo-sr-only">ColorFlow 2</h1>
        <motion.img className="demo-welcome-cover" src={cover}
          alt="ColorFlow 2 for After Effects, showing its Synthwave palette and Mini Mode"
          width="2688" height="1512" draggable={false}
          initial={reduce ? false : { opacity: 0, scale: 0.97, y: 14 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={reduce ? undefined : { opacity: 0, scale: 1.035, y: -10 }}
          transition={{ duration: reduce ? 0 : 0.8, ease: EASE }} />
        <motion.div className="demo-welcome-copy"
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduce ? 0 : 0.55, delay: reduce ? 0 : 0.18, ease: EASE }}>
          <p>Try palettes and labels on a sample composition.</p>
          <motion.button className="demo-start" type="button"
            whileTap={reduce ? undefined : { scale: 0.97 }} transition={PRESS} onClick={onStart}>
            Try the demo <ChevronRight size={17} aria-hidden="true" />
          </motion.button>
        </motion.div>
      </div>
    </motion.section>
  );
}
