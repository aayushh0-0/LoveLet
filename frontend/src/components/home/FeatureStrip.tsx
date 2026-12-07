import * as React from 'react';
import { Feather, Gift, Mail, Stamp, type LucideIcon } from 'lucide-react';

export interface HomeFeatureItem {
  id: string;
  label: string;
  Icon: LucideIcon;
}

const HOME_FEATURES: HomeFeatureItem[] = [
  { id: 'templates', label: 'Beautiful Templates', Icon: Stamp },
  { id: 'personalized', label: 'Personalized Design', Icon: Feather },
  { id: 'shareable', label: 'Shareable Letters', Icon: Mail },
  { id: 'animations', label: 'Surprise Animations', Icon: Gift },
];

interface FeatureItemCardProps {
  item: HomeFeatureItem;
}

const FeatureItemCard: React.FC<FeatureItemCardProps> = ({ item }) => {
  const { Icon, label } = item;
  return (
    <div className="flex flex-col items-center justify-center gap-2 px-3 py-2 text-center">
      <span
        className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#C9A86A]/55 bg-[#FFF9EC]/85 text-[#76242B] shadow-[0_2px_8px_rgba(60,51,37,0.06)]"
        aria-hidden="true"
      >
        <Icon className="h-[18px] w-[18px]" strokeWidth={1.65} />
      </span>
      <span className="font-display text-[14px] sm:text-[15px] font-medium text-[#3C3325] leading-snug">
        {label}
      </span>
    </div>
  );
};

const FeatureStrip: React.FC = () => {
  return (
    <div
      aria-label="Aesthetic Letters highlights"
      className="w-full max-w-[740px] mx-auto mt-10 sm:mt-12"
    >
      <div className="grid grid-cols-2 sm:grid-cols-4 items-center gap-y-4 sm:gap-y-0">
        {HOME_FEATURES.map((item, idx) => (
          <div key={item.id} className="relative flex items-center justify-center">
            {idx > 0 && (
              <span
                aria-hidden="true"
                className="hidden sm:block absolute left-0 top-1/2 -translate-y-1/2 h-9 w-px bg-[#C9A86A]/45"
              />
            )}
            <FeatureItemCard item={item} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default FeatureStrip;
