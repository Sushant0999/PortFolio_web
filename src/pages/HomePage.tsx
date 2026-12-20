import Hero from '../components/Hero';
import Experience from '../components/Experience';
import Projects from '../components/Projects';
import TechUniverse from '../components/TechUniverse';
import Contact from '../components/Contact';
import { PROFILE } from '../data/portfolio';
import { usePageMeta } from '../lib/usePageMeta';

export default function HomePage() {
  usePageMeta(undefined, `${PROFILE.headline} ${PROFILE.subtext}`);

  return (
    <main className="flex flex-col">
      <Hero />
      <Experience />
      <Projects />
      <TechUniverse />
      <Contact />
    </main>
  );
}
