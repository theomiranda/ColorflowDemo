export const SYNTHWAVE_COLORS = ["#101014", "#292A46", "#4F527D", "#7174AE", "#9BA1DB", "#BCC0FA"];

type RGB = { r: number; g: number; b: number };
type HSV = { h: number; s: number; v: number };

export function parseHex(value: string) {
  const clean = value.trim().replace(/^#/, "");
  if (/^[0-9a-f]{3}$/i.test(clean)) return "#" + clean.replace(/./g, "$&$&").toUpperCase();
  return /^[0-9a-f]{6}$/i.test(clean) ? "#" + clean.toUpperCase() : null;
}

// Browser versions of the extension's clientRgbToHsv and clientHsvToRgb in js/main.js.
export function toHsv(hex: string): HSV {
  const [r, g, b] = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255);
  const max = Math.max(r, g, b);
  const delta = max - Math.min(r, g, b);
  let h = 0;
  if (delta) {
    if (max === r) h = ((g - b) / delta) % 6;
    else if (max === g) h = (b - r) / delta + 2;
    else h = (r - g) / delta + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return { h, s: max ? delta / max : 0, v: max };
}

function fromRgb({ r, g, b }: RGB) {
  return "#" + [r, g, b].map((value) => Math.round(value).toString(16).padStart(2, "0")).join("").toUpperCase();
}

export function fromHsv({ h, s, v }: HSV) {
  const hue = ((h % 360) + 360) % 360;
  const c = v * s;
  const x = c * (1 - Math.abs((hue / 60) % 2 - 1));
  const m = v - c;
  const [r, g, b] = [[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x]][Math.floor(hue / 60)];
  return fromRgb({ r: (r + m) * 255, g: (g + m) * 255, b: (b + m) * 255 });
}

export async function colorsFromImage(file: File) {
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement("canvas");
    const scale = 64 / Math.max(bitmap.width, bitmap.height);
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");
    if (!context) return [];
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
    const buckets = new Map<number, RGB & { count: number }>();
    for (let i = 0; i < pixels.length; i += 4) {
      if (pixels[i + 3] < 128) continue;
      const [r, g, b] = [pixels[i], pixels[i + 1], pixels[i + 2]];
      const key = ((r >> 5) << 6) | ((g >> 5) << 3) | (b >> 5);
      const bucket = buckets.get(key) ?? { r: 0, g: 0, b: 0, count: 0 };
      bucket.r += r;
      bucket.g += g;
      bucket.b += b;
      bucket.count++;
      buckets.set(key, bucket);
    }
    return [...buckets.values()].sort((a, b) => b.count - a.count).slice(0, 8)
      .map(({ r, g, b, count }) => fromRgb({ r: r / count, g: g / count, b: b / count }));
  } finally {
    bitmap.close();
  }
}
