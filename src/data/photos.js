// Portraits bichromes (ardoise → pierre, et ardoise → violet pour le survol)
const files = import.meta.glob('../assets/img/team/*.webp', { eager: true, import: 'default' });
const get = (k) => files[`../assets/img/team/${k}.webp`];

export const photo = (id, tone = 'n') => get(`${id}-${tone}`);
