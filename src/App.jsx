import { useEffect, useState } from 'react';
import Intro from './components/Intro';
import Nav from './components/Nav';
import Hero from './components/Hero';
import Chapter01 from './components/Chapter01';
import Cursor from './components/Cursor';
import { syncThemeMeta } from './components/ThemeToggle';
import { initLenis } from './lib/lenis';
import { ScrollTrigger } from './lib/gsap';

export default function App() {
  const [entered, setEntered] = useState(false);
  const [solidNav, setSolidNav] = useState(false);

  useEffect(() => { initLenis(); syncThemeMeta(); }, []);

  const onDone = () => {
    document.body.classList.remove('is-loading');
    initLenis()?.start();
    ScrollTrigger.refresh();
  };

  return (
    <>
      <Intro onReveal={() => setEntered(true)} onDone={onDone} />
      <Nav solid={solidNav} />
      <main>
        <Hero entered={entered} />
        <Chapter01 onSolidNav={setSolidNav} />
      </main>
      <Cursor />
    </>
  );
}
