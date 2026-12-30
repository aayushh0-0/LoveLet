import * as React from 'react';
import { Link } from 'react-router-dom';
import { useReducedMotion } from '../../../hooks/useMedia';
import BouquetLoadingScreen from '../components/BouquetLoadingScreen';
import PauseMotionButton from '../components/template/PauseMotionButton';
import TemplateBouquet from '../components/template/TemplateBouquet';
import { BOUQUET_TEMPLATES, getBouquetTemplate } from '../data/templates/registry';
import { useBouquetHydration } from '../hooks/useBouquetHydration';
import { useBouquetStore } from '../store/bouquetStore';
import '../styles/templateStudio.css';

const BouquetStudioPage: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const hydrated = useBouquetHydration();
  const activeTemplateId = useBouquetStore((state) => state.activeTemplateId);
  const designs = useBouquetStore((state) => state.designs);
  const legacyDraft = useBouquetStore((state) => state.legacyDraft);
  const recipientName = useBouquetStore((state) => state.recipientName);
  const storageWarning = useBouquetStore((state) => state.storageWarning);
  const [paused, setPaused] = React.useState(false);
  const [activeCard, setActiveCard] = React.useState<string | null>(null);

  if (!hydrated) {
    return <BouquetLoadingScreen />;
  }

  const continueTemplate = activeTemplateId ? getBouquetTemplate(activeTemplateId) : null;
  const continueDesign = continueTemplate
    ? designs[continueTemplate.id] ?? continueTemplate.defaults
    : null;
  const featuredId = activeCard ?? continueTemplate?.id ?? BOUQUET_TEMPLATES[0].id;

  return (
    <section
      className="template-studio"
      data-reduced-motion={prefersReducedMotion ? 'true' : 'false'}
      data-paused={paused ? 'true' : 'false'}
    >
      <header className="template-studio-hero">
        <h1 className="font-cormorant text-[36px] font-semibold leading-tight text-[#FFF1D6] sm:text-[48px]">
          Bouquet Studio
        </h1>
        <p className="mt-3 max-w-2xl font-cormorant text-[24px] text-[#FFF1D6] sm:text-[28px]">
          Choose a bouquet, then make it yours.
        </p>
        <p className="mt-2 max-w-xl font-headline text-[16px] text-[#F3E9D5]">
          Each arrangement is already composed. Personalise the wrapping, ribbon, and words.
        </p>
        {storageWarning && (
          <p className="template-studio-warning" role="status">
            {storageWarning}
          </p>
        )}
        {!prefersReducedMotion && (
          <div className="mt-4">
            <PauseMotionButton paused={paused} onToggle={() => setPaused((value) => !value)} />
          </div>
        )}
      </header>

      {(continueTemplate || legacyDraft) && (
        <div className="template-studio-continue">
          {continueTemplate && continueDesign && (
            <Link to={`/bouquet/studio/${continueTemplate.id}`} className="template-continue-card">
              <TemplateBouquet
                templateId={continueTemplate.id}
                flowerColor={continueDesign.flowerColor}
                wrappingId={continueDesign.wrappingId}
                ribbonId={continueDesign.ribbonId}
                tagStyle={continueDesign.tagStyle}
                recipientName={recipientName}
                senderName=""
                message=""
                showTag={false}
                title={`Continue ${continueTemplate.name}`}
                motionLevel="minimal"
                paused={paused}
                playEntrance={false}
              />
              <span>Continue your bouquet</span>
            </Link>
          )}
          {legacyDraft && legacyDraft.flowers.length > 0 && (
            <Link to="/bouquet/legacy" className="template-legacy-link">
              View your earlier bouquet
            </Link>
          )}
        </div>
      )}

      <div className="template-gallery-grid">
        {BOUQUET_TEMPLATES.map((template, index) => {
          const design = designs[template.id] ?? template.defaults;
          const live = featuredId === template.id;
          return (
            <article
              key={template.id}
              className={`template-gallery-card template-gallery-${template.id} ${live ? 'is-live' : ''}`}
              style={{
                ['--template-accent' as string]: template.accent,
                ['--card-delay' as string]: `${index * 70}ms`,
              }}
              onMouseEnter={() => setActiveCard(template.id)}
              onFocus={() => setActiveCard(template.id)}
            >
              <div className="template-gallery-preview">
                <TemplateBouquet
                  templateId={template.id}
                  flowerColor={design.flowerColor}
                  wrappingId={design.wrappingId}
                  ribbonId={design.ribbonId}
                  tagStyle={design.tagStyle}
                  recipientName=""
                  senderName=""
                  message=""
                  showTag={false}
                  title={`${template.name} preview`}
                  motionLevel={live ? 'gentle' : 'minimal'}
                  paused={paused}
                  playEntrance={!prefersReducedMotion}
                />
              </div>
              <h2 className="font-cormorant text-[30px] font-semibold text-[#FFF1D6]">{template.name}</h2>
              <p className="mt-2 font-headline text-[15px] leading-relaxed text-[#F3E9D5]">{template.description}</p>
              <Link
                to={`/bouquet/studio/${template.id}`}
                className="template-customise-btn"
                aria-label={`Customise ${template.name}`}
              >
                Customise
              </Link>
            </article>
          );
        })}
      </div>

      <p className="template-studio-back">
        <Link to="/bouquet">Back to the garden</Link>
        <Link to="/gallery">Back to Gallery</Link>
      </p>
    </section>
  );
};

export default BouquetStudioPage;
