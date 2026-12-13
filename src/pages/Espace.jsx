import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { api } from '../lib/space';
import { getMember } from '../data/team';
import { portrait } from '../data/photos';
import { loadImage, frame, tone, encode } from '../lib/tones';
import '../styles/espace.css';

/**
 * L'espace privé d'un membre. On n'y arrive que par sa combinaison (ou son chemin),
 * reconnue par le serveur ; ici on se connecte, puis on retouche son portrait.
 */
export default function Espace() {
  const [who, setWho] = useState({ state: 'wait' });
  const check = () => api('me').then(setWho).catch(() => setWho({ state: 'error' }));
  useEffect(() => {
    check();
    // pièce à part : le menu du voyage s'efface tant qu'on y est
    document.body.classList.add('is-private');
    return () => document.body.classList.remove('is-private');
  }, []);

  return (
    <main className="dim esp" data-dim="entree">
      {who.state === 'wait' && <p className="esp__quiet">…</p>}
      {!['wait', 'knocked', 'in'].includes(who.state) && <Closed text={who.status === 503 ? who.error : undefined} />}
      {who.state === 'knocked' && <Login id={who.id} onIn={check} />}
      {who.state === 'in' && <Atelier id={who.id} onOut={check} />}
    </main>
  );
}

function Closed({ text = 'Cette porte est fermée.' }) {
  return (
    <section className="esp__closed">
      <h1 className="esp__big">{text}</h1>
      <Link className="esp__ghost" to="/">Retour au voyage</Link>
    </section>
  );
}

function Login({ id, onIn }) {
  const m = getMember(id);
  const [pw, setPw] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (busy || !pw) return;
    setBusy(true); setMsg('');
    const r = await api('login', { method: 'POST', body: { password: pw } }).catch(() => ({ status: 0 }));
    setBusy(false); setPw('');
    if (r.ok) return onIn();
    if (r.error === 'wrong') return setMsg(`Ce n'est pas le bon mot de passe. Encore ${r.left} essai${r.left > 1 ? 's' : ''}.`);
    if (r.error === 'closed') return setMsg('La porte s’est refermée. Refaites votre combinaison depuis votre page.');
    setMsg(r.error || 'Le serveur ne répond pas, réessayez.');
  };

  return (
    <section className="esp__login">
      <div className="esp__who">
        <img src={portrait(id)} alt="" width="640" height="800" />
      </div>
      <form className="esp__form" onSubmit={submit}>
        <p className="esp__kicker">Espace privé · {m.role}</p>
        <h1 className="esp__big">Bonjour,<br /><em>{m.first}</em>.</h1>
        <label className="esp__field">
          <span>Mot de passe</span>
          <input type="password" autoComplete="current-password" autoFocus value={pw} onChange={(e) => setPw(e.target.value)} />
        </label>
        <button className="esp__btn" disabled={busy || !pw}>{busy ? 'Vérification…' : 'Entrer dans l’atelier'}</button>
        <p className="esp__msg" role="status">{msg}</p>
      </form>
    </section>
  );
}

const LINKS = [['portfolio', 'Portfolio'], ['github', 'GitHub'], ['linkedin', 'LinkedIn']];
const toForm = (p) => ({
  quote: p.quote || '',
  bio: p.bio || '',
  skills: (p.skills || []).map((g) => ({ group: g.group, items: g.items.join(', ') })),
  links: { portfolio: '', github: '', linkedin: '', ...p.links },
});
const fromForm = (f) => ({
  ...f,
  skills: f.skills.map((g) => ({ group: g.group, items: g.items.split(',').map((x) => x.trim()).filter(Boolean) })),
});

