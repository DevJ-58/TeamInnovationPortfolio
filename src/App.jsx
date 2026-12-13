import { useEffect, useState } from 'react';
import { Routes, Route, useLocation } from 'react-router';
import Nav from './components/Nav';
import Cursor from './components/Cursor';
import Home from './pages/Home';
import MemberPage from './components/MemberPage';
import { syncThemeMeta } from './components/ThemeToggle';
import { initLenis, getLenis, scrollToTarget } from './lib/lenis';
import { ScrollTrigger } from './lib/gsap';

export default function App() {
  const [solidNav, setSolidNav] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    initLenis(); syncThemeMeta();
    // les ancres internes passent par le défilement doux
    const onClick = (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a || e.defaultPrevented) return;
      e.preventDefault();
      scrollToTarget(a.getAttribute('href'));
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  // changement de page : on repart du haut
  useEffect(() => {
    if (pathname !== '/') {
      document.body.classList.remove('is-loading');
      const l = getLenis();
      l ? l.scrollTo(0, { immediate: true }) : scrollTo(0, 0);
      l?.start();
      requestAnimationFrame(() => ScrollTrigger.refresh());
    }
  }, [pathname]);

  return (
    <>
      <Nav solid={solidNav} />
      <Routes>
        <Route path="/" element={<Home onSolidNav={setSolidNav} />} />
        <Route path="/equipe/:id" element={<MemberPage />} />
        <Route path="*" element={<Home onSolidNav={setSolidNav} />} />
      </Routes>
      <Cursor />
    </>
  );
}
