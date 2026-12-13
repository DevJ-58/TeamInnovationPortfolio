import { lazy, Suspense, useEffect, useLayoutEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router';
import Nav from './components/Nav';
import Cursor from './components/Cursor';
import Portal from './components/Portal';
import Home from './pages/Home';
import { syncThemeMeta } from './components/ThemeToggle';
import { initLenis, getLenis } from './lib/lenis';
import { ScrollTrigger } from './lib/gsap';

// Chaque dimension est un morceau à part : on ne charge que le monde visité
const load = {
  team: () => import('./pages/Team'),
  member: () => import('./pages/Member'),
  parcours: () => import('./pages/Parcours'),
  victoire: () => import('./pages/Victoire'),
  projet: () => import('./pages/Projet'),
  contact: () => import('./pages/Contact'),
};
const Team = lazy(load.team);
const Member = lazy(load.member);
const Parcours = lazy(load.parcours);
const Victoire = lazy(load.victoire);
const Projet = lazy(load.projet);
const Contact = lazy(load.contact);

export default function App() {
  const { pathname } = useLocation();

  useEffect(() => {
    initLenis(); syncThemeMeta();
    // les autres mondes se chargent en arrière-plan, pour que le portail ne les attende pas
    const idle = window.requestIdleCallback || ((f) => setTimeout(f, 2500));
    idle(() => Object.values(load).forEach((f) => f()));
  }, []);

  // Nouvelle dimension : on repart du haut
  useLayoutEffect(() => {
    const l = getLenis();
    l ? l.scrollTo(0, { immediate: true, force: true }) : scrollTo(0, 0);
    if (pathname !== '/') { document.body.classList.remove('is-loading'); l?.start(); }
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
          <Route path="/projet" element={<Projet />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </Suspense>
      <Portal />
      <Cursor />
    </>
  );
}
