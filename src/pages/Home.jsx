import { useEffect, useState } from 'react';
import { useLocation } from 'react-router';
import Intro from '../components/Intro';
import Hero from '../components/Hero';
import Chapter01 from '../components/Chapter01';
import TeamScene from '../components/TeamScene';
import HackathonScene from '../components/HackathonScene';
import ProjectScene from '../components/ProjectScene';
import ContactScene from '../components/ContactScene';
import { initLenis, scrollToTarget } from '../lib/lenis';
import { ScrollTrigger } from '../lib/gsap';

// L'intro ne se joue qu'une fois par visite
let introPlayed = false;

export default function Home({ onSolidNav }) {
  const { hash } = useLocation();
  const [entered, setEntered] = useState(introPlayed);

  const onDone = () => {
    introPlayed = true;
    document.body.classList.remove('is-loading');
    initLenis()?.start();
    ScrollTrigger.refresh();
    if (hash) setTimeout(() => scrollToTarget(hash), 200);
  };

  useEffect(() => {
    if (introPlayed) onDone();
    return () => onSolidNav(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      {!introPlayed && <Intro onReveal={() => setEntered(true)} onDone={onDone} />}
      <main>
        <Hero entered={entered} />
        <Chapter01 onSolidNav={onSolidNav} />
        <TeamScene />
        <HackathonScene />
        <ProjectScene />
        <ContactScene />
      </main>
    </>
  );
}
