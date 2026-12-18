import { Eye, EyeOff, RotateCcw } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import Onboarding, { GuidePointer, type OnboardingStep } from "./Onboarding";
import PalettePanel, { type ColorSource, type LabelAction, type LabelGesture } from "./PalettePanel";
import WelcomeOverlay from "./WelcomeOverlay";

const FRAME_WIDTH = 600;
const FRAME_HEIGHT = 400;

const INITIAL_LAYERS = [
  { id: "1", name: "Shape Layer 1", fill: "#7174AE", stroke: "", label: "#6C5CB5", visible: true, shy: false, x: 105, y: 78, width: 160, height: 160, rotation: -9 },
  { id: "2", name: "Shape Layer 2", fill: "#9BA1DB", stroke: "", label: "#4A87AD", visible: true, shy: false, x: 337, y: 136, width: 146, height: 146, rotation: 11 },
  { id: "3", name: "Shape Layer 3", fill: "#4F527D", stroke: "", label: "#4A9E9B", visible: true, shy: false, x: 185, y: 267, width: 177, height: 74, rotation: -4 },
];

export default function AfterEffectsLayout() {
  const [layers, setLayers] = useState(INITIAL_LAYERS);
  const [selection, setSelection] = useState<string[]>([]);
  const [soloIds, setSoloIds] = useState<string[]>([]);
  const [background, setBackground] = useState("#171b2d");
  const [showWelcome, setShowWelcome] = useState(true);
  const [revealed, setRevealed] = useState(false);
  const [step, setStep] = useState<OnboardingStep | null>(null);
  const [tutorialRun, setTutorialRun] = useState(0);
  const workspaceRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: string; clientX: number; clientY: number; x: number; y: number; moved: boolean }>();
  const skipPointerClick = useRef(false);
  const selected = layers.find((layer) => selection.includes(layer.id));
  const sceneColors = [...new Set([...layers.flatMap((layer) => [layer.fill, layer.stroke]).filter(Boolean), background])];

  useEffect(() => {
    const workspace = workspaceRef.current;
    if (workspace) workspace.inert = !revealed;
    if (revealed) headingRef.current?.focus({ preventScroll: true });
  }, [revealed]);

  function startDemo() {
    setSelection([]);
    setTutorialRun((run) => run + 1);
    setStep(0);
    setShowWelcome(false);
  }

  function selectLayer(id: string) {
    setSelection([id]);
    setStep((current) => current === 0 ? 1 : current === 4 ? 3 : current);
  }

  function deselect() {
    setSelection([]);
    setStep((current) => current === 3 ? 4 : current === 1 || current === 2 ? 0 : current);
  }

  function applyColor(color: string, source: ColorSource, stroke = false) {
    if (selected) {
      setLayers((current) => current.map((layer) => selection.includes(layer.id) ? { ...layer, [stroke ? "stroke" : "fill"]: color } : layer));
      setStep((current) => {
        if (current === 1 && source === "swatch") return 2;
        if (current === 2 && source === "random") return 3;
        return current;
      });
    } else {
      setBackground(color);
      setStep((current) => current === 4 && source === "swatch" ? 5 : current);
    }
  }

  function swapColors() {
    setLayers((current) => current.map((layer) => selection.includes(layer.id) ? { ...layer, fill: layer.stroke || background, stroke: layer.fill } : layer));
  }

  function applyLabel(color: string, gesture: LabelGesture) {
    if (gesture === "select") {
      setSelection(layers.filter((layer) => layer.label === color && !layer.shy).map((layer) => layer.id));
      return;
    }
    if (gesture === "shy") {
      const matching = layers.filter((layer) => layer.label === color);
      const hide = matching.some((layer) => !layer.shy);
      setLayers((current) => current.map((layer) => layer.label === color ? { ...layer, shy: hide } : layer));
      if (hide) setSelection((current) => current.filter((id) => !matching.some((layer) => layer.id === id)));
      return;
    }
    setLayers((current) => current.map((layer) => selection.includes(layer.id) ? { ...layer, label: color } : layer));
  }

  function changeLayerActions(action: LabelAction) {
    if (action === "solo") setSoloIds((current) => current.length ? [] : selection);
    if (action === "invert") setSelection(layers.filter((layer) => !layer.shy && !selection.includes(layer.id)).map((layer) => layer.id));
    if (action === "organize") setLayers((current) => current.map((layer) => ({ ...layer, label: "#6C5CB5" })));
  }

  function toggleVisibility(id: string) {
    setLayers((current) => current.map((layer) => layer.id === id ? { ...layer, visible: !layer.visible } : layer));
  }

  function beginDrag(event: PointerEvent<HTMLButtonElement>, layer: typeof INITIAL_LAYERS[number]) {
    if (!event.isPrimary || event.button !== 0) return;
    skipPointerClick.current = false;
    drag.current = { id: layer.id, clientX: event.clientX, clientY: event.clientY, x: layer.x, y: layer.y, moved: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function moveDrag(event: PointerEvent<HTMLButtonElement>, layer: typeof INITIAL_LAYERS[number]) {
    const start = drag.current;
    const frame = frameRef.current?.getBoundingClientRect();
    if (!start || !frame || start.id !== layer.id) return;

    const dx = event.clientX - start.clientX;
    const dy = event.clientY - start.clientY;
    if (!start.moved && Math.hypot(dx, dy) < 4) return;
    start.moved = true;
    const x = Math.max(0, Math.min(FRAME_WIDTH - layer.width, start.x + dx * FRAME_WIDTH / frame.width));
    const y = Math.max(0, Math.min(FRAME_HEIGHT - layer.height, start.y + dy * FRAME_HEIGHT / frame.height));
    setLayers((current) => current.map((item) => item.id === layer.id ? { ...item, x, y } : item));
  }

  function endDrag() {
    skipPointerClick.current = Boolean(drag.current?.moved);
    drag.current = undefined;
  }

  return (
    <main className="demo-shell">
      <div className="demo" ref={workspaceRef} aria-hidden={!revealed}>
      <header className="demo-header">
        <a className="demo-brand" href="https://aescripts.com/colorflow/" target="_blank" rel="noreferrer">
          <strong>ColorFlow</strong><span>2</span>
        </a>
        {step === null && (
          <button className="demo-tool" type="button" onClick={startDemo}>
            <RotateCcw size={15} aria-hidden="true" /> Tutorial
          </button>
        )}
      </header>
      <div className="demo-workspace">
        <section className="demo-card demo-composition" aria-labelledby="demo-composition-title" data-highlight={step === 0 || step === 3}>
          <div className="demo-card-bar">
            <h2 id="demo-composition-title" ref={headingRef} tabIndex={-1}>Composition</h2>
            <button className="demo-tool" type="button" data-guide={step === 3} onClick={deselect}>Deselect layers{step === 3 && <GuidePointer />}</button>
          </div>
          <div className="demo-stage">
            <div className="demo-canvas" ref={frameRef} style={{ backgroundColor: background }} data-testid="composition">
              <button className="demo-background" type="button" aria-label="Deselect layers on canvas" onClick={deselect} tabIndex={-1} />
              {layers.slice().reverse().filter((layer) => layer.visible && (!soloIds.length || soloIds.includes(layer.id))).map((layer) => (
                <button
                  key={layer.id}
                  className="demo-shape"
                  type="button"
                  aria-label={`Select ${layer.name}`}
                  aria-pressed={selection.includes(layer.id)}
                  data-guide={step === 0 && layer.id === "1"}
                  onClick={(event) => {
                    if (event.detail === 0 || !skipPointerClick.current) selectLayer(layer.id);
                  }}
                  onPointerDown={(event) => beginDrag(event, layer)}
                  onPointerMove={(event) => moveDrag(event, layer)}
                  onPointerUp={endDrag}
                  onPointerCancel={endDrag}
                  style={{
                    backgroundColor: layer.fill,
                    borderColor: layer.stroke || "transparent",
                    left: `${layer.x / FRAME_WIDTH * 100}%`,
                    top: `${layer.y / FRAME_HEIGHT * 100}%`,
                    width: `${layer.width / FRAME_WIDTH * 100}%`,
                    height: `${layer.height / FRAME_HEIGHT * 100}%`,
                    transform: `rotate(${layer.rotation}deg)`,
                  }}
                >{step === 0 && layer.id === "1" && <GuidePointer />}</button>
              ))}
            </div>
          </div>
        </section>
        <PalettePanel
          hasSelection={Boolean(selected)}
          color={selected?.fill ?? background}
          step={step}
          tutorialRun={tutorialRun}
          sceneColors={sceneColors}
          solo={soloIds.length > 0}
          onTutorial={startDemo}
          onColorChange={applyColor}
          onSwap={swapColors}
          onLabelChange={applyLabel}
          onLabelAction={changeLayerActions}
        />
      </div>
      <div className="demo-guide-slot">{step !== null && <Onboarding step={step} onSkip={() => setStep(null)} />}</div>
      <section className="demo-card demo-timeline" aria-labelledby="demo-timeline-title">
        <header className="demo-card-bar">
          <h2 id="demo-timeline-title">Timeline</h2>
          <span className="demo-timecode">0:00:00:00</span>
        </header>
        {layers.filter((layer) => !layer.shy).map((layer) => (
          <div className="demo-layer" data-selected={selection.includes(layer.id)} key={layer.id}>
            <button className="demo-icon" type="button" aria-label={`${layer.visible ? "Hide" : "Show"} ${layer.name}`} onClick={() => toggleVisibility(layer.id)}>
              {layer.visible ? <Eye size={14} aria-hidden="true" /> : <EyeOff size={14} aria-hidden="true" />}
            </button>
            <button className="demo-layer-select" type="button" aria-pressed={selection.includes(layer.id)} onClick={() => selectLayer(layer.id)}>
              <span className="demo-layer-dot" style={{ backgroundColor: layer.label }} aria-hidden="true" />
              <span>{layer.name}</span>
              <span className="demo-layer-track" style={{ backgroundColor: layer.label }} aria-hidden="true" />
            </button>
          </div>
        ))}
      </section>
      </div>
      <AnimatePresence onExitComplete={() => setRevealed(true)}>
        {showWelcome && <WelcomeOverlay onStart={startDemo} />}
      </AnimatePresence>
    </main>
  );
}
