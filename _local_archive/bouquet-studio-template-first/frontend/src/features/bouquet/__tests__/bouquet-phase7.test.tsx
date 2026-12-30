import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { useUIStore } from '../../../stores/ui';
import BouquetLoadingScreen from '../components/BouquetLoadingScreen';

describe('Bouquet Studio Phase 7 — loading screen', () => {
  beforeEach(() => {
    useUIStore.getState().setReducedMotion(false);
  });

  afterEach(() => {
    cleanup();
    useUIStore.getState().setReducedMotion(false);
  });

  it('shows a branded loading state instead of the old fallback copy', () => {
    render(<BouquetLoadingScreen />);

    expect(screen.getByRole('status')).toHaveTextContent(/Gathering your bouquet/i);
    expect(screen.queryByText(/Opening Bouquet Studio/i)).not.toBeInTheDocument();
    expect(screen.getByTestId('bouquet-loading-bloom')).toBeInTheDocument();
  });

  it('keeps the loading bloom still when reduced motion is preferred', () => {
    useUIStore.getState().setReducedMotion(true);
    render(<BouquetLoadingScreen />);

    expect(screen.getByTestId('bouquet-loading-screen')).toHaveAttribute('data-reduced-motion', 'true');
  });
});
