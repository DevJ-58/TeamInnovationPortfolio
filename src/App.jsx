import { lazy, Suspense, useEffect, useLayoutEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router';
import Nav from './components/Nav';
import Cursor from './components/Cursor';
import Portal from './components/Portal';
import Back from './components/Back';
import Home from './pages/Home';
import { syncThemeMeta } from './components/ThemeToggle';
import { initLenis, getLenis } from './lib/lenis';
import { watchLayout } from './lib/relayout';
import { portalBusy } from './lib/portal';
import { ScrollTrigger } from './lib/gsap';

// Chaque dimension est un morceau à part : on ne charge que le monde visité
const load = {
  team: () => import('./pages/Team'),
  member: () => import('./pages/Member'),
  parcours: () => import('./pages/Parcours'),
  victoire: () => import('./pages/Victoire'),
  projets: () => import('./pages/Projets'),
  contact: () => import('./pages/Contact'),
};
const Espace = lazy(() => import('./pages/Espace'));
const Team = lazy(load.team);
const Member = lazy(load.member);
const Parcours = lazy(load.parcours);
const Victoire = lazy(load.victoire);
const Projets = lazy(load.projets);
const Contact = lazy(load.contact);

export default function App() {
  const { pathname } = useLocation();

  useEffect(() => {
    const l = initLenis(); syncThemeMeta(); watchLayout();
    // arrivée directe dans un monde (hors entrée) : rien n'attend l'intro, on défile tout de suite
    if (location.pathname !== '/') l?.start();
    // les autres mondes se chargent en arrière-plan, pour que le portail ne les attende pas
    const idle = window.requestIdleCallback || ((f) => setTimeout(f, 2500));
    idle(() => Object.values(load).forEach((f) => f()));
  }, []);

  // Nouvelle dimension : on repart du haut
  useLayoutEffect(() => {
    const l = getLenis();
    l ? l.scrollTo(0, { immediate: true, force: true }) : scrollTo(0, 0);
    if (pathname !== '/') document.body.classList.remove('is-loading');
    // pendant une traversée, c'est le portail qui relance le défilement et recalcule (écran couvert)
    if (portalBusy()) return;
    if (pathname !== '/') l?.start();
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [pathname]);

  return (
    <>
      <Nav />
      <Suspense fallback={<div className="page-wait" />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/equipe" element={<Team />} />
          <Route path="/equipe/:id" element={<Member />} />
          <Route path="/parcours" element={<Parcours />} />
          <Route path="/victoire" element={<Victoire />} />
          <Route path="/projets" element={<Projets />} />
          <Route path="/projet" element={<Navigate to="/projets" replace />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/espace" element={<Espace />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </Suspense>
      <Back />
      <Portal />
      <Cursor />
    </>
  );
}
