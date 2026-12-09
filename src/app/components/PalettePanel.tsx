import * as Tabs from "@radix-ui/react-tabs";
import { ChevronDown, Columns3, Grid2X2, Shuffle, Tag } from "lucide-react";
import { useState } from "react";

const PALETTES = [
  { name: "Synthwave", colors: ["#101014", "#292A46", "#4F527D", "#7174AE", "#9BA1DB", "#BCC0FA"] },
  { name: "Nocturne", colors: ["#211728", "#433060", "#6F4C9A", "#A779C2", "#6888BD", "#69AAB0"] },
  { name: "Chromatic Type", colors: ["#FF6B57", "#FFB547", "#F7E56D", "#58C9B9", "#43A7D8", "#6F7CFF", "#B875E8", "#EE6FAD"] },
];

const LABELS = [
  { name: "Red", color: "#E06C75" },
  { name: "Yellow", color: "#EBCB70" },
  { name: "Aqua", color: "#63C5C5" },
  { name: "Pink", color: "#E698BF" },
  { name: "Lavender", color: "#A492F5" },
  { name: "Peach", color: "#F4AD83" },
  { name: "Sea Foam", color: "#67C39A" },
  { name: "Blue", color: "#67AAFF" },
];

interface PalettePanelProps {
  selectedLayer?: string;
  color: string;
  highlighted: boolean;
  onColorChange: (color: string, source: "swatch" | "random") => void;
  onLabelChange: (color: string) => void;
}

export default function PalettePanel({ selectedLayer, color, highlighted, onColorChange, onLabelChange }: PalettePanelProps) {
  const [palette, setPalette] = useState(PALETTES[0].name);
  const [view, setView] = useState<"bands" | "grid">("bands");
  const colors = (PALETTES.find((entry) => entry.name === palette) ?? PALETTES[0]).colors;

  function randomize() {
    const choices = colors.filter((swatch) => swatch !== color);
    onColorChange(choices[Math.floor(Math.random() * choices.length)], "random");
  }

  return (
    <Tabs.Root className="demo-card demo-panel" defaultValue="palette" data-highlight={highlighted}>
      <header className="demo-card-bar demo-panel-bar">
        <span className="demo-panel-title">ColorFlow <span>2.0</span></span>
        <Tabs.List className="demo-mode-switch" aria-label="ColorFlow modes">
          <Tabs.Trigger value="palette"><Grid2X2 size={13} aria-hidden="true" /> Palette</Tabs.Trigger>
          <Tabs.Trigger value="labels"><Tag size={13} aria-hidden="true" /> Labels</Tabs.Trigger>
        </Tabs.List>
      </header>
      <Tabs.Content className="demo-panel-body" value="palette">
        <div className="demo-palette-row">
          <label htmlFor="demo-palette">Palette</label>
          <div className="demo-palette-select">
            <select id="demo-palette" value={palette} onChange={(event) => setPalette(event.target.value)}>
              {PALETTES.map((entry) => <option key={entry.name}>{entry.name}</option>)}
            </select>
            <ChevronDown size={13} aria-hidden="true" />
          </div>
          <div className="demo-palette-preview" aria-hidden="true">
            {colors.map((swatch) => <i key={swatch} style={{ background: swatch }} />)}
          </div>
        </div>
        <div className="demo-panel-heading">
          <div><span>Layer Flow</span><h2>Palette colors</h2></div>
          <div className="demo-view-switch" role="group" aria-label="Palette view">
            <button className="demo-icon" type="button" aria-label="Grid view" aria-pressed={view === "grid"} onClick={() => setView("grid")}><Grid2X2 size={15} aria-hidden="true" /></button>
            <button className="demo-icon" type="button" aria-label="Full palette view" aria-pressed={view === "bands"} onClick={() => setView("bands")}><Columns3 size={15} aria-hidden="true" /></button>
          </div>
        </div>
        <div className="demo-swatches" data-view={view}>
          {colors.map((swatch) => (
            <button
              key={swatch}
              className="demo-swatch"
              type="button"
              aria-label={`Apply ${swatch}`}
              aria-pressed={color === swatch}
              title={swatch}
              onClick={() => onColorChange(swatch, "swatch")}
              style={{ backgroundColor: swatch }}
            />
          ))}
        </div>
        <div className="demo-panel-footer">
          <output className="demo-hex" aria-label="Current color">
            <i style={{backgroundColor: color}} aria-hidden="true" /> {color}
          </output>
          <button className="demo-tool" type="button" onClick={randomize}><Shuffle size={15} aria-hidden="true" /> Random</button>
        </div>
      </Tabs.Content>
      <Tabs.Content className="demo-panel-body demo-labels" value="labels">
        <div className="demo-panel-heading">
          <div><span>Label Flow</span><h2>Layer labels</h2></div>
        </div>
        <div className="demo-swatches" data-view="grid">
          {LABELS.map(({ name, color: label }) => (
            <button key={name} className="demo-swatch" type="button" aria-label={`Apply ${name} label`} title={name} disabled={!selectedLayer} style={{backgroundColor: label}} onClick={() => onLabelChange(label)} />
          ))}
        </div>
        <p className="demo-label-target">{selectedLayer ?? "Select a layer to apply a label."}</p>
      </Tabs.Content>
    </Tabs.Root>
  );
}
