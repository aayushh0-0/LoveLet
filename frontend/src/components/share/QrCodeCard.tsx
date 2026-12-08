import { motion } from 'framer-motion';
import { Download } from 'lucide-react';
import * as React from 'react';
import { useReducedMotion } from '../../hooks/useMedia';
import { generateQrMatrix } from '../../lib/qrCode';

export interface QrCodeCardProps {
  url: string;
  label?: string;
  size?: number;
}

const QrCodeCard: React.FC<QrCodeCardProps> = React.memo(
  ({ url, label = 'Scan to open letter', size = 168 }) => {
    const prefersReducedMotion = useReducedMotion();
    const svgRef = React.useRef<SVGSVGElement | null>(null);

    const matrix = React.useMemo(() => generateQrMatrix(url), [url]);
    const quietModules = 4;
    const totalModules = matrix.size + quietModules * 2;

    const svgPath = React.useMemo(() => {
      const segments: string[] = [];
      for (let r = 0; r < matrix.size; r += 1) {
        for (let c = 0; c < matrix.size; c += 1) {
          if (matrix.modules[r][c]) {
            const x = c + quietModules;
            const y = r + quietModules;
            segments.push(`M${x},${y}h1v1h-1z`);
          }
        }
      }
      return segments.join('');
    }, [matrix]);

    const handleDownloadSvg = React.useCallback(() => {
      if (!svgRef.current) return;
      const serializer = new XMLSerializer();
      const source = serializer.serializeToString(svgRef.current);
      const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
      const blobUrl = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = blobUrl;
      anchor.download = 'aesthetic-letter-qr.svg';
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      URL.revokeObjectURL(blobUrl);
    }, []);

    return (
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.92, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: prefersReducedMotion ? 0.01 : 0.32, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col items-center gap-2 rounded-xl border border-[#C9A86A]/65 bg-[#FFFDF7] p-3.5 shadow-sm"
      >
        <svg
          ref={svgRef}
          width={size}
          height={size}
          viewBox={`0 0 ${totalModules} ${totalModules}`}
          role="img"
          aria-label={`QR code for ${label}`}
          className="rounded-md bg-[#FFFDF7]"
          shapeRendering="crispEdges"
        >
          <rect x="0" y="0" width={totalModules} height={totalModules} fill="#FFFDF7" />
          <path d={svgPath} fill="#3C3325" />
        </svg>

        <div className="flex items-center justify-between gap-3 w-full pt-0.5">
          <span className="font-label text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#7B6947]">
            {label}
          </span>
          <button
            type="button"
            onClick={handleDownloadSvg}
            className="inline-flex items-center gap-1 rounded-full border border-[#C9A86A]/60 bg-[#F5E9D5] px-2.5 py-1 font-label text-[10.5px] font-bold text-[#3C3325] hover:bg-[#FFF6D0] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#76242B]/40"
          >
            <Download className="h-3 w-3" aria-hidden="true" />
            <span>Save QR</span>
          </button>
        </div>
      </motion.div>
    );
  }
);

QrCodeCard.displayName = 'QrCodeCard';
export default QrCodeCard;
