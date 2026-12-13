// Passage entre dimensions : un seul point d'entrée, appelé par le défilement, les liens et le menu.
let handler = null;
let entering = false;
let landAtEnd = false;
let busy = false;

export const setPortalHandler = (f) => { handler = f; };
/**
 * opts : { x, y } point d'ouverture (clic) · covered: true quand la porte a déjà couvert l'écran
 * (passage au défilement) · land: 'end' pour arriver au bas de la page (retour en arrière).
 */
export const portalTo = (to, opts = {}) => (handler ? handler(to, opts) : (location.href = to));

export const setEntering = (v) => { entering = v; };
export const enterDelay = () => (entering ? 0.7 : 0.1);

export const setLandAtEnd = (v) => { landAtEnd = v; };
export const takeLandAtEnd = () => { const v = landAtEnd; landAtEnd = false; return v; };

export const setPortalBusy = (v) => { busy = v; };
export const portalBusy = () => busy;
