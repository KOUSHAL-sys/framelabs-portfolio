import { useState } from 'react';
import { siteContent, worksData } from './data/portfolioData.js';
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
  const { studio, services, process, about } = siteContent;
  const featuredVideo = worksData.find((w) => w.type === 'video' && w.video);

  return (
    <>
      <Navbar studioName={studio.name} onOpenDemo={setDemoRef} />

      <main>
        <Hero
          studio={studio}
          featuredWork={featuredVideo}
          onOpenDemo={setDemoRef}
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

        <WorkGallery works={worksData} onRequestSimilar={setDemoRef} />

        <ShowreelSection
          showreelUrl={studio.showreel}
          fallbackVideo={featuredVideo?.video}
        />

        <ServicesAndProcess services={services} processSteps={process} />

        <AboutAndContact
          studio={studio}
          about={about}
          onOpenDemo={setDemoRef}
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
