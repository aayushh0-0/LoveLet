import * as React from 'react';
import { Link } from 'react-router-dom';
import FallingParticles from '../components/FallingParticles';

interface TemplateCard {
  id: string;
  name: string;
}

const templates: TemplateCard[] = [
  { id: 'birthday', name: 'Birthday Surprise' },
  { id: 'apology', name: 'A Heartfelt Apology' },
];

const GalleryPage = React.memo(() => {
  return (
    <section className="relative min-h-[calc(100vh-4rem)] pt-20 pb-24 px-6 overflow-hidden">
      {/* Background floral corners */}
      <div className="absolute top-8 left-8 w-32 h-32 text-al-sage opacity-30 pointer-events-none">
        <img src="/assets/decor/leaf-sprig.svg" alt="" width="300" height="300" aria-hidden="true" />
      </div>
      <div className="absolute top-8 right-8 w-32 h-32 text-al-antique-gold opacity-30 pointer-events-none rotate-180">
        <img src="/assets/decor/leaf-sprig.svg" alt="" width="300" height="300" aria-hidden="true" />
      </div>

      {/* Falling botanical particles — behind cards, above background */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <FallingParticles
          className="z-0"
          particleTypes={['maple', 'blossom']}
          density={1.2}
          animationSpeed={0.85}
        />
      </div>

      <div className="max-w-[1440px] mx-auto relative z-20">
        <div className="text-center mb-16">
          <div className="flex items-center justify-center gap-3 mb-6">
            <img src="/assets/decor/floral-corner.svg" alt="" width="48" height="48" className="text-al-forest opacity-40" aria-hidden="true" />
            <h2 className="text-4xl md:text-5xl font-display font-bold text-al-forest-deep mb-0">
              Template Gallery
            </h2>
            <img src="/assets/decor/floral-corner.svg" alt="" width="48" height="48" className="text-al-forest opacity-40 rotate-180" aria-hidden="true" />
          </div>
          <p className="text-lg font-body text-al-muted max-w-2xl mx-auto leading-relaxed">
            Choose a starting point for your digital letter. Each template is designed
            with romantic, vintage stationery aesthetics.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-[1200px] mx-auto">
          {templates.map((template) => (
            <Link
              key={template.id}
              to={`/create?template=${template.id}`}
              className="group block aspect-[10/7] overflow-hidden rounded-[22px] border border-al-border shadow-sm transition-all duration-300 hover:shadow-[0_12px_28px_rgba(70,49,20,0.12)] hover:border-[#B99550]/70 hover:-translate-y-[4px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-al-antique-gold focus-visible:ring-offset-2 focus-visible:ring-offset-al-cream"
              aria-label={`Choose the ${template.name} template`}
            >
              <img
                src={`/assets/templates/${template.id}-preview.svg`}
                alt={`${template.name} stationery card`}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                loading="lazy"
              />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
});

GalleryPage.displayName = 'GalleryPage';
export default GalleryPage;
