import * as Dialog from "@radix-ui/react-dialog";
import * as Select from "@radix-ui/react-select";
import * as Tabs from "@radix-ui/react-tabs";
import {
  ArrowRightLeft, Check, ChevronDown, Columns3, Copy, Download, Eye, Folder,
  Grid2X2, ListFilter, PencilLine, PieChart, Plus, Search, Settings, Shuffle, Tag, Trash2, X,
} from "lucide-react";
import { useRef, useState, type ChangeEvent, type MouseEvent } from "react";
import { GuidePointer, type OnboardingStep } from "./Onboarding";
import { colorsFromImage, fromHsv, parseHex, toHsv } from "./paletteColors";

const PALETTES = [
  { id: "nocturne", name: "Nocturne", colors: ["#211728", "#433060", "#6F4C9A", "#A779C2", "#6888BD", "#69AAB0"] },
  { id: "synthwave", name: "Synthwave", colors: ["#101014", "#292A46", "#4F527D", "#7174AE", "#9BA1DB", "#BCC0FA"] },
  { id: "chromatic", name: "Chromatic Type", colors: ["#FF6B57", "#FFB547", "#F7E56D", "#58C9B9", "#43A7D8", "#6F7CFF", "#B875E8", "#EE6FAD"] },
];

const LABELS = [
  ["Red", "#B44B4B"], ["Orange", "#D08B42"], ["Yellow", "#D6C54B"], ["Green", "#6FAE52"],
  ["Sea Foam", "#4DA17B"], ["Aqua", "#4A9E9B"], ["Cyan", "#4A87AD"], ["Blue", "#536DB5"],
  ["Lavender", "#6C5CB5"], ["Purple", "#8B59AD"], ["Pink", "#B05491"], ["Rose", "#B25369"],
  ["Brown", "#8D6B52"], ["Gray", "#838383"], ["Charcoal", "#5A5A5A"], ["Silver", "#AFAFAF"],
];

const MAX_SWATCHES = 24;
const HARMONIES = [
  { name: "Complementary", offsets: [180] },
  { name: "Analogous", offsets: [-30, 30] },
  { name: "Triadic", offsets: [120, 240] },
  { name: "Tetradic", offsets: [60, 180, 240] },
];

type PanelDialog = "New palette" | "Rename palette" | "Delete palette" | "Import colors" | "Palette folder"
  | "Pick color" | "Add color" | "Color Harmonies" | "Extract colors" | "ColorFlow settings";
export type LabelAction = "organize" | "solo" | "invert";
export type LabelGesture = "apply" | "select" | "shy";
export type ColorSource = "swatch" | "random" | "input";
type PaletteView = "bands" | "grid";

interface PalettePanelProps {
  hasSelection: boolean;
  color: string;
  step: OnboardingStep | null;
  tutorialRun: number;
  sceneColors: string[];
  solo: boolean;
  onTutorial: () => void;
  onColorChange: (color: string, source: ColorSource, stroke?: boolean) => void;
  onSwap: () => void;
  onLabelChange: (color: string, gesture: LabelGesture) => void;
  onLabelAction: (action: LabelAction) => void;
}

function SwatchDots({ colors }: { colors: string[] }) {
  return (
    <span className="demo-palette-preview" aria-hidden="true">
      {colors.slice(0, 6).map((value) => <i key={value} style={{ backgroundColor: value }} />)}
    </span>
  );
}

function ViewSwitch({ view, onChange, kind }: { view: PaletteView; onChange: (view: PaletteView) => void; kind: string }) {
  return (
    <div className="demo-view-switch" role="group" aria-label={kind + " view"}>
      <button className="demo-icon" type="button" title="Grid view" aria-label="Grid view" aria-pressed={view === "grid"} onClick={() => onChange("grid")}><Grid2X2 size={12} aria-hidden="true" /></button>
      <button className="demo-icon" type="button" title={"Full " + kind.toLowerCase() + " view"} aria-label={"Full " + kind.toLowerCase() + " view"} aria-pressed={view === "bands"} onClick={() => onChange("bands")}><Columns3 size={12} aria-hidden="true" /></button>
    </div>
  );
}

