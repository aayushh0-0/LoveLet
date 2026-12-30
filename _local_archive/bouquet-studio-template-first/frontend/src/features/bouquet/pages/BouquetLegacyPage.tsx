import * as React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useReducedMotion } from '../../../hooks/useMedia';
import BouquetLoadingScreen from '../components/BouquetLoadingScreen';
import BouquetComposition from '../components/studio/BouquetComposition';
import { useBouquetHydration } from '../hooks/useBouquetHydration';
import { useBouquetStore } from '../store/bouquetStore';
import '../styles/studio.css';
import '../styles/templateStudio.css';

const BouquetLegacyPage: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const hydrated = useBouquetHydration();
  const legacyDraft = useBouquetStore((state) => state.legacyDraft);
  const flowers = useBouquetStore((state) => state.flowers);
  const decorations = useBouquetStore((state) => state.decorations);

  if (!hydrated) return <BouquetLoadingScreen />;
  if (!legacyDraft || flowers.length === 0) return <Navigate to="/bouquet/studio" replace />;

  return (
    <section className="template-studio" data-reduced-motion={prefersReducedMotion ? 'true' : 'false'}>
      <header className="template-studio-hero">
        <h1 className="font-cormorant text-[34px] font-semibold text-[#FFF1D6]">Your earlier bouquet</h1>
        <p className="mt-2 font-headline text-[16px] text-[#F3E9D5]">
          This handmade bouquet is kept as it was. It can be viewed, but not rearranged.
        </p>
      </header>
      <div className="template-legacy-stage">
        <BouquetComposition
          flowers={flowers}
          decorations={decorations}
          wrappingId={legacyDraft.wrappingId}
          ribbonStyleId={legacyDraft.ribbonStyleId}
          ribbonColor={legacyDraft.ribbonColor}
          ribbonFinish={legacyDraft.ribbonFinish}
          bowStyle={legacyDraft.bowStyle}
          ribbonWidth={legacyDraft.ribbonWidth}
          recipientName={legacyDraft.recipientName}
          senderName={legacyDraft.senderName}
          message={legacyDraft.message}
          selectedFlowerId={null}
          selectedDecorationId={null}
          reducedMotion={prefersReducedMotion}
          interactive={false}
        />
      </div>
      <div className="template-preview-actions">
        <Link to="/bouquet/reveal" className="template-customise-btn">
          Reveal this bouquet
        </Link>
        <Link to="/bouquet/studio" className="template-secondary-btn">
          Back to bouquets
        </Link>
      </div>
    </section>
  );
};

export default BouquetLegacyPage;
