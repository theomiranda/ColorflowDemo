import { Eye, EyeOff, RotateCcw } from "lucide-react";
import { useRef, useState, type PointerEvent } from "react";
import Onboarding, { type OnboardingStep } from "./Onboarding";
import PalettePanel from "./PalettePanel";
import WelcomeOverlay from "./WelcomeOverlay";

const FRAME_WIDTH = 600;
const FRAME_HEIGHT = 400;

const INITIAL_LAYERS = [
  { id: "1", name: "Shape Layer 1", fill: "#B875E8", label: "#A492F5", visible: true, x: 105, y: 78, width: 160, height: 160, rotation: -9 },
  { id: "2", name: "Shape Layer 2", fill: "#6F7CFF", label: "#67AAFF", visible: true, x: 337, y: 136, width: 146, height: 146, rotation: 11 },
  { id: "3", name: "Shape Layer 3", fill: "#58C9B9", label: "#67C39A", visible: true, x: 185, y: 267, width: 177, height: 74, rotation: -4 },
];

export default function AfterEffectsLayout() {
  const [layers, setLayers] = useState(INITIAL_LAYERS);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [background, setBackground] = useState("#19191F");
  const [showWelcome, setShowWelcome] = useState(true);
  const [step, setStep] = useState<OnboardingStep | null>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: string; clientX: number; clientY: number; x: number; y: number; moved: boolean }>();
  const skipPointerClick = useRef(false);
  const selected = layers.find((layer) => layer.id === selectedId);

  function startDemo() {
    setSelectedId(null);
    setStep(0);
    setShowWelcome(false);
  }

  function selectLayer(id: string) {
    setSelectedId(id);
    setStep((current) => current === 0 ? 1 : current);
  }

  function deselect() {
    setSelectedId(null);
    setStep((current) => current === 3 ? 4 : current);
  }

  function applyColor(color: string, source: "swatch" | "random") {
    if (selected) {
      setLayers((current) => current.map((layer) => layer.id === selected.id ? { ...layer, fill: color } : layer));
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

  function applyLabel(color: string) {
    if (!selected) return;
    setLayers((current) => current.map((layer) => layer.id === selected.id ? { ...layer, label: color } : layer));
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

  if (showWelcome) return <WelcomeOverlay onStart={startDemo} />;

  return (
    <main className="demo">
      <header className="demo-header">
        <a className="demo-brand" href="https://aescripts.com/colorflow/" target="_blank" rel="noreferrer">
          <strong>ColorFlow</strong><span>2.0</span>
        </a>
        {step === null && (
          <button className="demo-tool" type="button" onClick={startDemo}>
            <RotateCcw size={15} aria-hidden="true" /> Tutorial
          </button>
        )}
      </header>
      {step !== null && <Onboarding step={step} onSkip={() => setStep(null)} />}
      <div className="demo-workspace">
        <section className="demo-card demo-composition" aria-labelledby="demo-composition-title" data-highlight={step === 0 || step === 3}>
          <div className="demo-card-bar">
            <h2 id="demo-composition-title">Composition</h2>
            <button className="demo-tool" type="button" onClick={deselect}>Deselect layers</button>
          </div>
          <div className="demo-stage">
            <div className="demo-canvas" ref={frameRef} style={{ backgroundColor: background }} data-testid="composition">
              <button className="demo-background" type="button" aria-label="Deselect layers on canvas" onClick={deselect} tabIndex={-1} />
              {layers.slice().reverse().filter((layer) => layer.visible).map((layer) => (
                <button
                  key={layer.id}
                  className="demo-shape"
                  type="button"
                  aria-label={`Select ${layer.name}`}
                  aria-pressed={selectedId === layer.id}
                  onClick={(event) => {
                    if (event.detail === 0 || !skipPointerClick.current) selectLayer(layer.id);
                  }}
                  onPointerDown={(event) => beginDrag(event, layer)}
                  onPointerMove={(event) => moveDrag(event, layer)}
                  onPointerUp={endDrag}
                  onPointerCancel={endDrag}
                  style={{
                    backgroundColor: layer.fill,
                    left: `${layer.x / FRAME_WIDTH * 100}%`,
                    top: `${layer.y / FRAME_HEIGHT * 100}%`,
                    width: `${layer.width / FRAME_WIDTH * 100}%`,
                    height: `${layer.height / FRAME_HEIGHT * 100}%`,
                    transform: `rotate(${layer.rotation}deg)`,
                  }}
                />
              ))}
            </div>
          </div>
        </section>
        <PalettePanel
          selectedLayer={selected?.name}
          color={selected?.fill ?? background}
          highlighted={step === 1 || step === 2 || step === 4}
          onColorChange={applyColor}
          onLabelChange={applyLabel}
        />
      </div>
      <section className="demo-card demo-timeline" aria-labelledby="demo-timeline-title">
        <header className="demo-card-bar">
          <h2 id="demo-timeline-title">Timeline</h2>
          <span className="demo-timecode">0:00:00:00</span>
        </header>
        {layers.map((layer) => (
          <div className="demo-layer" data-selected={selectedId === layer.id} key={layer.id}>
            <button className="demo-icon" type="button" aria-label={`${layer.visible ? "Hide" : "Show"} ${layer.name}`} onClick={() => toggleVisibility(layer.id)}>
              {layer.visible ? <Eye size={14} aria-hidden="true" /> : <EyeOff size={14} aria-hidden="true" />}
            </button>
            <button className="demo-layer-select" type="button" aria-pressed={selectedId === layer.id} onClick={() => selectLayer(layer.id)}>
              <span className="demo-layer-dot" style={{ backgroundColor: layer.label }} aria-hidden="true" />
              <span>{layer.name}</span>
              <span className="demo-layer-track" style={{ backgroundColor: layer.label }} aria-hidden="true" />
            </button>
          </div>
        ))}
      </section>
    </main>
  );
}
