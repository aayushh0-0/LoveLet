import * as React from 'react';
import { INITIAL_TEMPLATES } from '../../stores/editor';
import type { TemplateId } from '@letters/shared';

interface TemplatePreviewProps {
  id: TemplateId;
  className?: string;
}

interface TemplateConfig {
  id: TemplateId;
  name: string;
  category: string;
  description: string;
  primaryColor: string;
  accentColor: string;
  fontStyle: string;
}

const TEMPLATE_CONFIGS: Record<TemplateId, TemplateConfig> = {
  apology: {
    id: INITIAL_TEMPLATES.apology.id,
    name: INITIAL_TEMPLATES.apology.name,
    category: INITIAL_TEMPLATES.apology.category,
    description: INITIAL_TEMPLATES.apology.description,
    primaryColor: INITIAL_TEMPLATES.apology.primaryColor,
    accentColor: INITIAL_TEMPLATES.apology.accentColor,
    fontStyle: 'font-display',
  },
  birthday: {
    id: INITIAL_TEMPLATES.birthday.id,
    name: INITIAL_TEMPLATES.birthday.name,
    category: INITIAL_TEMPLATES.birthday.category,
    description: INITIAL_TEMPLATES.birthday.description,
    primaryColor: INITIAL_TEMPLATES.birthday.primaryColor,
    accentColor: INITIAL_TEMPLATES.birthday.accentColor,
    fontStyle: 'font-body',
  },
};

const TemplatePreview = React.memo(({ id, className }: TemplatePreviewProps) => {
  const config = TEMPLATE_CONFIGS[id] || TEMPLATE_CONFIGS.birthday;

  return (
    <div className={`relative group overflow-hidden rounded-2xl border border-al-border bg-white shadow-sm ${className ?? ''}`}>
      {/* Template visual preview area */}
      <div className="aspect-video relative overflow-hidden bg-al-cream-light border-b border-al-sage">
        {id === 'apology' && (
          <>
            {/* Olive branch motif */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 opacity-40 text-al-forest">
              <svg width="100" height="100" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <path d="M 20 20 Q 10 50 50 80 Q 90 50 80 20" />
                <circle cx="20" cy="20" r="2" fill="currentColor" opacity="0.8" />
                <circle cx="80" cy="80" r="2" fill="currentColor" opacity="0.8" />
              </svg>
            </div>
            {/* Corner leaves */}
            <div className="absolute top-4 left-4 w-6 h-6 bg-al-sage rounded-full" />
            <div className="absolute bottom-4 right-4 w-6 h-6 bg-al-sage rounded-full" />
            {/* Paper texture */}
            <div className="absolute inset-0 opacity-15" style={{ backgroundImage: 'radial-gradient(#4a7c59 1px, transparent 1px)', backgroundSize: '24px 24px' }} />
          </>
        )}
        {id === 'birthday' && (
          <>
            {/* Confetti dots */}
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div
                key={i}
                className="absolute rounded-full"
                style={{
                  width: '6px',
                  height: '6px',
                  top: `${20 + i * 10}%`,
                  left: `${10 + i * 12}%`,
                  backgroundColor: ['#FF3EA5', '#E658C3', '#739B73', '#FFFDD0'][i % 4],
                  opacity: 0.8,
                }}
              />
            ))}
            {/* Bunting flags */}
            <div className="absolute top-4 left-1/2 -translate-x-1/2 w-20 h-10 border-t-4 border-al-hot-pink" />
            <div className="absolute top-4 left-1/2 -translate-x-1/2 w-4 h-4 bg-al-hot-pink rounded-full" />
            {/* Paper texture */}
            <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(#ff69b4 1px, transparent 1px)', backgroundSize: '16px 16px' }} />
          </>
        )}
      </div>

      {/* Template info */}
      <div className="p-6">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-body font-medium text-al-muted uppercase tracking-wider">
            {config.category}
          </span>
          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: config.accentColor }} />
        </div>
        <h3 className={`text-xl font-display font-bold text-al-forest-deep mb-2 ${config.fontStyle}`}>
          {config.name}
        </h3>
        <p className="text-sm font-body text-al-muted leading-relaxed">
          {config.description}
        </p>
      </div>
    </div>
  );
});

TemplatePreview.displayName = 'TemplatePreview';

export default TemplatePreview;
export type { TemplateConfig };
export { TEMPLATE_CONFIGS };
