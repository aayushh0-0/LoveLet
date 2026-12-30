const FONT_SPECS = [
  '600 32px "Cormorant Garamond"',
  '500 28px "Cormorant Garamond"',
  '500 22px "Dancing Script"',
  '400 18px "EB Garamond"',
  '400 18px "Lora"',
];

export async function preloadRevealAssets(): Promise<void> {
  if (typeof document === 'undefined') return;

  const fontLoads =
    document.fonts && typeof document.fonts.load === 'function'
      ? FONT_SPECS.map((spec) => document.fonts.load(spec).catch(() => undefined))
      : [];

  const ready = document.fonts?.ready ?? Promise.resolve();
  await Promise.all([...fontLoads, ready]);
}
