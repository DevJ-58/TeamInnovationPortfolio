// La porte de l'espace privé, sur la page de chaque membre.
// Le navigateur ne sait rien des combinaisons : il envoie ce qui a été tapé,
// et c'est le serveur qui répond « oui » ou « non ».
import { useEffect } from 'react';

const API = '/api/space';

export async function api(action, { method = 'GET', body } = {}) {
  const r = await fetch(`${API}/${action}`, {
    method,
    credentials: 'same-origin',
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  let data = {};
  try { data = await r.json(); } catch { /* réponse vide */ }
  return { status: r.status, ...data };
}

const knock = (id, kind, value) => api('knock', { method: 'POST', body: { id, kind, value } }).then((r) => r.ok === true).catch(() => false);

// Raccourcis qu'on laisse au navigateur quand ils ouvrent la séquence (copier, coller, couper, tout sélectionner)
const FREE = 'cvxa';

/**
 * Écoute, sur la page du membre `id` :
 *  - au clavier : Ctrl maintenu + des lettres, envoyées au relâchement de Ctrl
 *    (ou les mêmes lettres tapées sans Ctrl, envoyées après une courte pause) ;
 *  - au toucher : 5 touches rapides sur le nom.
 * `onOpen` est appelé quand le serveur reconnaît la séquence.
 */
export function useKnock(id, zone, onOpen) {
  useEffect(() => {
    let keys = '';
    let busy = false;
    const send = async (kind, value) => {
      if (busy) return;
      busy = true;
      const ok = await knock(id, kind, value);
      busy = false;
      if (ok) onOpen();
    };

    // --- clavier ---
    // Si un navigateur garde ses raccourcis (Ctrl+F…), on peut aussi taper la combinaison
    // sans Ctrl, n'importe où sur la page (hors champ de saisie) : envoi après une courte pause.
    let typed = ''; let pause = 0;
    const editable = (t) => t?.closest?.('input, textarea, select, [contenteditable=""], [contenteditable="true"]');
    const down = (e) => {
      if (e.key === 'Control') { keys = ''; return; }
      const k = e.key.length === 1 ? e.key.toLowerCase() : '';
      if (!e.ctrlKey && !e.altKey && !e.metaKey && !editable(e.target)) {
        if (k < 'a' || k > 'z') { typed = ''; return; }
        typed += k; clearTimeout(pause);
        pause = setTimeout(() => { const v = typed; typed = ''; if (v.length >= 3) send('keys', v); }, 900);
        return;
      }
      if (!e.ctrlKey || e.altKey || e.metaKey || e.repeat) return;
      if (k < 'a' || k > 'z') return;
      if (keys || !FREE.includes(k)) e.preventDefault(); // Ctrl+R, Ctrl+F… ne doivent pas interrompre
      keys += k;
    };
    const up = (e) => {
      if (e.key !== 'Control') return;
      const v = keys; keys = '';
      if (v.length >= 3) send('keys', v);
    };
    const blur = () => { keys = ''; typed = ''; };

    // --- toucher : 5 touches rapides sur le nom ---
    // (rien de secret ici : c'est le mot de passe, vérifié par le serveur, qui garde la porte)
    const el = zone.current;
    let taps = 0; let last = 0; let start = null;
    const pdown = (e) => { start = e.target.closest('.me__name') ? { x: e.clientX, y: e.clientY, t: performance.now() } : null; };
    const pmove = (e) => { if (start && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 12) start = null; };
    const pup = () => {
      const s = start; start = null;
      if (!s || performance.now() - s.t > 500) return;
      const now = performance.now();
      taps = now - last < 700 ? taps + 1 : 1; last = now;
      if (taps >= 5) { taps = 0; navigator.vibrate?.(12); send('tap', ''); }
    };
    const pcancel = () => { start = null; };
    const menu = (e) => { if (e.target.closest('.me__name')) e.preventDefault(); };

    addEventListener('keydown', down, true);
    addEventListener('keyup', up, true);
    addEventListener('blur', blur);
    el?.addEventListener('pointerdown', pdown);
    el?.addEventListener('pointermove', pmove);
    el?.addEventListener('pointerup', pup);
    el?.addEventListener('pointercancel', pcancel);
    el?.addEventListener('contextmenu', menu);
    return () => {
      removeEventListener('keydown', down, true);
      removeEventListener('keyup', up, true);
      removeEventListener('blur', blur);
      el?.removeEventListener('pointerdown', pdown);
      el?.removeEventListener('pointermove', pmove);
      el?.removeEventListener('pointerup', pup);
      el?.removeEventListener('pointercancel', pcancel);
      el?.removeEventListener('contextmenu', menu);
      clearTimeout(pause);
    };
  }, [id, zone, onOpen]);
}
