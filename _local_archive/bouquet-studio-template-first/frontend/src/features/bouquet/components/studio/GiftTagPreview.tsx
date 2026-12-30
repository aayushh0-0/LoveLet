import { motion } from 'framer-motion';
import * as React from 'react';

interface GiftTagPreviewProps {
  recipientName: string;
  senderName: string;
  message: string;
  reducedMotion: boolean;
  variant?: 'canvas' | 'panel';
}

const GiftTagPreview: React.FC<GiftTagPreviewProps> = ({
  recipientName,
  senderName,
  message,
  reducedMotion,
  variant = 'canvas',
}) => (
  <motion.div
    data-testid={variant === 'canvas' ? 'bouquet-gift-tag' : 'bouquet-gift-tag-preview'}
    className={variant === 'canvas' ? 'bouquet-gift-tag' : 'bouquet-gift-tag bouquet-gift-tag-panel'}
    initial={reducedMotion ? false : { opacity: 0.7, y: 6 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: reducedMotion ? 0.01 : 0.2 }}
  >
    <span className="bouquet-gift-tag-hole" aria-hidden="true" />
    <p className="font-serif-editorial text-[15px] font-semibold text-[#741B20]">
      {recipientName || 'For someone dear'}
    </p>
    <p className="mt-1 font-script text-[18px] leading-snug text-[#5A4033]">
      {message || 'A handwritten note will appear here.'}
    </p>
    <p className="mt-2 font-cormorant text-[13px] text-[#7A1C24]">
      {senderName ? `From ${senderName}` : 'From you'}
    </p>
  </motion.div>
);

export default GiftTagPreview;
