// Prépare les secrets des espaces privés, en local : rien n'est écrit dans le dépôt.
//   node scripts/space-setup.mjs
// Pour chaque membre : la combinaison clavier (les lettres tapées avec Ctrl),
// le chemin mobile (cases 1 à 9 de l'en-tête, voir ci-dessous) et le mot de passe.
// Le script affiche les variables à coller dans Vercel → Settings → Environment Variables.
//
//   Cases de l'en-tête, sur mobile :   1 2 3
//                                      4 5 6
//                                      7 8 9
import { createInterface } from 'node:readline';
import { createHash, randomBytes } from 'node:crypto';
import { stdin, stdout } from 'node:process';
import { MEMBERS, hashPassword, normKeys, normPath } from '../api/_space.js';

const rl = createInterface({ input: stdin, output: stdout });
const sha = (s) => createHash('sha256').update(s).digest('hex');
const keys = {}; const paths = {}; const passwords = {}; const handout = [];

// Redemande tant que la réponse n'est pas valable (avant, un membre mal rempli était ignoré en silence)
// (file d'attente des lignes : rien n'est perdu, même si on colle plusieurs réponses d'un coup)
const lines = []; const waiting = [];
rl.on('line', (l) => (waiting.length ? waiting.shift()(l) : lines.push(l)));
rl.on('close', () => { while (waiting.length) waiting.shift()(null); });
const line = () => (lines.length ? Promise.resolve(lines.shift()) : new Promise((r) => waiting.push(r)));

async function ask(q, check) {
  for (;;) {
    stdout.write(q);
    const v = await line();
    if (v === null) { console.log('\nSaisie interrompue : rien n’a été généré.'); process.exit(1); }
    const err = check(v);
    if (!err) return v;
    console.log(`    ✗ ${err}`);
  }
}

for (const id of MEMBERS) {
  console.log(`\n— ${id}  (Entrée sans rien taper = valeur proposée entre crochets)`);
  const k = normKeys(await ask(`  Combinaison clavier, lettres seulement [${id}] : `,
    (v) => (normKeys(v || id).length >= 3 ? '' : 'au moins 3 lettres (a à z)'))) || id;
  const p = normPath(await ask('  Chemin mobile, chiffres de 1 à 9, ex. 1593 : ',
    (v) => (normPath(v).length >= 4 ? '' : 'au moins 4 chiffres entre 1 et 9, par exemple 1593')));
  let pw = await ask('  Mot de passe, 10 caractères minimum [vide = en générer un] : ',
    (v) => (!v || v.length >= 10 ? '' : `trop court (${v.length} caractères), il en faut 10`));
  if (!pw) pw = randomBytes(9).toString('base64url');
  keys[id] = sha(k); paths[id] = sha(p); passwords[id] = hashPassword(pw);
  handout.push(`${id.padEnd(8)}  Ctrl + ${k}   chemin ${p.split('').join('-')}   mot de passe ${pw}`);
}
rl.close();

console.log('\n=== À coller dans Vercel (Production) ===\n');
console.log(`SPACE_KEYS=${JSON.stringify(keys)}`);
console.log(`SPACE_PATHS=${JSON.stringify(paths)}`);
console.log(`MEMBER_PASSWORDS=${JSON.stringify(passwords)}`);
console.log(`SESSION_SECRET=${randomBytes(32).toString('base64url')}`);
console.log('\n=== À transmettre à chacun, en privé (puis effacer ce terminal) ===\n');
console.log(handout.join('\n'));
