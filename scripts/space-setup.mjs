// Prépare les secrets des espaces privés, en local : rien n'est écrit dans le dépôt.
//   node scripts/space-setup.mjs
// Pour chaque membre : la combinaison clavier (les lettres tapées avec Ctrl),
// le chemin mobile (cases 1 à 9 de l'en-tête, voir ci-dessous) et le mot de passe.
// Le script affiche les variables à coller dans Vercel → Settings → Environment Variables.
//
//   Cases de l'en-tête, sur mobile :   1 2 3
//                                      4 5 6
//                                      7 8 9
import { createInterface } from 'node:readline/promises';
import { createHash, randomBytes } from 'node:crypto';
import { stdin, stdout } from 'node:process';
import { MEMBERS, hashPassword, normKeys, normPath } from '../api/_space.js';

const rl = createInterface({ input: stdin, output: stdout });
const sha = (s) => createHash('sha256').update(s).digest('hex');
const keys = {}; const paths = {}; const passwords = {}; const handout = [];

for (const id of MEMBERS) {
  console.log(`\n— ${id}`);
  const k = normKeys(await rl.question(`  Combinaison clavier (Ctrl + …) [${id}] : `) || id);
  if (k.length < 3) { console.log('  au moins 3 lettres, membre ignoré'); continue; }
  const p = normPath(await rl.question('  Chemin mobile (ex. 1593, au moins 4 cases) : '));
  if (p.length < 4) { console.log('  au moins 4 cases, membre ignoré'); continue; }
  let pw = await rl.question('  Mot de passe (vide = en générer un) : ');
  if (!pw) pw = randomBytes(9).toString('base64url');
  if (pw.length < 10) { console.log('  au moins 10 caractères, membre ignoré'); continue; }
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