export default function PalettePanel({
  hasSelection, color, step, tutorialRun, sceneColors, solo, onTutorial, onColorChange, onSwap, onLabelChange, onLabelAction,
}: PalettePanelProps) {
  const [palettes, setPalettes] = useState(PALETTES);
  const [active, setActive] = useState("synthwave");
  const [view, setView] = useState<PaletteView>("bands");
  const [labelView, setLabelView] = useState<PaletteView>("grid");
  const [dialog, setDialog] = useState<PanelDialog | null>(null);
  const [input, setInput] = useState("");
  const [hex, setHex] = useState<string | null>(null);
  const [variants, setVariants] = useState<string[]>([]);
  const [extracted, setExtracted] = useState<string[]>([]);
  const [feedback, setFeedback] = useState("");
  const [copied, setCopied] = useState<string | null>(null);
  const [sortOrder, setSortOrder] = useState<"none" | "asc" | "desc">("none");
  const dialogTrigger = useRef<HTMLElement | null>(null);
  const imageRequest = useRef(0);
  const activePalette = palettes.find((entry) => entry.id === active) ?? palettes[0];
  const colors = activePalette.colors;
  const normalized = parseHex(hex ?? color);

  function updateColors(next: string[]) {
    const unique = [...new Set(next)].slice(0, MAX_SWATCHES);
    setPalettes((current) => current.map((entry) => entry.id === activePalette.id ? { ...entry, colors: unique } : entry));
  }

  function applyInput() {
    if (normalized) onColorChange(normalized, "input");
    setHex(null);
  }

  function randomize(event: MouseEvent<HTMLButtonElement>) {
    const choices = colors.filter((swatch) => swatch !== color);
    if (choices.length) onColorChange(choices[Math.floor(Math.random() * choices.length)], "random", event.shiftKey);
  }

  function openDialog(next: PanelDialog) {
    dialogTrigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    imageRequest.current++;
    setInput(next === "Rename palette" ? activePalette.name : next === "Pick color" || next === "Add color" ? color : "");
    setFeedback("");
    setVariants([]);
    setExtracted(sceneColors);
    setDialog(next);
  }

  function saveName() {
    const name = input.trim();
    if (!name) return;
    if (dialog === "New palette") {
      const id = crypto.randomUUID();
      setPalettes((current) => [...current, { id, name, colors: [color] }]);
      setActive(id);
    } else {
      setPalettes((current) => current.map((entry) => entry.id === activePalette.id ? { ...entry, name } : entry));
    }
    setDialog(null);
  }

  function deletePalette() {
    const remaining = palettes.filter((entry) => entry.id !== activePalette.id);
    if (!remaining.length) return;
    setPalettes(remaining);
    setActive(remaining[0].id);
    setDialog(null);
  }

  function importColors(value: string) {
    const matches = value.match(/(?:^|[^a-z0-9])(?:#[0-9a-f]{6}|#[0-9a-f]{3}|[0-9a-f]{6})(?![0-9a-z])/gi) ?? [];
    const swatches = [...new Set(matches.map((match) => parseHex(match.replace(/^[^#a-f0-9]+/i, ""))).filter((match): match is string => Boolean(match)))];
    if (!swatches.length) {
      setFeedback("No hex colors found.");
      return;
    }
    updateColors([...colors, ...swatches]);
    setDialog(null);
  }

  async function readPalette(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      setInput(await file.text());
      setFeedback("");
    } catch {
      setFeedback("This file could not be read.");
    }
  }

  async function readImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const request = ++imageRequest.current;
    setFeedback("Reading image…");
    try {
      const found = await colorsFromImage(file);
      if (imageRequest.current !== request) return;
      setExtracted(found);
      setFeedback(found.length ? "" : "No opaque colors found in the image.");
    } catch {
      if (imageRequest.current === request) setFeedback("This image could not be read.");
    }
  }

  function downloadPalette() {
    const url = URL.createObjectURL(new Blob([JSON.stringify({ name: activePalette.name, colors }, null, 2)], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = activePalette.name.replace(/[\\/:*?"<>|]/g, "-") + ".json";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function sortColors() {
    const order = sortOrder === "asc" ? "desc" : "asc";
    updateColors(colors.slice().sort((a, b) => (toHsv(a).h - toHsv(b).h) * (order === "asc" ? 1 : -1)));
    setSortOrder(order);
  }

  async function copySwatch(swatch: string) {
    try {
      await navigator.clipboard.writeText(swatch);
      setCopied(swatch);
    } catch {
      setHex(swatch);
    }
  }

  const base = toHsv(color);
  const groups = [
    ...HARMONIES.map(({ name, offsets }) => ({ name, colors: [...new Set(offsets.map((offset) => fromHsv({ ...base, h: base.h + offset })))] })),
    { name: "Shades & tints", colors: [fromHsv({ ...base, v: base.v * 0.65 }), fromHsv({ ...base, s: base.s * 0.65, v: (base.v + 1) / 2 })] },
  ];

  return (
    <Tabs.Root key={tutorialRun} className="demo-card demo-panel" defaultValue="palette" data-highlight={step === 1 || step === 2 || step === 4}>
      <header className="demo-card-bar demo-panel-bar">
        <span className="demo-panel-title">ColorFlow <span>2</span></span>
        <Tabs.List className="demo-mode-switch" aria-label="ColorFlow modes">
          <Tabs.Trigger value="palette"><Grid2X2 size={12} aria-hidden="true" /> Palette</Tabs.Trigger>
          <Tabs.Trigger value="labels"><Tag size={12} aria-hidden="true" /> Labels</Tabs.Trigger>
          <span className="demo-mode-slider" aria-hidden="true" />
        </Tabs.List>
        <button className="demo-icon demo-settings" type="button" title="ColorFlow settings" aria-label="ColorFlow settings" onClick={() => openDialog("ColorFlow settings")}><Settings size={14} aria-hidden="true" /></button>
      </header>
      <Tabs.Content className="demo-panel-body" value="palette">
        <div className="demo-palette-row">
          <div className="demo-palette-context">
            <span>Palette</span>
            <Select.Root value={activePalette.id} onValueChange={setActive}>
              <Select.Trigger className="demo-palette-select" aria-label="Active palette">
                <strong>{activePalette.name}</strong><SwatchDots colors={colors} /><Select.Icon><ChevronDown size={12} aria-hidden="true" /></Select.Icon>
              </Select.Trigger>
              <Select.Portal>
                <Select.Content className="demo-palette-menu" position="popper" sideOffset={4}>
                  <Select.Viewport>
                    {palettes.map((entry) => (
                      <Select.Item key={entry.id} className="demo-palette-option" value={entry.id}>
                        <Select.ItemText>{entry.name}</Select.ItemText><SwatchDots colors={entry.colors} />
                      </Select.Item>
                    ))}
                  </Select.Viewport>
                </Select.Content>
              </Select.Portal>
            </Select.Root>
          </div>
          <div className="demo-panel-actions" role="group" aria-label="Palette actions">
            <button className="demo-icon" type="button" title="New palette" aria-label="New palette" onClick={() => openDialog("New palette")}><Plus size={14} aria-hidden="true" /></button>
            <button className="demo-icon" type="button" title="Rename palette" aria-label="Rename palette" onClick={() => openDialog("Rename palette")}><PencilLine size={13} aria-hidden="true" /></button>
            <span className="demo-panel-divider" aria-hidden="true" />
            <button className="demo-icon" type="button" title="Import colors" aria-label="Import colors" onClick={() => openDialog("Import colors")}><Download size={13} aria-hidden="true" /></button>
            <button className="demo-icon" type="button" title="Open palette folder" aria-label="Open palette folder" onClick={() => openDialog("Palette folder")}><Folder size={13} aria-hidden="true" /></button>
            <button className="demo-icon demo-delete" type="button" title="Delete palette" aria-label="Delete palette" disabled={palettes.length === 1} onClick={() => openDialog("Delete palette")}><Trash2 size={13} aria-hidden="true" /></button>
          </div>
        </div>
        <div className="demo-panel-content">
          <div className="demo-panel-heading">
            <div><span>Layer Flow</span><h2>Palette colors</h2></div>
            <div className="demo-panel-heading-actions">
              <p><kbd>Click</kbd> fill <kbd>Shift</kbd> stroke</p>
              <ViewSwitch view={view} onChange={setView} kind="Palette" />
            </div>
          </div>
          <div className="demo-swatches" data-view={view} data-guide={step === 1 || step === 4}>
            {colors.map((swatch, index) => (
              <div key={swatch} className="demo-swatch" style={{ backgroundColor: swatch }} data-current={color === swatch}
                onMouseLeave={() => setCopied((current) => current === swatch ? null : current)}>
                <button className="demo-swatch-apply" type="button" aria-label={"Apply " + swatch} aria-pressed={color === swatch}
                  onClick={(event) => onColorChange(swatch, "swatch", event.shiftKey)}>{(step === 1 || step === 4) && index === Math.min(2, colors.length - 1) && <GuidePointer />}</button>
                <span className="demo-swatch-readout"><code>{swatch}</code>
                  {view === "bands" && <button className="demo-swatch-copy" type="button" title={"Copy " + swatch} aria-label={(copied === swatch ? "Copied " : "Copy ") + swatch} onClick={() => copySwatch(swatch)}>
                    {copied === swatch ? <Check size={11} aria-hidden="true" /> : <Copy size={11} aria-hidden="true" />}
                  </button>}
                </span>
              </div>
            ))}
            <button className="demo-add-swatch" type="button" aria-label="Add color" title="Add color" disabled={colors.length >= MAX_SWATCHES} onClick={() => openDialog("Add color")}><Plus size={14} aria-hidden="true" /></button>
          </div>
        </div>
        <footer className="demo-panel-footer">
          <label className="demo-hex"><i style={{ backgroundColor: normalized ?? color }} aria-hidden="true" />
            <input aria-label="Hex color" maxLength={7} value={hex ?? color} spellCheck={false} onChange={(event) => setHex(event.target.value)}
              onBlur={() => setHex(null)} onKeyDown={(event) => { if (event.key === "Enter") applyInput(); if (event.key === "Escape") setHex(null); }} />
          </label>
          <div className="demo-panel-actions" role="group" aria-label="Color tools">
            <button className="demo-tool" type="button" title="Randomize colors (Shift: stroke)" data-guide={step === 2} onClick={randomize}><Shuffle size={13} aria-hidden="true" /> Random{step === 2 && <GuidePointer />}</button>
            <button className="demo-tool" type="button" title="Pick color" onClick={() => openDialog("Pick color")}>Pick</button>
            <button className="demo-tool" type="button" title="Extract colors" onClick={() => openDialog("Extract colors")}><Search size={13} aria-hidden="true" /> Extract</button>
            <span className="demo-panel-divider" aria-hidden="true" />
            <button className="demo-icon" type="button" title="Color harmonies, shades and tints" aria-label="Color harmonies, shades and tints" onClick={() => openDialog("Color Harmonies")}><PieChart size={14} aria-hidden="true" /></button>
            <button className="demo-icon" type="button" title="Swap fill and stroke" aria-label="Swap fill and stroke" disabled={!hasSelection} onClick={onSwap}><ArrowRightLeft size={13} aria-hidden="true" /></button>
            <button className="demo-icon" type="button" title="Sort palette by hue" aria-label="Sort palette by hue" onClick={sortColors}><ListFilter size={14} aria-hidden="true" /></button>
          </div>
        </footer>
      </Tabs.Content>
      <Tabs.Content className="demo-panel-body" value="labels">
        <div className="demo-panel-content">
          <div className="demo-panel-heading">
            <div><span>Label Flow</span><h2>Layer labels</h2></div>
            <div className="demo-panel-heading-actions">
              <p><kbd>Click</kbd> apply <kbd>Ctrl</kbd> select <kbd>Shift</kbd> shy</p>
              <ViewSwitch view={labelView} onChange={setLabelView} kind="Label" />
            </div>
          </div>
          <div className="demo-swatches demo-labels" data-view={labelView}>
            {LABELS.map(([name, label]) => (
              <button key={name} className="demo-label-swatch" type="button" aria-label={"Apply " + name + " label"} title={name} style={{ backgroundColor: label }}
                onClick={(event) => onLabelChange(label, event.ctrlKey || event.metaKey ? "select" : event.shiftKey ? "shy" : "apply")}><span>{name}</span></button>
            ))}
          </div>
        </div>
        <footer className="demo-panel-footer">
          <span className="demo-toolbar-caption">Layer actions</span>
          <div className="demo-panel-actions">
            <button className="demo-tool" type="button" onClick={() => onLabelAction("organize")}><Grid2X2 size={13} aria-hidden="true" /> Organize</button>
            <button className="demo-tool" type="button" aria-pressed={solo} onClick={() => onLabelAction("solo")}><Eye size={13} aria-hidden="true" /> Solo</button>
            <button className="demo-tool" type="button" onClick={() => onLabelAction("invert")}><ArrowRightLeft size={13} aria-hidden="true" /> Invert</button>
          </div>
        </footer>
      </Tabs.Content>
      <Dialog.Root open={dialog !== null} onOpenChange={(isOpen) => { if (!isOpen) setDialog(null); }}>
        <Dialog.Portal>
          <Dialog.Overlay className="demo-dialog-backdrop" />
          <Dialog.Content className="demo-dialog" aria-describedby={undefined}
            onCloseAutoFocus={(event) => { event.preventDefault(); dialogTrigger.current?.focus(); }}>
            <header><Dialog.Title>{dialog}</Dialog.Title><Dialog.Close className="demo-icon" type="button" aria-label="Close"><X size={16} /></Dialog.Close></header>
            {(dialog === "New palette" || dialog === "Rename palette") && (
              <form onSubmit={(event) => { event.preventDefault(); saveName(); }}>
                <label>Palette name<input value={input} maxLength={36} onChange={(event) => setInput(event.target.value)} required /></label>
                <button className="demo-dialog-primary" type="submit">{dialog === "New palette" ? "Create palette" : "Rename palette"}</button>
              </form>
            )}
            {dialog === "Delete palette" && <div><p>Remove {activePalette.name} from this demo?</p><button className="demo-dialog-primary" type="button" onClick={deletePalette}>Delete palette</button></div>}
            {dialog === "Import colors" && (
              <form onSubmit={(event) => { event.preventDefault(); importColors(input); }}>
                <label>Palette file<input type="file" accept=".json,.css,.csv,.txt" onChange={readPalette} /></label>
                <label>Hex colors<textarea value={input} placeholder="#211728, #433060" onChange={(event) => setInput(event.target.value)} /></label>
                <button className="demo-dialog-primary" type="submit">Import colors</button>
              </form>
            )}
            {dialog === "Palette folder" && (
              <div className="demo-dialog-palettes">
                {palettes.map((entry) => <button className="demo-tool" type="button" key={entry.id} onClick={() => { setActive(entry.id); setDialog(null); }}>{entry.name}<SwatchDots colors={entry.colors} /></button>)}
                <button className="demo-dialog-primary" type="button" onClick={downloadPalette}>Download {activePalette.name}</button>
              </div>
            )}
            {(dialog === "Pick color" || dialog === "Add color") && (
              <form onSubmit={(event) => {
                event.preventDefault();
                const next = parseHex(input);
                if (!next) return;
                if (dialog === "Add color") updateColors([...colors, next]);
                else onColorChange(next, "input");
                setDialog(null);
              }}>
                <label>Color picker<input type="color" value={parseHex(input) ?? "#000000"} onChange={(event) => setInput(event.target.value.toUpperCase())} /></label>
                <label>Hex color<input value={input} maxLength={7} onChange={(event) => setInput(event.target.value)} /></label>
                <button className="demo-dialog-primary" type="submit" disabled={!parseHex(input)}>{dialog === "Add color" ? "Add color" : "Apply color"}</button>
              </form>
            )}
            {dialog === "Color Harmonies" && (
              <div className="demo-harmonies">
                <p>Base color <strong>{color}</strong></p>
                {groups.map((group) => <div key={group.name}><span>{group.name}</span><div className="demo-dialog-swatches">
                  {group.colors.map((swatch) => <button key={swatch} type="button" style={{ backgroundColor: swatch }} aria-label={group.name + " " + swatch}
                    aria-pressed={variants.includes(swatch)} title={swatch} onClick={() => setVariants((values) => values.includes(swatch) ? values.filter((value) => value !== swatch) : [...values, swatch])} />)}
                </div></div>)}
                <button className="demo-dialog-primary" type="button" disabled={!variants.length || colors.length >= MAX_SWATCHES}
                  onClick={() => { updateColors([...colors, ...variants]); setDialog(null); }}>Add selected</button>
              </div>
            )}
            {dialog === "Extract colors" && (
              <div>
                <p>Use colors from the current composition or choose an image.</p>
                <label>Reference image<input type="file" accept="image/*" onChange={readImage} /></label>
                <div className="demo-dialog-swatches" aria-label="Extracted colors">{extracted.map((swatch) => <i key={swatch} title={swatch} style={{ backgroundColor: swatch }} />)}</div>
                <button className="demo-dialog-primary" type="button" disabled={!extracted.length || colors.length >= MAX_SWATCHES}
                  onClick={() => { updateColors([...colors, ...extracted]); setDialog(null); }}>Add to palette</button>
              </div>
            )}
            {dialog === "ColorFlow settings" && <div><ViewSwitch view={view} onChange={setView} kind="Palette" /><button className="demo-dialog-primary" type="button" onClick={() => { setDialog(null); onTutorial(); }}>Restart walkthrough</button></div>}
            {feedback && <p role="status" className="demo-dialog-feedback">{feedback}</p>}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </Tabs.Root>
  );
}
