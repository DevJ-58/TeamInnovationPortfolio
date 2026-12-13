// Passage entre dimensions : un seul point d'entrée, appelé par les liens et le menu.
let handler = null;
let entering = false;

export const setPortalHandler = (f) => { handler = f; };
export const portalTo = (to, opts) => (handler ? handler(to, opts) : (location.href = to));

// Les pages décalent leur entrée pendant que le portail se referme
export const setEntering = (v) => { entering = v; };
export const enterDelay = () => (entering ? 0.55 : 0.1);
