import * as React from 'react';
import { useReducedMotion } from '../../hooks/useMedia';

export type StardustTone = 'parchment' | 'burgundy';

interface GoldenStardustCanvasProps {
  tone?: StardustTone;
  density?: 'subtle' | 'rich';
  className?: string;
}

interface StardustParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  baseAlpha: number;
  phase: number;
  twinkleSpeed: number;
  pulsePhase: number;
  pulseSpeed: number;
  spriteIdx: number;
}

const STARDUST_PALETTES: Record<
  StardustTone,
  readonly { core: string; glow: string }[]
> = {
  parchment: [
    { core: 'rgba(255, 245, 205, 0.98)', glow: 'rgba(217, 173, 92, 0.55)' },
    { core: 'rgba(243, 218, 158, 0.96)', glow: 'rgba(201, 168, 106, 0.48)' },
    { core: 'rgba(219, 178, 98, 0.95)', glow: 'rgba(184, 138, 62, 0.44)' },
    { core: 'rgba(255, 249, 222, 0.98)', glow: 'rgba(235, 204, 132, 0.52)' },
  ],
  burgundy: [
    { core: 'rgba(255, 244, 198, 0.98)', glow: 'rgba(232, 192, 114, 0.62)' },
    { core: 'rgba(245, 218, 152, 0.96)', glow: 'rgba(201, 168, 106, 0.55)' },
    { core: 'rgba(232, 188, 108, 0.95)', glow: 'rgba(217, 173, 92, 0.5)' },
    { core: 'rgba(255, 250, 226, 0.98)', glow: 'rgba(243, 218, 158, 0.58)' },
  ],
};

function createGlowSprite(core: string, glow: string, crisp: boolean): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const sprite = document.createElement('canvas');
  const size = 24;
  sprite.width = size;
  sprite.height = size;
  const sctx = sprite.getContext('2d');
  if (!sctx) return null;

  const half = size / 2;
  const grad = sctx.createRadialGradient(half, half, 0, half, half, half);
  if (crisp) {
    grad.addColorStop(0, core);
    grad.addColorStop(0.28, core);
    grad.addColorStop(0.5, glow);
    grad.addColorStop(1, 'rgba(201, 168, 106, 0)');
  } else {
    grad.addColorStop(0, core);
    grad.addColorStop(0.22, glow);
    grad.addColorStop(0.65, 'rgba(219, 178, 98, 0.14)');
    grad.addColorStop(1, 'rgba(201, 168, 106, 0)');
  }

  sctx.fillStyle = grad;
  sctx.fillRect(0, 0, size, size);
  return sprite;
}

function buildParticles(
  width: number,
  height: number,
  spriteCount: number,
  density: 'subtle' | 'rich'
): StardustParticle[] {
  const isCompact = width < 640;
  const baseDesktop = density === 'subtle' ? 210 : 310;
  const baseTablet = density === 'subtle' ? 160 : 230;
  const baseMobile = density === 'subtle' ? 60 : 95;
  const targetCount = isCompact ? baseMobile : width < 1024 ? baseTablet : baseDesktop;

  const items: StardustParticle[] = [];
  for (let i = 0; i < targetCount; i += 1) {
    const isGlowingMote = i % 5 === 0;
    const size = isGlowingMote ? 7 + Math.random() * 6 : 2.6 + Math.random() * 3.4;
    items.push({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.11,
      vy: -(0.04 + Math.random() * 0.12),
      size,
      baseAlpha: isGlowingMote ? 0.34 + Math.random() * 0.34 : 0.32 + Math.random() * 0.46,
      phase: Math.random() * Math.PI * 2,
      twinkleSpeed: 0.0011 + Math.random() * 0.0022,
      pulsePhase: Math.random() * Math.PI * 2,
      pulseSpeed: 0.00035 + Math.random() * 0.00065,
      spriteIdx: Math.floor(Math.random() * Math.max(1, spriteCount)),
    });
  }

  return items;
}

/**
 * Full-page ambient golden stardust particle canvas strictly layered behind
 * stationery cards, navbar, and interactive controls. Pauses when hidden and
 * renders a static shimmer frame when prefers-reduced-motion is active.
 */
