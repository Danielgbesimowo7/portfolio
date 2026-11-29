import { useEffect } from 'react';
import { AboutCanvas } from '../components/about/AboutCanvas';
import { LandingFooter } from '../components/landing/Contact';

export function About() {
  useEffect(() => {
    document.title = 'About — Daniel Gbesimowo';
    return () => {
      document.title = 'Daniel Gbesimowo — Product Designer';
    };
  }, []);

  return (
    <div data-nav="about" className="bg-paper text-text">
      <main>
        <AboutCanvas />
      </main>
      <LandingFooter />
    </div>
  );
}
