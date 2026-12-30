import * as React from 'react';
import { getBouquetTemplate } from '../../data/templates/registry';
import { clusterBloomIds, TemplateBouquetDrawing } from '../template/templateBouquetDrawing';

export interface RevealBouquetLayersProps {
  templateId: string;
  flowerColor: string;
  wrappingId: string;
  ribbonId: string;
  uid: string;
  title: string;
}

const RevealBouquetLayers = React.forwardRef<HTMLDivElement, RevealBouquetLayersProps>(
  function RevealBouquetLayers({ templateId, flowerColor, wrappingId, ribbonId, uid, title }, ref) {
    const template = getBouquetTemplate(templateId);
    const clusters = clusterBloomIds(
      template.id,
      template.blooms.map((bloom) => bloom.id)
    );

    return (
      <div
        ref={ref}
        className="reveal-bouquet"
        data-testid="template-bouquet"
        data-template={template.id}
        data-wrapping={wrappingId}
        data-ribbon={ribbonId}
      >
        <p className="sr-only">{title}</p>
        <div className="reveal-layer" data-reveal-layer="wrap-back">
          <TemplateBouquetDrawing
            templateId={templateId}
            flowerColor={flowerColor}
            wrappingId={wrappingId}
            ribbonId={ribbonId}
            uid={`${uid}-back`}
            slice="wrap-back"
          />
        </div>
        <div className="reveal-layer" data-reveal-layer="stems">
          <TemplateBouquetDrawing
            templateId={templateId}
            flowerColor={flowerColor}
            wrappingId={wrappingId}
            ribbonId={ribbonId}
            uid={`${uid}-stems`}
            slice="stems"
          />
        </div>
        {clusters.map((bloomIds, index) => (
          <div
            key={bloomIds.join('-')}
            className="reveal-layer"
            data-reveal-layer="bloom"
            data-cluster={bloomIds.join('-')}
            data-cluster-index={index}
          >
            <TemplateBouquetDrawing
              templateId={templateId}
              flowerColor={flowerColor}
              wrappingId={wrappingId}
              ribbonId={ribbonId}
              uid={`${uid}-bloom-${index}`}
              slice="blooms"
              bloomIds={bloomIds}
              includeStems={false}
            />
          </div>
        ))}
        <div className="reveal-layer" data-reveal-layer="wrap-left">
          <TemplateBouquetDrawing
            templateId={templateId}
            flowerColor={flowerColor}
            wrappingId={wrappingId}
            ribbonId={ribbonId}
            uid={`${uid}-left`}
            slice="wrap-left"
          />
        </div>
        <div className="reveal-layer" data-reveal-layer="wrap-right">
          <TemplateBouquetDrawing
            templateId={templateId}
            flowerColor={flowerColor}
            wrappingId={wrappingId}
            ribbonId={ribbonId}
            uid={`${uid}-right`}
            slice="wrap-right"
          />
        </div>
        <div className="reveal-layer" data-reveal-layer="wrap-front" data-testid="template-wrap-front">
          <TemplateBouquetDrawing
            templateId={templateId}
            flowerColor={flowerColor}
            wrappingId={wrappingId}
            ribbonId={ribbonId}
            uid={`${uid}-front`}
            slice="wrap-front"
          />
        </div>
        <div className="reveal-layer" data-reveal-layer="ribbon-band">
          <TemplateBouquetDrawing
            templateId={templateId}
            flowerColor={flowerColor}
            wrappingId={wrappingId}
            ribbonId={ribbonId}
            uid={`${uid}-band`}
            slice="ribbon-band"
          />
        </div>
        <div className="reveal-layer" data-reveal-layer="ribbon-bow">
          <TemplateBouquetDrawing
            templateId={templateId}
            flowerColor={flowerColor}
            wrappingId={wrappingId}
            ribbonId={ribbonId}
            uid={`${uid}-bow`}
            slice="ribbon-bow"
          />
        </div>
      </div>
    );
  }
);

export default RevealBouquetLayers;
