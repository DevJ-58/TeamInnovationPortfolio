// Espace privé des membres : tout ce qui est secret reste ici, côté serveur.
// Les combinaisons, chemins et mots de passe ne sont jamais envoyés au navigateur :
// ils vivent dans les variables d'environnement Vercel, sous forme d'empreintes.
import { createHash, createHmac, scryptSync, timingSafeEqual, randomBytes } from 'node:crypto';

export const MEMBERS = ['mickael', 'frejus', 'david', 'jemima', 'samuela'];

const KNOCK_TTL = 5 * 60;        // 5 min pour se connecter après la combinaison
const SESSION_TTL = 8 * 60 * 60; // 8 h d'atelier
const MAX_TRIES = 5;             // essais de mot de passe par combinaison

const json = (v) => { try { return JSON.parse(v || '{}'); } catch { return {}; } };
const env = () => ({
  keys: json(process.env.SPACE_KEYS),           // { id: sha256(combinaison) }
  paths: json(process.env.SPACE_PATHS),         // { id: sha256(chemin) }
  passwords: json(process.env.MEMBER_PASSWORDS),// { id: "sel:empreinte scrypt" }
  secret: process.env.SESSION_SECRET || '',
});

export const ready = () => {
  const e = env();
  return e.secret.length >= 32 && Object.keys(e.passwords).length > 0;
};

const sha = (s) => createHash('sha256').update(s).digest('hex');
const same = (a, b) => {
  const x = Buffer.from(String(a)); const y = Buffer.from(String(b));
  return x.length === y.length && timingSafeEqual(x, y);
};
const now = () => Math.floor(Date.now() / 1000);
export const pause = (ms) => new Promise((r) => setTimeout(r, ms));

// --- combinaison (clavier) ou chemin (mobile) -----------------------------
export const normKeys = (s) => String(s || '').toLowerCase().replace(/[^a-z]/g, '').slice(0, 40);
export const normPath = (s) => String(s || '').replace(/[^1-9]/g, '').slice(0, 24);

export function knockMatches(id, kind, value) {
  const e = env();
  const table = kind === 'path' ? e.paths : e.keys;
  const v = kind === 'path' ? normPath(value) : normKeys(value);
  if (!MEMBERS.includes(id) || !table[id] || v.length < 3) {
    same(sha('x'), sha('y')); // même travail dans tous les cas
    return false;
  }
  return same(sha(v), table[id]);
}

// --- mot de passe -----------------------------------------------------------
export function hashPassword(pw) {
  const salt = randomBytes(16).toString('hex');
  return `${salt}:${scryptSync(pw, salt, 64).toString('hex')}`;
}
export function passwordMatches(id, pw) {
  const stored = env().passwords[id] || `${'0'.repeat(32)}:${'0'.repeat(128)}`;
  const [salt, hash] = stored.split(':');
  const got = scryptSync(String(pw || '').slice(0, 200), salt, 64).toString('hex');
  return same(got, hash) && Boolean(env().passwords[id]);
}

// --- jetons signés (cookies) ----------------------------------------------
const sign = (body) => createHmac('sha256', env().secret).update(body).digest('base64url');
export function token(kind, id, extra = {}) {
  const ttl = kind === 's' ? SESSION_TTL : KNOCK_TTL;
  const body = Buffer.from(JSON.stringify({ k: kind, id, exp: now() + ttl, ...extra })).toString('base64url');
  return `${body}.${sign(body)}`;
}
export function readToken(raw, kind) {
  if (!raw || !env().secret) return null;
  const [body, mac] = raw.split('.');
  if (!body || !mac || !same(sign(body), mac)) return null;
  const t = json(Buffer.from(body, 'base64url').toString());
  if (t.k !== kind || !MEMBERS.includes(t.id) || !(t.exp > now())) return null;
  return t;
}

export const COOKIE = { knock: 'ti_k', session: 'ti_s' };
export const maxTries = MAX_TRIES;

