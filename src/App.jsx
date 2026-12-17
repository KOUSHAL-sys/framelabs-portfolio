import { useEffect, useState } from 'react';
import { siteContent as defaultSite, worksData as defaultWorks } from './data/portfolioData.js';
import {
  fetchPortfolioData,
  recordVisit,
  startDurationTracking,
} from './lib/contentService.js';
import Navbar from './components/Navbar.jsx';
import Hero from './components/Hero.jsx';
import ProofAndHookLab from './components/ProofAndHookLab.jsx';
import WorkGallery from './components/WorkGallery.jsx';
import ServicesAndProcess from './components/ServicesAndProcess.jsx';
import AboutAndContact, { DemoRequestModal } from './components/AboutAndContact.jsx';

export default function App() {
  const [demoRef, setDemoRef] = useState(null);
  const [activeWorkId, setActiveWorkId] = useState(null);
  const [site, setSite] = useState(defaultSite);
  const [works, setWorks] = useState(defaultWorks);

  useEffect(() => {
    let active = true;
    recordVisit().catch(() => {});
    const stopDuration = startDurationTracking();
    fetchPortfolioData()
      .then(({ initialized, site: liveSite, works: liveWorks }) => {
        if (!active || !initialized) return;
        setSite(liveSite);
        setWorks(liveWorks);
      })
      .catch((err) => {
        console.warn('Could not load live content from Firestore:', err);
      });
    return () => {
      active = false;
      stopDuration();
    };
  }, []);

  const { studio, services, process, about } = site;

  const openDemo = (ref = '') => {
    setDemoRef(ref);
    recordVisit('demo_open', ref || 'General').catch(() => {});
  };

  const watchWork = (item) => {
    if (!item) return;
    setActiveWorkId(item.id);
    recordVisit('project_open', item.title).catch(() => {});
  };

  return (
    <>
      <Navbar
        studioName={studio.name}
        socials={studio.socials}
        onOpenDemo={openDemo}
      />

      <main>
        <Hero
          studio={studio}
          works={works}
          onOpenDemo={openDemo}
          onWatchWork={watchWork}
        />

        <ProofAndHookLab />

        <WorkGallery
          works={works}
          activeId={activeWorkId}
          setActiveId={setActiveWorkId}
          onRequestSimilar={openDemo}
          onSelectProject={(item) =>
            recordVisit('project_open', item.title).catch(() => {})
          }
        />

        <ServicesAndProcess
          services={services}
          processSteps={process}
          onOpenDemo={openDemo}
        />

        <AboutAndContact
          studio={studio}
          about={about}
          onOpenDemo={openDemo}
        />
      </main>

      {demoRef !== null && (
        <DemoRequestModal
          reference={demoRef}
          onClose={() => setDemoRef(null)}
        />
      )}
    </>
  );
}