const GoldenStardustCanvas: React.FC<GoldenStardustCanvasProps> = React.memo(
  ({ tone = 'parchment', density = 'rich', className = '' }) => {
    const prefersReducedMotion = useReducedMotion();
    const containerRef = React.useRef<HTMLDivElement | null>(null);
    const canvasRef = React.useRef<HTMLCanvasElement | null>(null);

    React.useEffect(() => {
      const container = containerRef.current;
      const canvas = canvasRef.current;
      if (!container || !canvas) return;

      let ctx: CanvasRenderingContext2D | null = null;
      try {
        ctx = canvas.getContext('2d');
      } catch {
        ctx = null;
      }
      if (!ctx) return;

      const palette = STARDUST_PALETTES[tone];
      const sprites: HTMLCanvasElement[] = [];
      palette.forEach(({ core, glow }, idx) => {
        const sprite = createGlowSprite(core, glow, idx % 2 === 0);
        if (sprite) sprites.push(sprite);
      });

      let width = Math.max(container.clientWidth, 320);
      let height = Math.max(container.clientHeight, 480);
      let particles = buildParticles(width, height, sprites.length, density);
      let rafId = 0;
      let lastTs = 0;

      const syncCanvasSize = () => {
        const nextWidth = Math.max(container.clientWidth, 320);
        const nextHeight = Math.max(container.clientHeight, 480);
        const dpr = Math.min(window.devicePixelRatio || 1, nextWidth < 640 ? 1.5 : 2);

        width = nextWidth;
        height = nextHeight;
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        particles = buildParticles(width, height, sprites.length, density);
      };

      const drawFrame = (timeMs: number, deltaMs: number) => {
        ctx.clearRect(0, 0, width, height);

        for (let i = 0; i < particles.length; i += 1) {
          const p = particles[i];

          if (!prefersReducedMotion && deltaMs > 0) {
            p.x += p.vx * deltaMs * 0.06;
            p.y += p.vy * deltaMs * 0.06;

            if (p.y < -p.size) p.y = height + p.size;
            else if (p.y > height + p.size) p.y = -p.size;
            if (p.x < -p.size) p.x = width + p.size;
            else if (p.x > width + p.size) p.x = -p.size;
          }

          const twinkle = 0.52 + 0.48 * Math.sin(p.phase + timeMs * p.twinkleSpeed);
          const pulseWave = Math.sin(p.pulsePhase + timeMs * p.pulseSpeed);
          const shimmerBoost = pulseWave > 0.86 ? (pulseWave - 0.86) * 2.4 : 0;
          const alpha = Math.min(0.95, p.baseAlpha * twinkle + shimmerBoost * 0.3);
          const renderSize = p.size * (1 + shimmerBoost * 0.25);

          ctx.globalAlpha = alpha;
          const sprite = sprites[p.spriteIdx];
          if (sprite) {
            ctx.drawImage(
              sprite,
              p.x - renderSize / 2,
              p.y - renderSize / 2,
              renderSize,
              renderSize
            );
          } else {
            ctx.fillStyle = '#E6CC96';
            ctx.beginPath();
            ctx.arc(p.x, p.y, Math.max(0.8, renderSize * 0.22), 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.globalAlpha = 1;
      };

      syncCanvasSize();

      if (prefersReducedMotion) {
        drawFrame(1200, 0);
      } else {
        const tick = (ts: number) => {
          if (document.visibilityState !== 'hidden') {
            const delta = lastTs ? Math.min(ts - lastTs, 48) : 16;
            lastTs = ts;
            drawFrame(ts, delta);
          } else {
            lastTs = ts;
          }
          rafId = window.requestAnimationFrame(tick);
        };
        rafId = window.requestAnimationFrame(tick);
      }

      const handleVisibility = () => {
        if (!document.hidden) {
          lastTs = performance.now();
        }
      };

      const resizeObserver =
        typeof ResizeObserver !== 'undefined'
          ? new ResizeObserver(() => {
              syncCanvasSize();
              if (prefersReducedMotion) drawFrame(1200, 0);
            })
          : null;

      if (resizeObserver) {
        resizeObserver.observe(container);
      } else {
        window.addEventListener('resize', syncCanvasSize);
      }
      document.addEventListener('visibilitychange', handleVisibility);

      return () => {
        if (rafId) window.cancelAnimationFrame(rafId);
        if (resizeObserver) {
          resizeObserver.disconnect();
        } else {
          window.removeEventListener('resize', syncCanvasSize);
        }
        document.removeEventListener('visibilitychange', handleVisibility);
      };
    }, [prefersReducedMotion, tone, density]);

    return (
      <div
        ref={containerRef}
        className={`pointer-events-none absolute inset-0 z-[1] overflow-hidden ${className}`.trim()}
        aria-hidden="true"
      >
        <canvas ref={canvasRef} className="block w-full h-full" />
      </div>
    );
  }
);

GoldenStardustCanvas.displayName = 'GoldenStardustCanvas';

export default GoldenStardustCanvas;