export function cookies(req) {
  const out = {};
  for (const part of (req.headers.cookie || '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}
export function setCookie(res, name, value, maxAge) {
  const c = `${name}=${encodeURIComponent(value)}; Path=/api/space; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`;
  const prev = res.getHeader('Set-Cookie');
  res.setHeader('Set-Cookie', prev ? [].concat(prev, c) : c);
}
export const clearCookie = (res, name) => setCookie(res, name, '', 0);
export const knockAge = KNOCK_TTL;
export const sessionAge = SESSION_TTL;

// Requête venue du site lui-même (pas d'un autre domaine)
export function sameOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return req.method === 'GET';
  try { return new URL(origin).host === req.headers.host; } catch { return false; }
}

export const session = (req) => readToken(cookies(req)[COOKIE.session], 's');

// --- contenu modifiable ----------------------------------------------------
const clip = (s, n) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
const url = (s) => {
  const v = String(s || '').trim();
  if (!v) return '';
  try { const u = new URL(v); return u.protocol === 'https:' ? u.href : null; } catch { return null; }
};

// Vérifie et nettoie le profil envoyé par l'atelier ; renvoie { value } ou { error }
export function cleanProfile(p) {
  if (!p || typeof p !== 'object') return { error: 'Profil vide.' };
  const quote = clip(p.quote, 180);
  const bio = String(p.bio ?? '').replace(/[ \t]+/g, ' ').trim().slice(0, 900);
  if (quote.length < 4) return { error: 'La phrase est trop courte.' };
  if (bio.length < 20) return { error: 'La présentation est trop courte.' };
  const skills = (Array.isArray(p.skills) ? p.skills : []).slice(0, 4).map((g) => ({
    group: clip(g?.group, 40),
    items: (Array.isArray(g?.items) ? g.items : []).map((x) => clip(x, 30)).filter(Boolean).slice(0, 10),
  })).filter((g) => g.group && g.items.length);
  if (!skills.length) return { error: 'Ajoutez au moins un groupe de compétences.' };
  const links = {};
  for (const k of ['portfolio', 'github', 'linkedin']) {
    const v = url(p.links?.[k]);
    if (v === null) return { error: `Le lien ${k} doit commencer par https://` };
    if (v) links[k] = v;
  }
  return { value: { quote, bio, skills, links } };
}

// --- dépôt GitHub : chaque enregistrement est un commit, Vercel republie ----
const GH = 'https://api.github.com';
const repo = () => process.env.GITHUB_REPO || 'DevJ-58/TeamInnovationPortfolio';
const branch = () => process.env.GITHUB_BRANCH || 'main';
const ghHeaders = () => ({
  Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
  Accept: 'application/vnd.github+json',
  'User-Agent': 'team-innovation-espace',
  'X-GitHub-Api-Version': '2022-11-28',
});
const filePath = (id) => `src/content/members/${id}.json`;

export async function readProfile(id) {
  const r = await fetch(`${GH}/repos/${repo()}/contents/${filePath(id)}?ref=${branch()}`, { headers: ghHeaders() });
  if (!r.ok) throw new Error(`github ${r.status}`);
  const f = await r.json();
  return { sha: f.sha, profile: JSON.parse(Buffer.from(f.content, 'base64').toString('utf8')) };
}

export async function writeProfile(id, profile, sha) {
  const r = await fetch(`${GH}/repos/${repo()}/contents/${filePath(id)}`, {
    method: 'PUT',
    headers: { ...ghHeaders(), 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message: `Espace ${id} : mise à jour du profil`,
      content: Buffer.from(JSON.stringify(profile, null, 2) + '\n').toString('base64'),
      sha, branch: branch(),
    }),
  });
  if (r.status === 409 || r.status === 422) return { conflict: true };
  if (!r.ok) throw new Error(`github ${r.status}`);
  return { ok: true };
}

// --- photo : deux tons (naturel « n » et violet « a »), préparés dans le navigateur ---
const PHOTO_DIR = 'src/assets/img/team';
const MAX_PHOTO = 600 * 1024;

// Renvoie { buf, ext } si c'est bien une image WebP ou JPEG raisonnable, sinon null
export function readImage(b64) {
  if (typeof b64 !== 'string' || b64.length > MAX_PHOTO * 1.4) return null;
  const buf = Buffer.from(b64, 'base64');
  if (buf.length < 1000 || buf.length > MAX_PHOTO) return null;
  if (buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') return { buf, ext: 'webp' };
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return { buf, ext: 'jpg' };
  return null;
}

async function gh(pathname, opts = {}) {
  const r = await fetch(`${GH}/repos/${repo()}${pathname}`, {
    ...opts,
    headers: { ...ghHeaders(), ...(opts.body ? { 'Content-Type': 'application/json' } : {}) },
  });
  if (!r.ok) throw new Error(`github ${r.status} ${pathname}`);
  return r.json();
}

// Un seul commit pour toutes les images du membre : les nouvelles remplacent les anciennes,
// quelle que soit leur extension (et l'ancienne photo « alt » éventuelle disparaît).
export async function writePhoto(id, tones) {
  const ref = await gh(`/git/ref/heads/${branch()}`);
  const head = await gh(`/git/commits/${ref.object.sha}`);
  const dir = await gh(`/contents/${PHOTO_DIR}?ref=${branch()}`);
  const mine = new RegExp(`^${id}-(alt-)?[na]\\.(webp|jpg)$`);
  const keep = new Set(Object.entries(tones).map(([t, img]) => `${id}-${t}.${img.ext}`));
  const tree = [];
  for (const f of dir) if (mine.test(f.name) && !keep.has(f.name)) tree.push({ path: `${PHOTO_DIR}/${f.name}`, mode: '100644', type: 'blob', sha: null });
  for (const [t, img] of Object.entries(tones)) {
    const blob = await gh('/git/blobs', { method: 'POST', body: JSON.stringify({ content: img.buf.toString('base64'), encoding: 'base64' }) });
    tree.push({ path: `${PHOTO_DIR}/${id}-${t}.${img.ext}`, mode: '100644', type: 'blob', sha: blob.sha });
  }
  const t = await gh('/git/trees', { method: 'POST', body: JSON.stringify({ base_tree: head.tree.sha, tree }) });
  const c = await gh('/git/commits', { method: 'POST', body: JSON.stringify({ message: `Espace ${id} : nouvelle photo`, tree: t.sha, parents: [ref.object.sha] }) });
  await gh(`/git/refs/heads/${branch()}`, { method: 'PATCH', body: JSON.stringify({ sha: c.sha }) });
  return { ok: true };
}
