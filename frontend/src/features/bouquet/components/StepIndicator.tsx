import { MAKER_STEPS, type MakerStep } from '../store/makerStore';

const LABELS: Record<MakerStep, string> = {
  blooms: 'Blooms',
  arrange: 'Arrange',
  card: 'Card',
  preview: 'Preview',
};

interface StepIndicatorProps {
  step: MakerStep;
}

export default function StepIndicator({ step }: StepIndicatorProps) {
  const currentIndex = MAKER_STEPS.indexOf(step);
  return (
    <ol className="maker-steps" aria-label="Bouquet steps">
      {MAKER_STEPS.map((item, index) => (
        <li
          key={item}
          className={index === currentIndex ? 'is-current' : index < currentIndex ? 'is-done' : ''}
          aria-current={index === currentIndex ? 'step' : undefined}
        >
          {LABELS[item]}
        </li>
      ))}
    </ol>
  );
}
