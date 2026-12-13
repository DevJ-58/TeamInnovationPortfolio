// /api/space/knock · login · me · profile · logout
import {
  ready, pause, knockMatches, passwordMatches, token, readToken, cookies, setCookie,
  clearCookie, COOKIE, maxTries, knockAge, sessionAge, sameOrigin, session, cleanProfile,
  readProfile, writeProfile, readImage, writePhoto,
} from '../_space.js';

const send = (res, code, body) => {
  res.setHeader('Cache-Control', 'no-store');
  res.status(code).json(body);
};
const body = (req) => (req.body && typeof req.body === 'object' ? req.body : {});

const actions = {
  // La combinaison (clavier) ou les 5 touches sur le nom (mobile), sur la page d'un membre
  async knock(req, res) {
    if (req.method !== 'POST') return send(res, 405, {});
    const { id, kind, value } = body(req);
    await pause(350 + Math.random() * 250);
    if (!knockMatches(id, kind === 'tap' ? 'tap' : 'keys', value)) return send(res, 200, { ok: false });
    setCookie(res, COOKIE.knock, token('k', id, { n: 0 }), knockAge);
    return send(res, 200, { ok: true });
  },

  async login(req, res) {
    if (req.method !== 'POST') return send(res, 405, {});
    const k = readToken(cookies(req)[COOKIE.knock], 'k');
    if (!k) return send(res, 403, { error: 'closed' });
    await pause(500 + Math.random() * 300);
    if (!passwordMatches(k.id, body(req).password)) {
      const n = (k.n || 0) + 1;
      if (n >= maxTries) { clearCookie(res, COOKIE.knock); return send(res, 403, { error: 'closed' }); }
      setCookie(res, COOKIE.knock, token('k', k.id, { n, exp: k.exp }), Math.max(1, k.exp - Math.floor(Date.now() / 1000)));
      return send(res, 401, { error: 'wrong', left: maxTries - n });
    }
    clearCookie(res, COOKIE.knock);
    setCookie(res, COOKIE.session, token('s', k.id), sessionAge);
    return send(res, 200, { ok: true, id: k.id });
  },

  // Qui est là ? (séance ouverte, ou porte entrouverte par la combinaison)
  async me(req, res) {
    const s = session(req);
    if (s) return send(res, 200, { state: 'in', id: s.id });
    const k = readToken(cookies(req)[COOKIE.knock], 'k');
    if (k) return send(res, 200, { state: 'knocked', id: k.id });
    return send(res, 200, { state: 'out' });
  },

  async profile(req, res) {
    const s = session(req);
    if (!s) return send(res, 401, { error: 'out' });
    if (!process.env.GITHUB_TOKEN) return send(res, 503, { error: 'Le dépôt n’est pas encore relié (GITHUB_TOKEN manquant).' });
    if (req.method === 'GET') {
      const { sha, profile } = await readProfile(s.id);
      return send(res, 200, { id: s.id, sha, profile });
    }
    if (req.method !== 'PUT') return send(res, 405, {});
    const { profile, sha } = body(req);
    const c = cleanProfile(profile);
    if (c.error) return send(res, 400, { error: c.error });
    const w = await writeProfile(s.id, c.value, sha);
    if (w.conflict) return send(res, 409, { error: 'Le profil a changé entre-temps : rechargez la page.' });
    const fresh = await readProfile(s.id);
    return send(res, 200, { ok: true, sha: fresh.sha, profile: c.value });
  },

  // Nouvelle photo : le navigateur envoie les deux tons déjà recadrés (640 × 800)
  async photo(req, res) {
    const s = session(req);
    if (!s) return send(res, 401, { error: 'out' });
    if (req.method !== 'PUT') return send(res, 405, {});
    if (!process.env.GITHUB_TOKEN) return send(res, 503, { error: 'Le dépôt n’est pas encore relié (GITHUB_TOKEN manquant).' });
    const { n, a } = body(req);
    const tones = { n: readImage(n), a: readImage(a) };
    if (!tones.n || !tones.a) return send(res, 400, { error: 'Image refusée (WebP ou JPEG, 600 Ko au plus).' });
    await writePhoto(s.id, tones);
    return send(res, 200, { ok: true });
  },

  async logout(req, res) {
    clearCookie(res, COOKIE.session); clearCookie(res, COOKIE.knock);
    return send(res, 200, { ok: true });
  },
};

export default async function handler(req, res) {
  const act = actions[req.query.action];
  if (!act) return send(res, 404, {});
  if (!ready()) return send(res, 503, { error: 'L’espace n’est pas encore configuré.' });
  if (req.method !== 'GET' && !sameOrigin(req)) return send(res, 403, {});
  try {
    return await act(req, res);
  } catch (e) {
    console.error('espace', req.query.action, e.message);
    return send(res, 502, { error: 'Le dépôt ne répond pas, réessayez dans un instant.' });
  }
}

export const config = { maxDuration: 15 };
