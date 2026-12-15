import { useEffect, useState } from 'react';
import { siteContent as defaultSite, worksData as defaultWorks } from './data/portfolioData.js';
import {
  fetchPortfolioData,
  recordVisit,
  startDurationTracking,
} from './lib/contentService.js';
import Navbar from './components/Navbar.jsx';
import Hero from './components/Hero.jsx';
import WorkGallery from './components/WorkGallery.jsx';
import ShowreelSection from './components/ShowreelSection.jsx';
import ServicesAndProcess from './components/ServicesAndProcess.jsx';
import AboutAndContact, { DemoRequestModal } from './components/AboutAndContact.jsx';

const TICKER_ITEMS = [
  'AI Video Ads',
  'Campaign Posters',
  'Product Films',
  'Reels & Shorts',
  'Key Visuals',
  'Motion Posters',
  'Brand Storytelling',
];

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
  const featuredVideo =
    works.find((w) => w.featured && w.type === 'video' && w.video) ||
    works.find((w) => w.type === 'video' && w.video);

  const openDemo = (ref = '') => {
    setDemoRef(ref);
    recordVisit('demo_open', ref || 'General').catch(() => {});
  };

  const watchFeatured = () => {
    if (!featuredVideo) return;
    setActiveWorkId(featuredVideo.id);
    recordVisit('project_open', featuredVideo.title).catch(() => {});
  };

  return (
    <>
      <Navbar studioName={studio.name} onOpenDemo={openDemo} />

      <main>
        <Hero
          studio={studio}
          featuredWork={featuredVideo}
          onOpenDemo={openDemo}
          onWatchFeatured={watchFeatured}
        />

        <div className="ticker" aria-hidden="true">
          <div className="ticker__track">
            {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, i) => (
              <span key={`${item}-${i}`} className="ticker__item">
                <span>{item}</span>
                <span className="ticker__star">✦</span>
              </span>
            ))}
          </div>
        </div>

        <WorkGallery
          works={works}
          activeId={activeWorkId}
          setActiveId={setActiveWorkId}
          onRequestSimilar={openDemo}
          onSelectProject={(item) =>
            recordVisit('project_open', item.title).catch(() => {})
          }
        />

        <ShowreelSection
          showreelUrl={studio.showreel}
          fallbackVideo={featuredVideo?.video}
        />

        <ServicesAndProcess services={services} processSteps={process} />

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
