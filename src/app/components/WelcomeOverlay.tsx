import { ChevronRight } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import plates from "../../assets/colorflow-launch-plates.webp";
import wordmark from "../../assets/colorflow-launch-wordmark.webp";

// Shape formation, breathing and scatter adapted from the original ColorFlow demo.
const SHAPES = [
  { color: "#A779C2", left: "27%", top: "19%", size: "35%", ratio: 1, tilt: -10, delay: 0, x: -155, y: -95 },
  { color: "#6888BD", left: "59%", top: "31%", size: "29%", ratio: 1, tilt: 11, delay: 0.1, x: 160, y: -85 },
  { color: "#69AAB0", left: "39%", top: "65%", size: "37%", ratio: 2.3, tilt: -5, delay: 0.18, x: -10, y: 140 },
];
const EASE = [0.22, 1, 0.36, 1] as const;

export default function WelcomeOverlay({ onStart }: { onStart: () => void }) {
  const reduce = useReducedMotion();

  return (
    <motion.section className="demo-welcome" aria-labelledby="demo-welcome-title"
      initial={false} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : 0.46 }}>
      <motion.img className="demo-welcome-plates" src={plates} alt="" width="1672" height="941" draggable={false}
        initial={reduce ? false : { opacity: 0, scale: 1.075, x: 16 }}
        animate={{ opacity: 1, scale: 1, x: 0 }}
        exit={reduce ? undefined : { opacity: 0, scale: 1.04 }}
        transition={{ duration: reduce ? 0 : 0.86, ease: EASE }} />
      <div className="demo-welcome-content">
        <div className="demo-welcome-shapes" aria-hidden="true">
          {SHAPES.map((shape) => (
            <motion.div key={shape.color} className="demo-welcome-shape"
              style={{ left: shape.left, top: shape.top, width: shape.size, aspectRatio: shape.ratio }}
              initial={reduce ? false : { opacity: 0, scale: 0.65, y: 22, rotate: shape.tilt - 12 }}
              animate={{ opacity: 1, scale: 1, y: 0, rotate: shape.tilt }}
              exit={reduce ? undefined : { x: shape.x, y: shape.y, opacity: 0, scale: 0.7 }}
              transition={{ duration: reduce ? 0 : 0.68, delay: shape.delay, ease: EASE }}>
              <motion.div style={{ backgroundColor: shape.color }}
                animate={reduce ? undefined : { y: [-3, 4, -3], rotate: [-1, 1, -1] }}
                transition={{ repeat: Infinity, duration: 6 + shape.delay * 10, ease: "easeInOut" }} />
            </motion.div>
          ))}
        </div>
        <motion.div className="demo-welcome-copy" initial={reduce ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }} transition={{ duration: reduce ? 0 : 0.55, delay: 0.18, ease: EASE }}>
          <h1 id="demo-welcome-title"><img src={wordmark} alt="ColorFlow 2.0" width="1380" height="156" draggable={false} /></h1>
          <p>Try palettes and labels on a sample composition.</p>
          {/* Press feedback and moving arrow adapted from beUI Expanding Arrow Button (MIT). */}
          <motion.button className="demo-start" type="button" whileTap={reduce ? undefined : { scale: 0.97 }} onClick={onStart}>
            Try the demo <ChevronRight size={17} aria-hidden="true" />
          </motion.button>
        </motion.div>
      </div>
    </motion.section>
  );
}
