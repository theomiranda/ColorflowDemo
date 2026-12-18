import { ChevronLeft, ChevronRight } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import plates from "../../assets/colorflow-launch-plates.webp";
import panel from "../../assets/colorflow-synthwave-panel.webp";
import { SYNTHWAVE_COLORS } from "./paletteColors";

const EASE = [0.22, 1, 0.36, 1] as const;
// SPRING_PRESS from the beUI Expanding Arrow Button (MIT).
const PRESS = { type: "spring", stiffness: 500, damping: 30, mass: 0.6 } as const;

export default function WelcomeOverlay({ onStart }: { onStart: () => void }) {
  const reduce = useReducedMotion();
  return (
    <motion.section className="demo-welcome" aria-labelledby="demo-welcome-title"
      initial={false} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : 0.46 }}>
      <motion.img className="demo-welcome-plates" src={plates} alt="" width="1672" height="941" draggable={false}
        initial={reduce ? false : { opacity: 0, scale: 1.045, x: 12 }}
        animate={{ opacity: 1, scale: 1, x: 0 }}
        exit={reduce ? undefined : { opacity: 0, scale: 1.04 }}
        transition={{ duration: reduce ? 0 : 0.86, ease: EASE }} />
      <div className="demo-welcome-content">
        <div className="demo-welcome-product" aria-hidden="true">
          <div className="demo-welcome-product-frame">
            <motion.img className="demo-welcome-panel" src={panel} alt="" width="1710" height="1665" draggable={false}
              initial={reduce ? false : { opacity: 0, x: 16, y: 27, scale: 0.94 }}
              animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
              exit={reduce ? undefined : { opacity: 0, x: 16, y: -12, scale: 1.05 }}
              transition={{ duration: reduce ? 0 : 0.67, delay: reduce ? 0 : 0.09, ease: EASE }} />
            <motion.div className="demo-welcome-mini"
              initial={reduce ? false : { opacity: 0, x: -20, y: -14 }}
              animate={{ opacity: 1, x: 0, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, x: 14, y: -22 }}
              transition={{ duration: reduce ? 0 : 0.64, delay: reduce ? 0 : 0.23, ease: EASE }}>
              <div className="demo-welcome-mini-bar">
                <ChevronLeft size={12} /><span>Synthwave</span><ChevronRight size={12} />
              </div>
              <div className="demo-welcome-mini-swatches">
                {SYNTHWAVE_COLORS.map((color) => <span key={color} style={{ backgroundColor: color }} />)}
              </div>
            </motion.div>
          </div>
        </div>
        <motion.div className="demo-welcome-copy" initial={reduce ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }} transition={{ duration: reduce ? 0 : 0.55, delay: reduce ? 0 : 0.18, ease: EASE }}>
          <h1 id="demo-welcome-title">ColorFlow <span>2</span></h1>
          <p>Try palettes and labels on a sample composition.</p>
          <motion.button className="demo-start" type="button" whileTap={reduce ? undefined : { scale: 0.97 }} transition={PRESS} onClick={onStart}>
            Try the demo <ChevronRight size={17} aria-hidden="true" />
          </motion.button>
        </motion.div>
      </div>
    </motion.section>
  );
}
