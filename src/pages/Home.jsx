import { useEffect, useState } from 'react';
import Intro from '../components/Intro';
import Hero from '../components/Hero';
import Next from '../components/Next';
import { initLenis } from '../lib/lenis';
import { ScrollTrigger } from '../lib/gsap';

// L'intro ne se joue qu'une fois par visite
let introPlayed = false;

/** Dimension 00 — L'entrée : on traverse le monde jusqu'à la première porte. */
export default function Home() {
  const [entered, setEntered] = useState(introPlayed);

  const onDone = () => {
    introPlayed = true;
    document.body.classList.remove('is-loading');
    initLenis()?.start();
    ScrollTrigger.refresh();
  };

  useEffect(() => {
    if (introPlayed) onDone();
  }, []);

  return (
    <>
      {!introPlayed && <Intro onReveal={() => setEntered(true)} onDone={onDone} />}
      <main data-dim="entree">
        <Hero entered={entered} />
        <Next from="entree" kicker="Le voyage commence" />
      </main>
    </>
  );
}
