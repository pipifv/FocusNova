// Procedural noise texture generator using Canvas 2D
export function generateNoiseTexture(
  size: number = 256,
  baseColor: string,
  scale: number = 8,
): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  const imageData = ctx.createImageData(size, size);
  const data = imageData.data;
  const base = hexToRgb(baseColor);

  // Hash-based gradient grid for tiling noise
  const grad = (ix: number, iy: number): number => {
    // Simple hash function that wraps at gridSize
    const x = ((ix % scale) + scale) % scale;
    const y = ((iy % scale) + scale) % scale;
    let h = (x * 374761393 + y * 668265263) ^ 0x9e3779b9;
    h = ((h ^ (h >> 13)) * 1274126177) >>> 0;
    h = h ^ (h >> 16);
    return (h & 0x7fffffff) / 0x7fffffff; // [0, 1)
  };

  const fade = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
  const lerp = (a: number, b: number, t: number) => a + t * (b - a);

  function noise(px: number, py: number): number {
    const cellW = size / scale;
    const gx = px / cellW;
    const gy = py / cellW;
    const x0 = Math.floor(gx);
    const y0 = Math.floor(gy);
    const x1 = x0 + 1;
    const y1 = y0 + 1;
    const sx = fade(gx - x0);
    const sy = fade(gy - y0);
    const n0 = lerp(grad(x0, y0), grad(x1, y0), sx);
    const n1 = lerp(grad(x0, y1), grad(x1, y1), sx);
    return lerp(n0, n1, sy);
  }

  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const idx = (py * size + px) * 4;
      // Multi-octave noise (all coordinates within safe range via hash wrapping)
      let n = 0;
      n += noise(px, py) * 0.5;
      n += noise(px * 2, py * 2) * 0.25;
      n += noise(px * 4, py * 4) * 0.125;
      n = Math.max(0, Math.min(1, n));

      data[idx] = base.r * (0.7 + n * 0.3);
      data[idx + 1] = base.g * (0.7 + n * 0.3);
      data[idx + 2] = base.b * (0.7 + n * 0.3);
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(imageData, 0, 0);
  return canvas;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return { r: 128, g: 128, b: 128 };
  return {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16),
  };
}