function Atelier({ id, onOut }) {
  const m = getMember(id);
  const [form, setForm] = useState(null);
  const [sha, setSha] = useState(null);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    api('profile').then((r) => {
      if (r.profile) { setForm(toForm(r.profile)); setSha(r.sha); } else setMsg(r.error || 'Profil introuvable.');
    }).catch(() => setMsg('Le serveur ne répond pas.'));
  }, []);

  const set = (patch) => { setForm((f) => ({ ...f, ...patch })); setDirty(true); setMsg(''); };
  const setSkill = (i, patch) => set({ skills: form.skills.map((g, k) => (k === i ? { ...g, ...patch } : g)) });

  const save = async (e) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true); setMsg('');
    const r = await api('profile', { method: 'PUT', body: { sha, profile: fromForm(form) } }).catch(() => ({ status: 0 }));
    setBusy(false);
    if (r.ok) { setSha(r.sha); setForm(toForm(r.profile)); setDirty(false); setMsg('Publié. Votre page se met à jour d’ici une à deux minutes.'); return; }
    if (r.status === 401) return onOut();
    setMsg(r.error || 'L’enregistrement a échoué, réessayez.');
  };
  const out = async () => { await api('logout', { method: 'POST' }).catch(() => {}); onOut(); };

  return (
    <section className="esp__atelier">
      <header className="esp__bar">
        <p className="esp__kicker">Atelier · {m.name}</p>
        <div className="esp__actions">
          <Link className="esp__ghost" to={`/equipe/${id}`}>Voir ma page</Link>
          <button type="button" className="esp__ghost" onClick={out}>Se déconnecter</button>
          {form && <button form="esp-form" className="esp__btn esp__btn--sm" disabled={busy || !dirty}>Publier</button>}
        </div>
      </header>

      <h1 className="esp__big">Votre portrait,<br /><em>à votre main.</em></h1>

      <Photo id={id} onOut={onOut} />

      {!form ? <p className="esp__msg">{msg || 'Chargement du profil…'}</p> : (
        <form id="esp-form" className="esp__grid" onSubmit={save}>
          <fieldset className="esp__block">
            <legend><span>01</span> Votre phrase</legend>
            <textarea data-lenis-prevent rows="2" maxLength="180" value={form.quote} onChange={(e) => set({ quote: e.target.value })} />
            <p className="esp__preview">« {form.quote} »</p>
          </fieldset>

          <fieldset className="esp__block">
            <legend><span>02</span> Présentation</legend>
            <textarea data-lenis-prevent rows="6" maxLength="900" value={form.bio} onChange={(e) => set({ bio: e.target.value })} />
            <p className="esp__count">{form.bio.length} / 900</p>
          </fieldset>

          <fieldset className="esp__block">
            <legend><span>03</span> Compétences</legend>
            {form.skills.map((g, i) => (
              <div className="esp__skill" key={i}>
                <input aria-label="Groupe" placeholder="Groupe" maxLength="40" value={g.group} onChange={(e) => setSkill(i, { group: e.target.value })} />
                <input aria-label="Éléments" placeholder="React, Figma, …" value={g.items} onChange={(e) => setSkill(i, { items: e.target.value })} />
                <button type="button" className="esp__x" aria-label="Retirer ce groupe" onClick={() => set({ skills: form.skills.filter((_, k) => k !== i) })}>×</button>
              </div>
            ))}
            {form.skills.length < 4 && (
              <button type="button" className="esp__ghost" onClick={() => set({ skills: [...form.skills, { group: '', items: '' }] })}>Ajouter un groupe</button>
            )}
            <p className="esp__count">Séparez les éléments par des virgules · 4 groupes, 10 éléments chacun.</p>
          </fieldset>

          <fieldset className="esp__block">
            <legend><span>04</span> Liens</legend>
            {LINKS.map(([k, label]) => (
              <label className="esp__field" key={k}>
                <span>{label}</span>
                <input type="url" inputMode="url" placeholder="https://" value={form.links[k] || ''} onChange={(e) => set({ links: { ...form.links, [k]: e.target.value } })} />
              </label>
            ))}
          </fieldset>

          <div className="esp__publish">
            <p className="esp__msg" role="status">{msg || (dirty ? 'Modifications non publiées.' : 'Tout est à jour.')}</p>
            <button className="esp__btn" disabled={busy || !dirty}>{busy ? 'Publication…' : 'Publier'}</button>
          </div>
        </form>
      )}
    </section>
  );
}

