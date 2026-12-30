import * as React from 'react';
import { useViewport } from '../../../../hooks/useMedia';
import gardenBackground from '../../assets/moonlit-firefly-garden.jpg';

interface GardenAtmosphereProps {
  reducedMotion: boolean;
}

const GardenAtmosphere: React.FC<GardenAtmosphereProps> = ({ reducedMotion }) => {
  const { width } = useViewport();
  const isCompact = width > 0 && width < 768;
  const particleCount = isCompact ? 5 : 8;
  const fireflyCount = isCompact ? 2 : 3;

  const particles = React.useMemo(
    () =>
      Array.from({ length: particleCount }, (_, index) => ({
        id: `particle-${index}`,
        left: `${10 + ((index * 31) % 80)}%`,
        bottom: `${12 + ((index * 17) % 36)}%`,
        size: 2 + (index % 3),
        duration: 11 + (index % 4),
        delay: (index % 6) * 0.55,
        drift: index % 2 === 0 ? 16 : -14,
      })),
    [particleCount]
  );

  const fireflies = React.useMemo(
    () =>
      Array.from({ length: fireflyCount }, (_, index) => ({
        id: `firefly-${index}`,
        left: `${18 + index * 28}%`,
        top: `${34 + (index % 3) * 12}%`,
        delay: index * 0.9,
      })),
    [fireflyCount]
  );

  return (
    <div data-testid="garden-atmosphere" className="pointer-events-none absolute inset-0 z-[1]" aria-hidden="true">
      <div
        data-testid="garden-background"
        data-src="moonlit-firefly-garden"
        className="garden-background"
        style={{ backgroundImage: `url(${gardenBackground})` }}
      />
      <div className="garden-background-overlay" />

      {!reducedMotion &&
        particles.map((particle) => (
          <span
            key={particle.id}
            data-testid="garden-particle"
            className="garden-particle"
            style={
              {
                left: particle.left,
                bottom: particle.bottom,
                ['--particle-size' as string]: `${particle.size}px`,
                ['--particle-duration' as string]: `${particle.duration}s`,
                ['--particle-delay' as string]: `${particle.delay}s`,
                ['--particle-drift' as string]: `${particle.drift}px`,
              } as React.CSSProperties
            }
          />
        ))}

      {!reducedMotion &&
        fireflies.map((firefly) => (
          <span
            key={firefly.id}
            className="garden-firefly"
            style={{
              left: firefly.left,
              top: firefly.top,
              animationDelay: `${firefly.delay}s`,
            }}
          />
        ))}
    </div>
  );
};

export default GardenAtmosphere;
