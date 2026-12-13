// Portraits bichromes (ardoise → pierre « n », et ardoise → violet « a » pour le survol).
// Chacun peut les remplacer depuis son espace : l'atelier écrit ici, en WebP (ou JPEG si le
// navigateur ne sait pas produire de WebP).
const files = import.meta.glob('../assets/img/team/*.{webp,jpg}', { eager: true, import: 'default' });
const get = (k) => files[`../assets/img/team/${k}.webp`] || files[`../assets/img/team/${k}.jpg`];

export const photo = (id, tone = 'n') => get(`${id}-${tone}`);

/** Le grand portrait de la page membre : une photo dédiée si elle existe, sinon la photo du membre. */
export const portrait = (id, tone = 'n') => get(`${id}-alt-${tone}`) || photo(id, tone);