/** Changer sa photo : recadrée et mise aux deux tons du site ici même, puis publiée partout. */
function Photo({ id, onOut }) {
  const [img, setImg] = useState(null);
  const [pos, setPos] = useState({ y: 0.25, zoom: 1 });
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const nRef = useRef(null); const aRef = useRef(null);
  const out = useRef(null);

  // aperçu : on redessine les deux tons à chaque réglage
  useEffect(() => {
    if (!img) return;
    const id2 = requestAnimationFrame(() => {
      const f = frame(img, pos);
      const n = tone(f, 'n'); const a = tone(f, 'a');
      out.current = { n, a };
      for (const [ref, c] of [[nRef, n], [aRef, a]]) {
        const el = ref.current; if (!el) continue;
        el.width = c.width; el.height = c.height; el.getContext('2d').drawImage(c, 0, 0);
      }
    });
    return () => cancelAnimationFrame(id2);
  }, [img, pos]);

  const pick = async (e) => {
    const file = e.target.files?.[0]; e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) return setMsg('Choisissez une image.');
    try { setImg(await loadImage(file)); setPos({ y: 0.25, zoom: 1 }); setMsg(''); } catch { setMsg('Cette image ne s’ouvre pas.'); }
  };

  const publish = async () => {
    if (!out.current || busy) return;
    setBusy(true); setMsg('');
    const [n, a] = await Promise.all([encode(out.current.n), encode(out.current.a)]);
    const r = await api('photo', { method: 'PUT', body: { n, a } }).catch(() => ({ status: 0 }));
    setBusy(false);
    if (r.ok) { setImg(null); setMsg('Photo publiée. Elle apparaîtra sur tout le site d’ici une à deux minutes.'); return; }
    if (r.status === 401) return onOut();
    setMsg(r.error || 'L’envoi a échoué, réessayez.');
  };

  return (
    <section className="esp__photo esp__block">
      <legend><span>00</span> Votre photo</legend>
      <div className="esp__photo-row">
        <figure className="esp__frame">
          {img ? <canvas ref={nRef} /> : <img src={portrait(id)} alt="Votre photo actuelle" width="640" height="800" />}
          <figcaption>{img ? 'Nouvelle · ton naturel' : 'Photo actuelle'}</figcaption>
        </figure>
        {img && (
          <figure className="esp__frame">
            <canvas ref={aRef} />
            <figcaption>Au survol · ton violet</figcaption>
          </figure>
        )}
        <div className="esp__photo-side">
          <p className="esp__count">Portrait de face, tête entière, fond simple. La photo est recadrée en 4:5 et mise aux couleurs du site : elle remplacera l’ancienne partout (entrée, équipe, votre page, contact).</p>
          <label className="esp__ghost esp__file">
            {img ? 'Choisir une autre photo' : 'Choisir une photo'}
            <input type="file" accept="image/*" onChange={pick} />
          </label>
          {img && (
            <>
              <label className="esp__field">
                <span>Cadrage vertical</span>
                <input type="range" min="0" max="1" step="0.01" value={pos.y} onChange={(e) => setPos((p) => ({ ...p, y: +e.target.value }))} />
              </label>
              <label className="esp__field">
                <span>Zoom</span>
                <input type="range" min="1" max="2" step="0.01" value={pos.zoom} onChange={(e) => setPos((p) => ({ ...p, zoom: +e.target.value }))} />
              </label>
              <button type="button" className="esp__btn" disabled={busy} onClick={publish}>{busy ? 'Envoi…' : 'Publier la photo'}</button>
            </>
          )}
          <p className="esp__msg" role="status">{msg}</p>
        </div>
      </div>
    </section>
  );
}
