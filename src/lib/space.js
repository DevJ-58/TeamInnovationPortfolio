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
 *  - au toucher : un appui long sur le nom, puis un chemin de cases (grille 3 × 3 de l'en-tête).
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

    // --- toucher ---
    const el = zone.current;
    let armed = 0; let path = ''; let hold = 0; let start = null; let wait = 0;
    const disarm = () => { armed = 0; path = ''; clearTimeout(wait); };
    const cell = (x, y) => {
      const r = el.getBoundingClientRect();
      const c = Math.min(2, Math.max(0, Math.floor(((x - r.left) / r.width) * 3)));
      const l = Math.min(2, Math.max(0, Math.floor(((y - r.top) / r.height) * 3)));
      return String(l * 3 + c + 1);
    };
    const pdown = (e) => {
      start = { x: e.clientX, y: e.clientY, t: performance.now() };
      clearTimeout(hold);
      if (!armed && e.target.closest('.me__name')) {
        hold = setTimeout(() => {
          armed = Date.now(); path = '';
          navigator.vibrate?.(12);
          setTimeout(() => { if (armed && Date.now() - armed >= 15000) disarm(); }, 15000);
        }, 700);
      }
    };
    const pmove = (e) => {
      if (start && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 12) { clearTimeout(hold); start = null; }
    };
    const pup = (e) => {
      clearTimeout(hold);
      const s = start; start = null;
      if (!armed || !s || performance.now() - s.t > 600) return; // l'appui long lui-même ne compte pas
      path += cell(e.clientX, e.clientY);
      clearTimeout(wait);
      wait = setTimeout(() => { const v = path; disarm(); if (v.length >= 4) send('path', v); }, 1500);
    };
    const pcancel = () => { clearTimeout(hold); start = null; };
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
      clearTimeout(hold); clearTimeout(wait); clearTimeout(pause);
    };
  }, [id, zone, onOpen]);
}
