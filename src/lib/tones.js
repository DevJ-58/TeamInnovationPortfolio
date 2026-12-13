// Prépare une photo de membre dans le navigateur, comme celles du site :
// recadrage 4:5 (640 × 800), niveaux étirés, puis deux tons en aplat
// — « n » : ardoise → pierre, « a » : ardoise → violet clair.
const W = 640; const H = 800;
const ARDOISE = [28, 36, 48];
const TONES = { n: [233, 234, 230], a: [165, 145, 255] };

export const loadImage = (file) => new Promise((ok, ko) => {
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.onload = () => ok(img);
  img.onerror = () => ko(new Error('image'));
  img.src = url;
});

/** Dessine l'image recadrée : `y` de 0 (haut) à 1 (bas), `zoom` ≥ 1. Renvoie le canevas en gris. */
export function frame(img, { y = 0.25, zoom = 1 } = {}) {
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d', { willReadFrequently: true });
  const s = Math.max(W / img.naturalWidth, H / img.naturalHeight) * zoom;
  const dw = img.naturalWidth * s; const dh = img.naturalHeight * s;
  x.drawImage(img, (W - dw) / 2, (H - dh) * y, dw, dh);
  return c;
}

/** Applique un ton au canevas recadré et renvoie un nouveau canevas. */
export function tone(src, which) {
  const d = src.getContext('2d').getImageData(0, 0, W, H).data;
  const lum = new Float32Array(W * H);
  const hist = new Uint32Array(256);
  for (let i = 0, p = 0; p < lum.length; i += 4, p++) {
    const l = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    lum[p] = l; hist[l | 0]++;
  }
  // niveaux : 1 % le plus sombre → ardoise, 1 % le plus clair → teinte
  const cut = lum.length * 0.01; let lo = 0; let hi = 255;
  for (let a = 0; lo < 255 && (a += hist[lo]) < cut; lo++);
  for (let a = 0; hi > 0 && (a += hist[hi]) < cut; hi--);
  const span = Math.max(1, hi - lo);
  const to = TONES[which];
  const out = new ImageData(W, H);
  for (let i = 0, p = 0; p < lum.length; i += 4, p++) {
    const t = Math.min(1, Math.max(0, (lum[p] - lo) / span));
    out.data[i] = ARDOISE[0] + (to[0] - ARDOISE[0]) * t;
    out.data[i + 1] = ARDOISE[1] + (to[1] - ARDOISE[1]) * t;
    out.data[i + 2] = ARDOISE[2] + (to[2] - ARDOISE[2]) * t;
    out.data[i + 3] = 255;
  }
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  c.getContext('2d').putImageData(out, 0, 0);
  return c;
}

/** Canevas → base64 (WebP si le navigateur sait le produire, sinon JPEG). */
export async function encode(c) {
  const blob = (await new Promise((r) => c.toBlob(r, 'image/webp', 0.84)));
  const b = blob && blob.type === 'image/webp' ? blob : await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.86));
  const buf = new Uint8Array(await b.arrayBuffer());
  let s = ''; for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode(...buf.subarray(i, i + 0x8000));
  return btoa(s);
}
