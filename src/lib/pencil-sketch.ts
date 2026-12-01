// Turns a photo into a pencil sketch and draws it onto a canvas stroke by stroke.
const W = 480;
const H = 600;

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((res, rej) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => res(img);
    img.onerror = rej;
    img.src = src;
  });
}

function makeSketch(img: HTMLImageElement) {
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;
  const s = Math.max(W / img.width, H / img.height);
  const dw = img.width * s;
  const dh = img.height * s;
  ctx.filter = "grayscale(1)";
  ctx.drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh);
  const gray = ctx.getImageData(0, 0, W, H);
  ctx.filter = "grayscale(1) invert(1) blur(6px)";
  ctx.drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh);
  const blur = ctx.getImageData(0, 0, W, H);
  ctx.filter = "saturate(1.5) brightness(1.15) blur(2px)";
  ctx.drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh);
  const col = ctx.getImageData(0, 0, W, H);
  const out = ctx.createImageData(W, H);
  for (let i = 0; i < gray.data.length; i += 4) {
    const g = gray.data[i] ?? 0;
    const b = blur.data[i] ?? 0;
    let v = b >= 255 ? 255 : Math.min(255, (g * 255) / (255 - b));
    v = 255 - Math.pow((255 - v) / 255, 0.8) * 255 * 1.15; // deepen lines
    v = Math.max(0, Math.min(255, v + (Math.random() - 0.5) * 14)); // graphite grain
    // coloured pencil: pencil lines tinted by a soft wash of the photo's colours
    for (let c = 0; c < 3; c++) {
      const tint = (col.data[i + c] ?? 255) * 0.45 + 255 * 0.55;
      out.data[i + c] = (v / 255) * tint;
    }
    out.data[i + 3] = 255;
  }
  ctx.filter = "none";
  ctx.putImageData(out, 0, 0);
  return c;
}

export async function drawSketch(canvas: HTMLCanvasElement, src: string, instant: boolean) {
  const sketch = makeSketch(await loadImage(src));
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fbf8f1";
  ctx.fillRect(0, 0, W, H);
  if (instant) {
    ctx.drawImage(sketch, 0, 0);
    return () => {};
  }
  const pattern = ctx.createPattern(sketch, "no-repeat")!;
  ctx.strokeStyle = pattern;
  ctx.lineCap = "round";
  let frame = 0;
  const total = 150;
  let raf = 0;
  const step = () => {
    const t = frame / total;
    const strokes = 40;
    for (let k = 0; k < strokes; k++) {
      ctx.globalAlpha = 0.35 + t * 0.65;
      ctx.lineWidth = 6 + t * 30;
      const x = Math.random() * W;
      const y = Math.random() * H;
      const a = -0.8 + (Math.random() - 0.5) * 0.4;
      const len = 30 + Math.random() * 90;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
      ctx.stroke();
    }
    frame++;
    if (frame < total) raf = requestAnimationFrame(step);
    else {
      ctx.globalAlpha = 1;
      ctx.drawImage(sketch, 0, 0);
    }
  };
  raf = requestAnimationFrame(step);
  return () => cancelAnimationFrame(raf);
}
